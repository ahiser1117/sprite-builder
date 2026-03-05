import asyncio
from io import BytesIO

from google import genai
from google.genai import types
from PIL import Image

from app.config import settings
from app.services.image_store import get_image_bytes, save_image
from app.services.prompts import animation_frame_prompt, sprite_generation_prompt

_client: genai.Client | None = None
_semaphore = asyncio.Semaphore(settings.max_concurrent_requests)


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not configured")
        _client = genai.Client(api_key=settings.gemini_api_key)
    return _client


def _extract_png(response) -> bytes | None:
    for part in response.candidates[0].content.parts:
        if part.inline_data and part.inline_data.mime_type.startswith("image/"):
            raw = part.inline_data.data
            # Convert to PNG with transparency
            img = Image.open(BytesIO(raw))
            buf = BytesIO()
            img.save(buf, format="PNG")
            return buf.getvalue()
    return None


async def _generate_one(prompt: str, image_parts: list | None = None) -> bytes | None:
    async with _semaphore:
        contents = []
        if image_parts:
            contents.extend(image_parts)
        contents.append(prompt)

        client = _get_client()
        response = await asyncio.to_thread(
            client.models.generate_content,
            model=settings.gemini_model,
            contents=contents,
            config=types.GenerateContentConfig(
                response_modalities=["image", "text"],
            ),
        )
        return _extract_png(response)


async def generate_sprites(description: str, count: int) -> list[str]:
    prompt = sprite_generation_prompt(description)
    tasks = [_generate_one(prompt) for _ in range(count)]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    image_ids = []
    for result in results:
        if isinstance(result, bytes):
            image_ids.append(save_image(result))
    return image_ids


async def generate_animation_frame(
    base_sprite_id: str,
    previous_frame_ids: list[str],
    action: str,
    frame_number: int,
    total_frames: int,
    variant_count: int,
) -> list[str]:
    prompt = animation_frame_prompt(action, frame_number, total_frames)

    # Build image context
    image_parts = []
    all_ids = [base_sprite_id] + previous_frame_ids
    for img_id in all_ids:
        data = get_image_bytes(img_id)
        if data:
            image_parts.append(
                types.Part.from_bytes(data=data, mime_type="image/png")
            )

    tasks = [_generate_one(prompt, image_parts) for _ in range(variant_count)]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    image_ids = []
    for result in results:
        if isinstance(result, bytes):
            image_ids.append(save_image(result))
    return image_ids
