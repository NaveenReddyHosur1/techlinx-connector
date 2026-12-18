from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Integer, Text, JSON, ForeignKey, UniqueConstraint, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base

def utcnow():
    return datetime.now(timezone.utc)

class Connection(Base):
    __tablename__ = "connections"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    provider: Mapped[str] = mapped_column(String(100), nullable=False)
    protocol: Mapped[str] = mapped_column(String(30), nullable=False)
    environment: Mapped[str] = mapped_column(String(30), default="Sandbox")
    endpoint: Mapped[str] = mapped_column(String(1000), nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="Needs setup")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

class Workflow(Base):
    __tablename__ = "workflows"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    source_connection_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    destination_connection_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    trigger_type: Mapped[str] = mapped_column(String(40), default="Manual")
    retry_policy: Mapped[str] = mapped_column(String(40), default="3 attempts")
    definition: Mapped[dict] = mapped_column(JSON, default=dict)
    status: Mapped[str] = mapped_column(String(30), default="Draft")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

class Execution(Base):
    __tablename__ = "executions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    workflow_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    workflow_name: Mapped[str] = mapped_column(String(200), nullable=False)
    source: Mapped[str] = mapped_column(String(100), default="Demo source")
    destination: Mapped[str] = mapped_column(String(100), default="Demo destination")
    status: Mapped[str] = mapped_column(String(30), default="Queued")
    duration_ms: Mapped[int] = mapped_column(Integer, default=0)
    request_payload: Mapped[dict] = mapped_column(JSON, default=dict)
    response_payload: Mapped[dict] = mapped_column(JSON, default=dict)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AtsConnector(Base):
    """ATS product registration (stable identity across versions)."""
    __tablename__ = "ats_connectors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    ats_code: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    ats_name: Mapped[str] = mapped_column(String(200), nullable=False)
    logo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    vendor_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    category: Mapped[str] = mapped_column(String(60), default="ATS")
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    website: Mapped[str | None] = mapped_column(String(500), nullable=True)
    api_docs_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    versions: Mapped[list["AtsConnectorVersion"]] = relationship(
        back_populates="connector", cascade="all, delete-orphan"
    )


class AtsConnectorVersion(Base):
    """Versioned ATS connector configuration (wizard payload in config JSON)."""
    __tablename__ = "ats_connector_versions"
    __table_args__ = (UniqueConstraint("connector_id", "version", name="uq_connector_version"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    connector_id: Mapped[int] = mapped_column(ForeignKey("ats_connectors.id"), index=True, nullable=False)
    version: Mapped[str] = mapped_column(String(40), default="1.0.0")
    status: Mapped[str] = mapped_column(String(30), default="Draft", index=True)
    protocols: Mapped[list] = mapped_column(JSON, default=list)
    auth_type: Mapped[str | None] = mapped_column(String(80), nullable=True)
    operations_count: Mapped[int] = mapped_column(Integer, default=0)
    assigned_customers: Mapped[int] = mapped_column(Integer, default=0)
    config: Mapped[dict] = mapped_column(JSON, default=dict)
    release_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_by: Mapped[str] = mapped_column(String(120), default="Super Admin")
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    connector: Mapped["AtsConnector"] = relationship(back_populates="versions")


class AtsConnectorTestRun(Base):
    __tablename__ = "ats_connector_test_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    version_id: Mapped[int] = mapped_column(ForeignKey("ats_connector_versions.id"), index=True)
    execution_id: Mapped[str] = mapped_column(String(40), index=True)
    operation_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    request_method: Mapped[str | None] = mapped_column(String(20), nullable=True)
    request_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    request_headers: Mapped[dict] = mapped_column(JSON, default=dict)
    request_payload: Mapped[dict] = mapped_column(JSON, default=dict)
    response_status: Mapped[int] = mapped_column(Integer, default=200)
    response_body: Mapped[dict] = mapped_column(JSON, default=dict)
    duration_ms: Mapped[int] = mapped_column(Integer, default=0)
    validation_status: Mapped[str] = mapped_column(String(40), default="Simulated")
    error_details: Mapped[str | None] = mapped_column(Text, nullable=True)
    simulated: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class CustomerTenant(Base):
    """Customer organization onboarded from Super Admin."""
    __tablename__ = "customer_tenants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    company_id: Mapped[str] = mapped_column(String(20), unique=True, index=True, nullable=False)
    company_name: Mapped[str] = mapped_column(String(200), nullable=False)
    logo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    company_category: Mapped[str] = mapped_column(String(120), nullable=False)
    ats_version_id: Mapped[int] = mapped_column(ForeignKey("ats_connector_versions.id"), index=True)
    admin_full_name: Mapped[str] = mapped_column(String(200), nullable=False)
    admin_email: Mapped[str] = mapped_column(String(320), nullable=False, index=True)
    admin_employee_id: Mapped[str] = mapped_column(String(80), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    publish_target: Mapped[str | None] = mapped_column(String(30), nullable=True, index=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class LicenseConnectorAssignment(Base):
    """Published ATS connectors assignable to customer licenses."""
    __tablename__ = "license_connector_assignments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    license_key: Mapped[str] = mapped_column(String(80), index=True, default="demo")
    tenant_name: Mapped[str] = mapped_column(String(200), default="")
    version_id: Mapped[int] = mapped_column(ForeignKey("ats_connector_versions.id"), index=True)
    enabled_operations: Mapped[list] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
