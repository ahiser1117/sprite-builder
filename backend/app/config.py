from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.0-flash-exp"
    image_dir: str = "generated_images"
    max_concurrent_requests: int = 4

    model_config = {"env_file": ".env"}


settings = Settings()
