from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import AtsConnectorVersion, CustomerTenant
from ..schemas_tenants import NextCompanyIdRead, TenantActivePatch, TenantCreate, TenantPublish, TenantRead

router = APIRouter(prefix="/tenants", tags=["tenants"])


def _next_company_id(db: Session) -> str:
    rows = db.query(CustomerTenant.company_id).all()
    nums: list[int] = []
    for (cid,) in rows:
        if cid and cid.upper().startswith("TXL-"):
            try:
                nums.append(int(cid.split("-", 1)[1]))
            except ValueError:
                continue
    return f"TXL-{max(nums, default=0) + 1}"


def _to_read(row: CustomerTenant, ats_name: str, ats_code: str) -> TenantRead:
    return TenantRead(
        id=row.id,
        company_id=row.company_id,
        company_name=row.company_name,
        logo_url=row.logo_url,
        company_category=row.company_category,
        ats_version_id=row.ats_version_id,
        ats_name=ats_name,
        ats_code=ats_code,
        admin_full_name=row.admin_full_name,
        admin_email=row.admin_email,
        admin_employee_id=row.admin_employee_id,
        is_active=row.is_active,
        publish_target=row.publish_target,  # type: ignore[arg-type]
        published_at=row.published_at,
        created_at=row.created_at,
    )


def _load_row(db: Session, company_id: str) -> tuple[CustomerTenant, str, str]:
    row = db.query(CustomerTenant).filter(CustomerTenant.company_id == company_id).first()
    if not row:
        raise HTTPException(404, "Tenant not found")
    ver = (
        db.query(AtsConnectorVersion)
        .options(joinedload(AtsConnectorVersion.connector))
        .filter(AtsConnectorVersion.id == row.ats_version_id)
        .first()
    )
    if not ver or not ver.connector:
        raise HTTPException(400, "Linked ATS connector version is missing")
    return row, ver.connector.ats_name, ver.connector.ats_code


@router.get("/next-id", response_model=NextCompanyIdRead)
def next_id(db: Session = Depends(get_db)):
    return NextCompanyIdRead(company_id=_next_company_id(db))


@router.get("", response_model=list[TenantRead])
def list_tenants(
    db: Session = Depends(get_db),
    publish_target: str | None = Query(None, description="Filter: dev_team | tenant_env"),
):
    query = db.query(CustomerTenant).order_by(CustomerTenant.id.desc())
    if publish_target:
        query = query.filter(CustomerTenant.publish_target == publish_target)
    rows = query.all()
    out: list[TenantRead] = []
    for row in rows:
        ver = (
            db.query(AtsConnectorVersion)
            .options(joinedload(AtsConnectorVersion.connector))
            .filter(AtsConnectorVersion.id == row.ats_version_id)
            .first()
        )
        if ver and ver.connector:
            out.append(_to_read(row, ver.connector.ats_name, ver.connector.ats_code))
        else:
            out.append(_to_read(row, "—", "—"))
    return out


@router.post("", response_model=TenantRead, status_code=201)
def create_tenant(body: TenantCreate, db: Session = Depends(get_db)):
    ver = (
        db.query(AtsConnectorVersion)
        .options(joinedload(AtsConnectorVersion.connector))
        .filter(AtsConnectorVersion.id == body.ats_version_id)
        .first()
    )
    if not ver or not ver.connector:
        raise HTTPException(400, "Invalid ATS connector selection")

    row = CustomerTenant(
        company_id=_next_company_id(db),
        company_name=body.company_name.strip(),
        logo_url=body.logo_url,
        company_category=body.company_category.strip(),
        ats_version_id=body.ats_version_id,
        admin_full_name=body.admin_full_name.strip(),
        admin_email=str(body.admin_email).strip(),
        admin_employee_id=body.admin_employee_id.strip(),
        is_active=True,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _to_read(row, ver.connector.ats_name, ver.connector.ats_code)


@router.get("/{company_id}", response_model=TenantRead)
def get_tenant(company_id: str, db: Session = Depends(get_db)):
    row, ats_name, ats_code = _load_row(db, company_id)
    return _to_read(row, ats_name, ats_code)


@router.patch("/{company_id}/active", response_model=TenantRead)
def set_active(company_id: str, body: TenantActivePatch, db: Session = Depends(get_db)):
    row, ats_name, ats_code = _load_row(db, company_id)
    row.is_active = body.is_active
    db.commit()
    db.refresh(row)
    return _to_read(row, ats_name, ats_code)


@router.post("/{company_id}/publish", response_model=TenantRead)
def publish_tenant(company_id: str, body: TenantPublish, db: Session = Depends(get_db)):
    row, ats_name, ats_code = _load_row(db, company_id)
    row.publish_target = body.target
    row.published_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return _to_read(row, ats_name, ats_code)


@router.delete("/{company_id}", status_code=204)
def delete_tenant(company_id: str, db: Session = Depends(get_db)):
    row = db.query(CustomerTenant).filter(CustomerTenant.company_id == company_id).first()
    if not row:
        raise HTTPException(404, "Tenant not found")
    db.delete(row)
    db.commit()