from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

PublishTarget = Literal["dev_team", "tenant_env"]


class TenantCreate(BaseModel):
    company_name: str = Field(min_length=1, max_length=200)
    logo_url: str | None = None
    company_category: str = Field(min_length=1, max_length=120)
    ats_version_id: int
    admin_full_name: str = Field(min_length=1, max_length=200)
    admin_email: str = Field(min_length=3, max_length=320)
    admin_employee_id: str = Field(min_length=1, max_length=80)


class TenantPublish(BaseModel):
    target: PublishTarget


class TenantActivePatch(BaseModel):
    is_active: bool


class TenantRead(BaseModel):
    id: int
    company_id: str
    company_name: str
    logo_url: str | None
    company_category: str
    ats_version_id: int
    ats_name: str
    ats_code: str
    admin_full_name: str
    admin_email: str
    admin_employee_id: str
    is_active: bool
    publish_target: PublishTarget | None
    published_at: datetime | None
    created_at: datetime

    model_config = {"from_attributes": True}


class NextCompanyIdRead(BaseModel):
    company_id: str