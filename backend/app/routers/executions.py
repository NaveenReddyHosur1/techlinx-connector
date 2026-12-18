from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Execution
from ..schemas import ExecutionRead

router = APIRouter(prefix="/executions", tags=["executions"])

@router.get("", response_model=list[ExecutionRead])
def list_executions(limit: int = 100, db: Session = Depends(get_db)):
    limit = max(1, min(limit, 500))
    return db.query(Execution).order_by(Execution.id.desc()).limit(limit).all()
