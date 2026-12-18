from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Connection
from ..schemas import ConnectionCreate, ConnectionRead
from ..services.connector_engine import test_connection, ConnectorError

router = APIRouter(prefix="/connections", tags=["connections"])

@router.get("", response_model=list[ConnectionRead])
def list_connections(db: Session = Depends(get_db)):
    return db.query(Connection).order_by(Connection.id.desc()).all()

@router.post("", response_model=ConnectionRead, status_code=201)
def create_connection(body: ConnectionCreate, db: Session = Depends(get_db)):
    row = Connection(**body.model_dump())
    db.add(row); db.commit(); db.refresh(row)
    return row

@router.delete("/{connection_id}")
def delete_connection(connection_id: int, db: Session = Depends(get_db)):
    row = db.get(Connection, connection_id)
    if not row:
        raise HTTPException(404, "Connection not found")
    db.delete(row); db.commit()
    return {"ok": True, "message": "Connection deleted"}

@router.post("/{connection_id}/test")
async def test_saved_connection(connection_id: int, db: Session = Depends(get_db)):
    row = db.get(Connection, connection_id)
    if not row:
        raise HTTPException(404, "Connection not found")
    try:
        result = await test_connection(row.protocol, row.endpoint)
        if result.get("reachable") is True:
            row.status = "Connected"
        elif result.get("reachable") is False:
            row.status = "Needs setup"
        db.commit()
        return {"ok": True, "connection": ConnectionRead.model_validate(row), "test": result}
    except ConnectorError as exc:
        row.status = "Needs setup"; db.commit()
        raise HTTPException(400, str(exc))
