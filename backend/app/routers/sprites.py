from fastapi import APIRouter, HTTPException

from app.schemas import SpriteGenerateRequest, SpriteGenerateResponse, SpriteInfo
from app.services.gemini import generate_sprites

router = APIRouter(prefix="/api/sprites", tags=["sprites"])


@router.post("/generate", response_model=SpriteGenerateResponse)
async def generate(request: SpriteGenerateRequest):
    image_ids = await generate_sprites(
        request.description,
        request.count,
        image_size=request.image_size,
    )
    if not image_ids:
        raise HTTPException(status_code=502, detail="Failed to generate any sprites")
    return SpriteGenerateResponse(
        sprites=[
            SpriteInfo(id=img_id, url=f"/api/images/{img_id}")
            for img_id in image_ids
        ]
    )
