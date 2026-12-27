import os
from typing import List, Union
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator
import json

class Settings(BaseSettings):
    APP_NAME: str = "CareerMatch AI"
    DEBUG: bool = True
    API_VERSION: str = "v1"

    DATABASE_URL: str = "sqlite+aiosqlite:///./data/careermatch.db"
    MODEL_DIR: str = "./models"
    DATA_DIR: str = "./data"

    MAX_RECOMMENDATIONS: int = 50
    TOP_K_DEFAULT: int = 10

    # Hybrid weights (must sum to 1.0)
    WEIGHT_SKILL: float = 0.50
    WEIGHT_DESC: float = 0.20
    WEIGHT_TITLE: float = 0.10
    WEIGHT_EXPERIENCE: float = 0.10
    WEIGHT_EDUCATION: float = 0.05
    WEIGHT_LOCATION: float = 0.05

    CORS_ORIGINS: Union[List[str], str] = ["http://localhost:5173", "http://localhost:3000"]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, list):
            return v
        return ["http://localhost:5173", "http://localhost:3000"]

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
