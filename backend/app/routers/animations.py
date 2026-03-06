from fastapi import APIRouter, HTTPException

from app.schemas import AnimationStripRequest, AnimationStripResponse, SpriteInfo
from app.services.gemini import generate_animation_strip

router = APIRouter(prefix="/api/animations", tags=["animations"])


@router.post("/generate-strip", response_model=AnimationStripResponse)
async def generate_strip(request: AnimationStripRequest):
    image_ids = await generate_animation_strip(
        base_sprite_id=request.base_sprite_id,
        previous_frame_ids=request.previous_frame_ids,
        action=request.action,
        strip_number=request.strip_number,
        variant_count=request.variant_count,
        image_size=request.image_size,
    )
    if not image_ids:
        raise HTTPException(status_code=502, detail="Failed to generate any strip variants")
    return AnimationStripResponse(
        variants=[
            SpriteInfo(id=img_id, url=f"/api/images/{img_id}")
            for img_id in image_ids
        ]
    )
