from fastapi import APIRouter
from typing import Any
from ..services.connector_engine import transform_candidate

router = APIRouter(prefix="/v1", tags=["unified APIs"])

@router.get("/candidates")
def list_candidates():
    return {"data": [], "meta": {"total": 0, "note": "Connect a provider adapter to retrieve live candidates."}}

@router.post("/candidates/normalize")
def normalize_candidate(payload: dict[str, Any]):
    return {"data": transform_candidate(payload), "meta": {"model": "techlinx-candidate-v1"}}

@router.get("/jobs")
def list_jobs():
    return {"data": [], "meta": {"total": 0, "note": "Connect a provider adapter to retrieve live jobs."}}

@router.get("/employees")
def list_employees():
    return {"data": [], "meta": {"total": 0, "note": "Connect a provider adapter to retrieve live employees."}}
