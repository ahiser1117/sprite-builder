from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from app.routers import animations, sprites
from app.services.image_store import get_image_bytes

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


@app.get("/api/images/{image_id}")
async def get_image(image_id: str):
    data = get_image_bytes(image_id)
    if data is None:
        return Response(status_code=404)
    return Response(content=data, media_type="image/png")
