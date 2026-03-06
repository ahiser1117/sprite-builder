from io import BytesIO

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from PIL import Image

from app.routers import animations, exports, sprites
from app.schemas import SliceRequest, SliceResponse, SpriteInfo
from app.services.image_store import get_image_bytes, save_image

app = FastAPI(title="Sprite Builder API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sprites.router)
app.include_router(animations.router)
app.include_router(exports.router)


@app.get("/api/images/{image_id}")
async def get_image(image_id: str):
    data = get_image_bytes(image_id)
    if data is None:
        return Response(status_code=404)
    return Response(content=data, media_type="image/png")


@app.post("/api/images/slice", response_model=SliceResponse)
async def slice_image(request: SliceRequest):
    data = get_image_bytes(request.image_id)
    if data is None:
        raise HTTPException(status_code=404, detail="Image not found")

    img = Image.open(BytesIO(data)).convert("RGBA")
    w, h = img.size

    # positions are fractional (0-1), representing where to cut
    cuts = sorted(request.positions)
    # Build edges: 0 -> cut1 -> cut2 -> ... -> 1
    edges = [0.0] + cuts + [1.0]

    frame_ids = []
    for i in range(len(edges) - 1):
        x1 = round(edges[i] * w)
        x2 = round(edges[i + 1] * w)
        if x2 <= x1:
            continue
        cropped = img.crop((x1, 0, x2, h))
        buf = BytesIO()
        cropped.save(buf, format="PNG")
        frame_id = save_image(buf.getvalue())
        frame_ids.append(frame_id)

    return SliceResponse(
        frames=[
            SpriteInfo(id=fid, url=f"/api/images/{fid}")
            for fid in frame_ids
        ]
    )
