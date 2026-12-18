from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, HttpUrl
from typing import Any

class ConnectionCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    provider: str = Field(min_length=1, max_length=100)
    protocol: str = Field(pattern="^(REST|SOAP|GraphQL|SFTP|Webhooks)$")
    environment: str = "Sandbox"
    endpoint: str = Field(min_length=1, max_length=1000)

class ConnectionRead(ConnectionCreate):
    id: int
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class WorkflowCreate(BaseModel):
    name: str
    source_connection_id: int | None = None
    destination_connection_id: int | None = None
    trigger_type: str = "Manual"
    retry_policy: str = "3 attempts"
    definition: dict[str, Any] = {}

class WorkflowRead(WorkflowCreate):
    id: int
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ExecuteRequest(BaseModel):
    dry_run: bool = True
    payload: dict[str, Any] = {}

class ExecutionRead(BaseModel):
    id: int
    workflow_id: int | None
    workflow_name: str
    source: str
    destination: str
    status: str
    duration_ms: int
    request_payload: dict
    response_payload: dict
    error_message: str | None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class ApiResponse(BaseModel):
    ok: bool
    data: Any = None
    message: str | None = None
