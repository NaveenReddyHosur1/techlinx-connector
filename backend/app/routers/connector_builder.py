from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import AtsConnector, AtsConnectorTestRun, AtsConnectorVersion, LicenseConnectorAssignment
from ..schemas_connector_builder import (
    AtsConnectorConfigPatch,
    AtsConnectorGeneralCreate,
    AtsConnectorListResponse,
    AtsConnectorSummary,
    AtsConnectorVersionRead,
    CodeCheckResponse,
    LicenseConnectorAssign,
    PublishedConnectorOption,
    PublishRequest,
    SimulateTestRequest,
)
from ..services.connector_builder_service import (
    bump_version,
    empty_config,
    merge_config,
    reindex_version,
    simulate_test,
    version_to_read,
)

router = APIRouter(prefix="/connector-builder", tags=["connector-builder"])


def _get_version(db: Session, version_id: int) -> tuple[AtsConnectorVersion, AtsConnector]:
    row = (
        db.query(AtsConnectorVersion)
        .options(joinedload(AtsConnectorVersion.connector))
        .filter(AtsConnectorVersion.id == version_id)
        .first()
    )
    if not row or not row.connector:
        raise HTTPException(404, "ATS connector version not found")
    return row, row.connector


@router.get("/ats/summary", response_model=AtsConnectorSummary)
def ats_summary(db: Session = Depends(get_db)):
    q = db.query(AtsConnectorVersion)
    return AtsConnectorSummary(
        total=q.count(),
        published=q.filter(AtsConnectorVersion.status == "Published").count(),
        draft=q.filter(AtsConnectorVersion.status == "Draft").count(),
        deprecated=q.filter(AtsConnectorVersion.status == "Deprecated").count(),
    )


@router.get("/ats", response_model=AtsConnectorListResponse)
def list_ats(
    db: Session = Depends(get_db),
    search: str | None = None,
    protocol: str | None = None,
    auth_type: str | None = None,
    status: str | None = None,
    sort: str = "created_at",
    order: str = "desc",
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
):
    query = db.query(AtsConnectorVersion).join(AtsConnector)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(AtsConnector.ats_name.ilike(term), AtsConnector.ats_code.ilike(term))
        )
    if protocol:
        query = query.filter(AtsConnectorVersion.protocols.like(f'%"{protocol}"%'))
    if auth_type:
        query = query.filter(AtsConnectorVersion.auth_type == auth_type)
    if status:
        query = query.filter(AtsConnectorVersion.status == status)

    sort_col = {
        "ats_name": AtsConnector.ats_name,
        "ats_code": AtsConnector.ats_code,
        "version": AtsConnectorVersion.version,
        "status": AtsConnectorVersion.status,
        "created_at": AtsConnectorVersion.created_at,
    }.get(sort, AtsConnectorVersion.created_at)
    query = query.order_by(sort_col.desc() if order == "desc" else sort_col.asc())

    total = query.count()
    rows = query.offset((page - 1) * page_size).limit(page_size).all()
    items = [AtsConnectorVersionRead(**version_to_read(r, r.connector)) for r in rows]
    return AtsConnectorListResponse(items=items, total=total, page=page, page_size=page_size)


@router.get("/ats/codes/check", response_model=CodeCheckResponse)
def check_code(
    code: str,
    connector_id: int | None = None,
    db: Session = Depends(get_db),
):
    existing = db.query(AtsConnector).filter(AtsConnector.ats_code == code).first()
    if existing and (connector_id is None or existing.id != connector_id):
        return CodeCheckResponse(available=False, message="ATS code is already in use")
    return CodeCheckResponse(available=True)


@router.post("/ats", response_model=AtsConnectorVersionRead, status_code=201)
def create_ats(body: AtsConnectorGeneralCreate, db: Session = Depends(get_db)):
    existing = db.query(AtsConnector).filter(AtsConnector.ats_code == body.ats_code).first()
    if existing:
        raise HTTPException(400, "ATS code already exists")

    conn = AtsConnector(
        ats_code=body.ats_code,
        ats_name=body.ats_name,
        logo_url=body.logo_url,
        vendor_name=body.vendor_name,
        category=body.category,
        description=body.description,
        website=body.website,
        api_docs_url=body.api_docs_url,
    )
    db.add(conn)
    db.flush()

    cfg = empty_config()
    cfg["general"] = body.model_dump()
    cfg["general"]["connectorVersion"] = body.connector_version
    cfg["general"]["status"] = "Draft"

    ver = AtsConnectorVersion(
        connector_id=conn.id,
        version=body.connector_version,
        status="Draft",
        config=cfg,
    )
    reindex_version(ver)
    db.add(ver)
    db.commit()
    db.refresh(ver)
    return AtsConnectorVersionRead(**version_to_read(ver, conn))


