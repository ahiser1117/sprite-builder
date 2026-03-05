from fastapi import APIRouter, HTTPException

from app.schemas import AnimationFrameRequest, AnimationFrameResponse, SpriteInfo
from app.services.gemini import generate_animation_frame

router = APIRouter(prefix="/api/animations", tags=["animations"])


@router.post("/generate-frame", response_model=AnimationFrameResponse)
async def generate_frame(request: AnimationFrameRequest):
    image_ids = await generate_animation_frame(
        base_sprite_id=request.base_sprite_id,
        previous_frame_ids=request.previous_frame_ids,
        action=request.action,
        frame_number=request.frame_number,
        total_frames=request.total_frames,
        variant_count=request.variant_count,
    )
    if not image_ids:
        raise HTTPException(status_code=502, detail="Failed to generate any frame variants")
    return AnimationFrameResponse(
        variants=[
            SpriteInfo(id=img_id, url=f"/api/images/{img_id}")
            for img_id in image_ids
        ]
    )
