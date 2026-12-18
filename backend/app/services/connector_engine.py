"""Protocol adapter foundation.

REST is implemented as a real HTTP request adapter.
SOAP, GraphQL, SFTP and Webhooks are explicit extension points; add vendor-specific
auth, request construction, response normalization and tests before production use.
"""
from typing import Any
import httpx

SUPPORTED = {"REST", "SOAP", "GraphQL", "SFTP", "Webhooks"}

class ConnectorError(Exception):
    pass

async def test_rest_endpoint(endpoint: str, timeout: float = 8.0) -> dict[str, Any]:
    if not endpoint.startswith(("http://", "https://")):
        raise ConnectorError("REST endpoint must begin with http:// or https://")
    try:
        async with httpx.AsyncClient(timeout=timeout, follow_redirects=False) as client:
            response = await client.get(endpoint)
        return {
            "reachable": True,
            "http_status": response.status_code,
            "content_type": response.headers.get("content-type"),
            "note": "Endpoint responded. This does not validate provider credentials or API permissions."
        }
    except httpx.TimeoutException as exc:
        raise ConnectorError("Endpoint test timed out") from exc
    except httpx.HTTPError as exc:
        raise ConnectorError(f"Endpoint could not be reached: {exc.__class__.__name__}") from exc

async def test_connection(protocol: str, endpoint: str) -> dict[str, Any]:
    protocol = protocol.upper()
    if protocol == "REST":
        return await test_rest_endpoint(endpoint)
    if protocol in {"SOAP", "GRAPHQL", "SFTP", "WEBHOOKS"}:
        return {
            "reachable": None,
            "supported_protocol": protocol,
            "note": f"{protocol} adapter interface is scaffolded; protocol-specific handshake is not implemented in this MVP."
        }
    raise ConnectorError(f"Unsupported protocol: {protocol}")

def transform_candidate(payload: dict[str, Any]) -> dict[str, Any]:
    """Small example canonical mapping; real mappings should be versioned/configurable."""
    return {
        "id": payload.get("id") or payload.get("candidateId"),
        "person": {
            "givenName": payload.get("firstName") or payload.get("first_name"),
            "familyName": payload.get("lastName") or payload.get("last_name"),
            "email": payload.get("email"),
            "phone": payload.get("phone")
        },
        "sourceSystem": payload.get("sourceSystem", "unknown"),
        "extensions": payload.get("extensions", {})
    }
