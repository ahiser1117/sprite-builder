from typing import Literal

from pydantic import BaseModel, Field

SUPPORTED_IMAGE_SIZES = ["512px", "1K", "2K", "4K"]

ImageSize = Literal["512px", "1K", "2K", "4K"]


class SpriteGenerateRequest(BaseModel):
    description: str = Field(..., min_length=1, max_length=500)
    count: int = Field(default=4, ge=2, le=8)
    image_size: ImageSize = "1K"


class SpriteInfo(BaseModel):
    id: str
    url: str


class SpriteGenerateResponse(BaseModel):
    sprites: list[SpriteInfo]


class AnimationStripRequest(BaseModel):
    base_sprite_id: str
    previous_frame_ids: list[str] = Field(default_factory=list)
    action: str = Field(..., min_length=1, max_length=200)
    strip_number: int = Field(default=1, ge=1)
    variant_count: int = Field(default=2, ge=2, le=4)
    image_size: ImageSize = "1K"


class AnimationStripResponse(BaseModel):
    variants: list[SpriteInfo]


class SliceRequest(BaseModel):
    image_id: str
    positions: list[float] = Field(..., min_length=1)


class SliceResponse(BaseModel):
    frames: list[SpriteInfo]


class ExportSpritesheetRequest(BaseModel):
    image_ids: list[str] = Field(..., min_length=1)


class ExportGifRequest(BaseModel):
    image_ids: list[str] = Field(..., min_length=1)
    fps: int = Field(default=8, ge=1, le=60)
