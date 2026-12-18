"""Helpers for ATS Connector Builder — config merge, indexing, simulated tests."""
from __future__ import annotations

import re
import uuid
from copy import deepcopy
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from ..models import AtsConnectorTestRun, AtsConnectorVersion

DEFAULT_CONFIG: dict = {
    "general": {},
    "protocols": {"selected": [], "settings": {}},
    "authentication": {"method": None, "settings": {}, "credentialFields": []},
    "connection": {
        "baseUrlTemplate": "",
        "apiVersion": "",
        "contentType": "application/json",
        "acceptHeader": "application/json",
        "requestTimeoutMs": 30000,
        "rateLimitPerMinute": 60,
        "maxRetries": 3,
        "retryIntervalMs": 1000,
        "sslVerification": True,
        "headers": [],
        "parameters": [],
    },
    "operations": {"groups": []},
    "schemas": {"byOperation": {}},
    "mapping": {"entity": "", "rules": [], "sampleSource": {}},
    "testing": {"lastResults": []},
    "review": {"checklist": {}},
}


def slug_code(name: str) -> str:
    base = re.sub(r"[^A-Za-z0-9]+", "_", name.strip()).strip("_").upper()
    return base[:80] or "CUSTOM_ATS"


def empty_config() -> dict:
    return deepcopy(DEFAULT_CONFIG)


def reindex_version(row: AtsConnectorVersion) -> None:
    cfg = row.config or {}
    protocols = cfg.get("protocols", {})
    selected = protocols.get("selected") or []
    row.protocols = selected
    auth = cfg.get("authentication", {})
    row.auth_type = auth.get("method") or row.auth_type
    groups = cfg.get("operations", {}).get("groups") or []
    count = sum(len(g.get("operations") or []) for g in groups)
    row.operations_count = count


def version_to_read(row: AtsConnectorVersion, connector: AtsConnector) -> dict:
    return {
        "id": row.id,
        "connector_id": connector.id,
        "ats_name": connector.ats_name,
        "ats_code": connector.ats_code,
        "logo_url": connector.logo_url,
        "vendor_name": connector.vendor_name,
        "category": connector.category,
        "version": row.version,
        "status": row.status,
        "protocols": row.protocols or [],
        "auth_type": row.auth_type,
        "operations_count": row.operations_count,
        "assigned_customers": row.assigned_customers,
        "config": row.config or {},
        "release_notes": row.release_notes,
        "created_by": row.created_by,
        "published_at": row.published_at,
        "created_at": row.created_at,
        "updated_at": row.updated_at,
    }


def merge_config(existing: dict, patch: dict) -> dict:
    out = deepcopy(existing or empty_config())
    for key, value in patch.items():
        if value is None:
            continue
        if key in out and isinstance(out[key], dict) and isinstance(value, dict):
            out[key] = {**out[key], **value}
        else:
            out[key] = value
    return out


def bump_version(current: str) -> str:
    parts = current.split(".")
    while len(parts) < 3:
        parts.append("0")
    try:
        major, minor, patch = int(parts[0]), int(parts[1]), int(parts[2])
    except ValueError:
        return "1.0.1"
    return f"{major}.{minor}.{patch + 1}"


def simulate_test(
    db: Session,
    version: AtsConnectorVersion,
    test_type: str,
    operation_code: str | None,
    environment: str,
) -> AtsConnectorTestRun:
    cfg = version.config or {}
    general = cfg.get("general", {})
    base = cfg.get("connection", {}).get("baseUrlTemplate") or ""
    op_label = operation_code or "CONNECTION_PING"
    run = AtsConnectorTestRun(
        version_id=version.id,
        execution_id=str(uuid.uuid4())[:8].upper(),
        operation_name=op_label if test_type == "operation" else test_type.upper(),
        request_method="GET" if test_type != "operation" else "POST",
        request_url=(
            f"{base.rstrip('/')}/v1/{op_label.lower()}" if test_type == "operation" and base else base or "(configure base URL)"
        ),
        request_headers={"Accept": "application/json", "Authorization": "***masked***"},
        request_payload={"environment": environment, "simulated": True},
        response_status=200,
        response_body={
            "ok": True,
            "simulated": True,
            "message": f"Simulated {test_type} test for {general.get('atsName', 'ATS')}",
            "records": [],
        },
        duration_ms=142,
        validation_status="Passed (simulated)",
        simulated=True,
    )
    db.add(run)
    db.commit()
    db.refresh(run)
    return run