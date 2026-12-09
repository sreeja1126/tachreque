
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Tachreque Jewellery Management System"
    VERSION: str = "1.0.0"

    DATABASE_URL: str = ""

    SECRET_KEY: str = ""
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Demo owner authentication
    DEMO_OWNER_USERNAME: str = "demo@tachreque.com"
    DEMO_OWNER_PASSWORD_HASH: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )


settings = Settings()
