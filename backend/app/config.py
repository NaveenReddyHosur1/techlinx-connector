from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "Techlinx Connect API"
    environment: str = "development"
    database_url: str = "sqlite:///./techlinx_connect.db"
    cors_origins: str = (
        "http://localhost:5173,"
        "http://super-admin.localhost:5173,"
        "http://tenant.localhost:5173,"
        "http://connector.localhost:5173,"
        "http://app.localhost:5173"
    )
    api_prefix: str = "/api/v1"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [x.strip() for x in self.cors_origins.split(",") if x.strip()]

settings = Settings()
