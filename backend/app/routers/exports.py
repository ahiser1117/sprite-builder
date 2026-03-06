from io import BytesIO

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from PIL import Image

from app.schemas import ExportGifRequest, ExportSpritesheetRequest
from app.services.image_store import get_image_bytes

router = APIRouter(prefix="/api/export", tags=["export"])


def _load_images(image_ids: list[str]) -> list[Image.Image]:
    images = []
    for img_id in image_ids:
        data = get_image_bytes(img_id)
        if data is None:
            raise HTTPException(status_code=404, detail=f"Image {img_id} not found")
        images.append(Image.open(BytesIO(data)).convert("RGBA"))
    return images


@router.post("/spritesheet")
async def export_spritesheet(request: ExportSpritesheetRequest):
    images = _load_images(request.image_ids)
    w = images[0].width
    h = images[0].height
    sheet = Image.new("RGBA", (w * len(images), h), (0, 0, 0, 0))
    for i, img in enumerate(images):
        sheet.paste(img, (i * w, 0))
    buf = BytesIO()
    sheet.save(buf, format="PNG")
    return Response(
        content=buf.getvalue(),
        media_type="image/png",
        headers={"Content-Disposition": "attachment; filename=spritesheet.png"},
    )


@router.post("/gif")
async def export_gif(request: ExportGifRequest):
    images = _load_images(request.image_ids)
    # Convert RGBA to P mode with transparency for GIF
    gif_frames = []
    for img in images:
        bg = Image.new("RGBA", img.size, (0, 0, 0, 0))
        bg.paste(img, (0, 0), img)
        gif_frames.append(bg)

    buf = BytesIO()
    duration = int(1000 / request.fps)
    gif_frames[0].save(
        buf,
        format="GIF",
        save_all=True,
        append_images=gif_frames[1:],
        duration=duration,
        loop=0,
        disposal=2,
        transparency=0,
    )
    return Response(
        content=buf.getvalue(),
        media_type="image/gif",
        headers={"Content-Disposition": "attachment; filename=animation.gif"},
    )