@router.get("/ats/{version_id}", response_model=AtsConnectorVersionRead)
def get_ats(version_id: int, db: Session = Depends(get_db)):
    ver, conn = _get_version(db, version_id)
    return AtsConnectorVersionRead(**version_to_read(ver, conn))


@router.delete("/ats/{version_id}", status_code=204)
def delete_ats(version_id: int, db: Session = Depends(get_db)):
    """Remove ATS connector and all versions, tests, and license links."""
    _, conn = _get_version(db, version_id)
    version_ids = [v.id for v in conn.versions]
    if version_ids:
        db.query(AtsConnectorTestRun).filter(
            AtsConnectorTestRun.version_id.in_(version_ids)
        ).delete(synchronize_session=False)
        db.query(LicenseConnectorAssignment).filter(
            LicenseConnectorAssignment.version_id.in_(version_ids)
        ).delete(synchronize_session=False)
    db.delete(conn)
    db.commit()


@router.patch("/ats/{version_id}", response_model=AtsConnectorVersionRead)
def patch_ats(version_id: int, body: AtsConnectorConfigPatch, db: Session = Depends(get_db)):
    ver, conn = _get_version(db, version_id)
    if ver.status == "Published":
        raise HTTPException(400, "Published connectors are read-only. Create a new version to edit.")

    cfg_patch = {
        k: v
        for k, v in body.model_dump(exclude_none=True).items()
        if k not in ("status", "release_notes")
    }
    ver.config = merge_config(ver.config, cfg_patch)
    if body.status:
        ver.status = body.status
    if body.release_notes is not None:
        ver.release_notes = body.release_notes

    general = body.general
    if general:
        if "ats_name" in general or "atsName" in general:
            conn.ats_name = general.get("ats_name") or general.get("atsName") or conn.ats_name
        if "ats_code" in general or "atsCode" in general:
            new_code = general.get("ats_code") or general.get("atsCode")
            if new_code and new_code != conn.ats_code:
                clash = db.query(AtsConnector).filter(AtsConnector.ats_code == new_code).first()
                if clash and clash.id != conn.id:
                    raise HTTPException(400, "ATS code already exists")
                conn.ats_code = new_code
        for field, key in [
            ("logo_url", "logo_url"),
            ("logoUrl", "logo_url"),
            ("vendor_name", "vendor_name"),
            ("vendorName", "vendor_name"),
            ("category", "category"),
            ("description", "description"),
            ("website", "website"),
            ("api_docs_url", "api_docs_url"),
            ("apiDocsUrl", "api_docs_url"),
        ]:
            if field in general:
                setattr(conn, key if field != "logoUrl" else "logo_url", general[field])

    reindex_version(ver)
    ver.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(ver)
    return AtsConnectorVersionRead(**version_to_read(ver, conn))


@router.post("/ats/{version_id}/duplicate", response_model=AtsConnectorVersionRead, status_code=201)
def duplicate_ats(version_id: int, db: Session = Depends(get_db)):
    ver, conn = _get_version(db, version_id)
    suffix = 1
    while True:
        code = f"{conn.ats_code}_COPY{suffix}"
        if not db.query(AtsConnector).filter(AtsConnector.ats_code == code).first():
            break
        suffix += 1

    new_conn = AtsConnector(
        ats_code=code,
        ats_name=f"{conn.ats_name} (copy)",
        logo_url=conn.logo_url,
        vendor_name=conn.vendor_name,
        category=conn.category,
        description=conn.description,
        website=conn.website,
        api_docs_url=conn.api_docs_url,
    )
    db.add(new_conn)
    db.flush()

    cfg = merge_config(ver.config, {})
    cfg["general"]["atsCode"] = code
    cfg["general"]["atsName"] = new_conn.ats_name
    cfg["general"]["status"] = "Draft"

    new_ver = AtsConnectorVersion(
        connector_id=new_conn.id,
        version="1.0.0",
        status="Draft",
        config=cfg,
    )
    reindex_version(new_ver)
    db.add(new_ver)
    db.commit()
    db.refresh(new_ver)
    return AtsConnectorVersionRead(**version_to_read(new_ver, new_conn))


@router.post("/ats/{version_id}/new-version", response_model=AtsConnectorVersionRead, status_code=201)
def new_version(version_id: int, db: Session = Depends(get_db)):
    ver, conn = _get_version(db, version_id)
    new_ver_str = bump_version(ver.version)
    while (
        db.query(AtsConnectorVersion)
        .filter(AtsConnectorVersion.connector_id == conn.id, AtsConnectorVersion.version == new_ver_str)
        .first()
    ):
        new_ver_str = bump_version(new_ver_str)

    cfg = merge_config(ver.config, {})
    cfg["general"]["connectorVersion"] = new_ver_str
    cfg["general"]["status"] = "Draft"

    row = AtsConnectorVersion(
        connector_id=conn.id,
        version=new_ver_str,
        status="Draft",
        config=cfg,
        protocols=ver.protocols,
        auth_type=ver.auth_type,
        operations_count=ver.operations_count,
    )
    reindex_version(row)
    db.add(row)
    db.commit()
    db.refresh(row)
    return AtsConnectorVersionRead(**version_to_read(row, conn))


