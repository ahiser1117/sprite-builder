from pydantic import BaseModel, Field


class SpriteGenerateRequest(BaseModel):
    description: str = Field(..., min_length=1, max_length=500)
    count: int = Field(default=4, ge=2, le=8)


class SpriteInfo(BaseModel):
    id: str
    url: str


class SpriteGenerateResponse(BaseModel):
    sprites: list[SpriteInfo]


class AnimationFrameRequest(BaseModel):
    base_sprite_id: str
    previous_frame_ids: list[str] = Field(default_factory=list)
    action: str = Field(..., min_length=1, max_length=200)
    frame_number: int = Field(..., ge=1)
    total_frames: int = Field(..., ge=2, le=12)
    variant_count: int = Field(default=2, ge=2, le=4)


class AnimationFrameResponse(BaseModel):
    variants: list[SpriteInfo]
