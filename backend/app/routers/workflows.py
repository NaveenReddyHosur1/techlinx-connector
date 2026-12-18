from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Workflow
from ..schemas import WorkflowCreate, WorkflowRead, ExecuteRequest
from ..services.connector_engine import transform_candidate

router = APIRouter(prefix="/workflows", tags=["workflows"])

@router.get("", response_model=list[WorkflowRead])
def list_workflows(db: Session = Depends(get_db)):
    return db.query(Workflow).order_by(Workflow.id.desc()).all()

@router.post("", response_model=WorkflowRead, status_code=201)
def create_workflow(body: WorkflowCreate, db: Session = Depends(get_db)):
    row = Workflow(**body.model_dump())
    db.add(row); db.commit(); db.refresh(row)
    return row

@router.post("/{workflow_id}/execute")
def execute_workflow(workflow_id: int, body: ExecuteRequest, db: Session = Depends(get_db)):
    from ..models import Execution
    row = db.get(Workflow, workflow_id)
    if not row:
        raise HTTPException(404, "Workflow not found")
    sample = body.payload or {
        "id": "cand_10293", "firstName": "Aarav", "lastName": "Sharma",
        "email": "aarav.sharma@example.com", "sourceSystem": "workday"
    }
    mapped = transform_candidate(sample)
    result = {
        "mode": "dry_run" if body.dry_run else "connector_dispatch_not_configured",
        "mapped_payload": mapped,
        "message": "Mapping completed. No data was sent to a provider."
    }
    run = Execution(
        workflow_id=row.id, workflow_name=row.name, source="Configured source",
        destination="Configured destination", status="Success",
        duration_ms=12, request_payload=sample, response_payload=result
    )
    db.add(run); db.commit(); db.refresh(run)
    return {"ok": True, "execution": run.id, "status": run.status, "result": result}
