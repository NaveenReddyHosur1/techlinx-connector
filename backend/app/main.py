from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import Base, engine
from .routers import health, connections, workflows, executions, unified_api, connector_builder, tenants

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Techlinx Connect API – MVP backend foundation",
    docs_url="/docs",
    redoc_url="/redoc"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(health.router)
for router in [
    connections.router,
    workflows.router,
    executions.router,
    unified_api.router,
    connector_builder.router,
    tenants.router,
]:
    app.include_router(router, prefix=settings.api_prefix)

@app.get("/")
def root():
    return {"service": settings.app_name, "docs": "/docs", "health": "/health"}
