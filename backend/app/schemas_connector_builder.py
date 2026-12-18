from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


ConnectorStatus = Literal["Draft", "Testing", "Published", "Deprecated"]


class AtsConnectorGeneralCreate(BaseModel):
    ats_name: str = Field(min_length=1, max_length=200)
    ats_code: str = Field(min_length=1, max_length=80, pattern=r"^[A-Za-z0-9_\-]+$")
    logo_url: str | None = None
    vendor_name: str | None = None
    category: str = "ATS"
    description: str | None = None
    website: str | None = None
    api_docs_url: str | None = None
    connector_version: str = "1.0.0"


class AtsConnectorConfigPatch(BaseModel):
    general: dict[str, Any] | None = None
    protocols: dict[str, Any] | None = None
    authentication: dict[str, Any] | None = None
    connection: dict[str, Any] | None = None
    operations: dict[str, Any] | None = None
    schemas: dict[str, Any] | None = None
    mapping: dict[str, Any] | None = None
    testing: dict[str, Any] | None = None
    review: dict[str, Any] | None = None
    status: ConnectorStatus | None = None
    release_notes: str | None = None


class AtsConnectorVersionRead(BaseModel):
    id: int
    connector_id: int
    ats_name: str
    ats_code: str
    logo_url: str | None
    vendor_name: str | None
    category: str
    version: str
    status: str
    protocols: list[str]
    auth_type: str | None
    operations_count: int
    assigned_customers: int
    config: dict[str, Any]
    release_notes: str | None
    created_by: str
    published_at: datetime | None
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=False)


class AtsConnectorListResponse(BaseModel):
    items: list[AtsConnectorVersionRead]
    total: int
    page: int
    page_size: int


class AtsConnectorSummary(BaseModel):
    total: int
    published: int
    draft: int
    deprecated: int


class PublishRequest(BaseModel):
    release_notes: str = Field(min_length=1)


class CodeCheckResponse(BaseModel):
    available: bool
    message: str | None = None


class SimulateTestRequest(BaseModel):
    test_type: Literal["auth", "connection", "operation", "mapping", "all"] = "connection"
    operation_code: str | None = None
    environment: str = "sandbox"


class LicenseConnectorAssign(BaseModel):
    license_key: str = "demo"
    tenant_name: str = ""
    version_id: int
    enabled_operations: list[str] = []


class PublishedConnectorOption(BaseModel):
    version_id: int
    connector_id: int
    ats_name: str
    ats_code: str
    version: str
    operations_count: int