@router.post("/ats/{version_id}/deprecate", response_model=AtsConnectorVersionRead)
def deprecate_ats(version_id: int, db: Session = Depends(get_db)):
    ver, conn = _get_version(db, version_id)
    ver.status = "Deprecated"
    ver.config = merge_config(ver.config, {"general": {"status": "Deprecated"}})
    db.commit()
    db.refresh(ver)
    return AtsConnectorVersionRead(**version_to_read(ver, conn))


@router.post("/ats/{version_id}/publish", response_model=AtsConnectorVersionRead)
def publish_ats(version_id: int, body: PublishRequest, db: Session = Depends(get_db)):
    ver, conn = _get_version(db, version_id)
    if ver.status == "Published":
        raise HTTPException(400, "Already published")
    ver.status = "Published"
    ver.release_notes = body.release_notes
    ver.published_at = datetime.now(timezone.utc)
    ver.config = merge_config(ver.config, {"general": {"status": "Published"}, "review": {"publishedSimulated": True}})
    db.commit()
    db.refresh(ver)
    return AtsConnectorVersionRead(**version_to_read(ver, conn))


@router.get("/ats/{version_id}/versions", response_model=list[AtsConnectorVersionRead])
def version_history(version_id: int, db: Session = Depends(get_db)):
    ver, conn = _get_version(db, version_id)
    rows = (
        db.query(AtsConnectorVersion)
        .filter(AtsConnectorVersion.connector_id == conn.id)
        .order_by(AtsConnectorVersion.created_at.desc())
        .all()
    )
    return [AtsConnectorVersionRead(**version_to_read(r, conn)) for r in rows]


@router.get("/ats/{version_id}/tests")
def test_history(version_id: int, db: Session = Depends(get_db)):
    _get_version(db, version_id)
    rows = (
        db.query(AtsConnectorTestRun)
        .filter(AtsConnectorTestRun.version_id == version_id)
        .order_by(AtsConnectorTestRun.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": r.id,
            "execution_id": r.execution_id,
            "operation_name": r.operation_name,
            "request_method": r.request_method,
            "request_url": r.request_url,
            "request_headers": r.request_headers,
            "request_payload": r.request_payload,
            "response_status": r.response_status,
            "response_body": r.response_body,
            "duration_ms": r.duration_ms,
            "validation_status": r.validation_status,
            "error_details": r.error_details,
            "simulated": r.simulated,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.post("/ats/{version_id}/tests/simulate")
def run_simulated_test(version_id: int, body: SimulateTestRequest, db: Session = Depends(get_db)):
    ver, _ = _get_version(db, version_id)
    run = simulate_test(db, ver, body.test_type, body.operation_code, body.environment)
    return {"ok": True, "simulated": True, "result": {
        "execution_id": run.execution_id,
        "operation_name": run.operation_name,
        "request_method": run.request_method,
        "request_url": run.request_url,
        "request_headers": run.request_headers,
        "request_payload": run.request_payload,
        "response_status": run.response_status,
        "response_body": run.response_body,
        "duration_ms": run.duration_ms,
        "validation_status": run.validation_status,
        "simulated": run.simulated,
    }}


@router.get("/published", response_model=list[PublishedConnectorOption])
def published_for_licenses(db: Session = Depends(get_db)):
    rows = (
        db.query(AtsConnectorVersion)
        .join(AtsConnector)
        .filter(AtsConnectorVersion.status == "Published")
        .order_by(AtsConnector.ats_name)
        .all()
    )
    return [
        PublishedConnectorOption(
            version_id=r.id,
            connector_id=r.connector_id,
            ats_name=r.connector.ats_name,
            ats_code=r.connector.ats_code,
            version=r.version,
            operations_count=r.operations_count,
        )
        for r in rows
    ]


@router.post("/license-assignments")
def assign_license_connector(body: LicenseConnectorAssign, db: Session = Depends(get_db)):
    ver, _ = _get_version(db, body.version_id)
    if ver.status != "Published":
        raise HTTPException(400, "Only published connector versions can be assigned to licenses")
    row = LicenseConnectorAssignment(
        license_key=body.license_key,
        tenant_name=body.tenant_name,
        version_id=body.version_id,
        enabled_operations=body.enabled_operations,
    )
    db.add(row)
    ver.assigned_customers = (ver.assigned_customers or 0) + 1
    db.commit()
    return {"ok": True, "assignment_id": row.id}


@router.get("/license-assignments")
def list_license_assignments(db: Session = Depends(get_db)):
    rows = db.query(LicenseConnectorAssignment).order_by(LicenseConnectorAssignment.id.desc()).all()
    return [{"id": r.id, "license_key": r.license_key, "tenant_name": r.tenant_name, "version_id": r.version_id} for r in rows]