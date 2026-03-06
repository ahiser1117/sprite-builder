import asyncio
from io import BytesIO

from google import genai
from google.genai import types
from PIL import Image

from app.config import settings
from app.services.image_store import get_image_bytes, save_image
from app.services.prompts import animation_strip_prompt, sprite_generation_prompt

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
            img = Image.open(BytesIO(raw))
            buf = BytesIO()
            img.save(buf, format="PNG")
            return buf.getvalue()
    return None


async def _generate_one(
    prompt: str,
    image_parts: list | None = None,
    image_size: str = "1K",
) -> bytes | None:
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
                image_config=types.ImageConfig(
                    aspect_ratio="4:1",
                    image_size=image_size,
                ),
            ),
        )
        return _extract_png(response)


async def generate_sprites(
    description: str,
    count: int,
    image_size: str = "1K",
) -> list[str]:
    prompt = sprite_generation_prompt(description)
    tasks = [_generate_one(prompt, image_size=image_size) for _ in range(count)]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    image_ids = []
    for result in results:
        if isinstance(result, bytes):
            image_ids.append(save_image(result))
    return image_ids


async def generate_animation_strip(
    base_sprite_id: str,
    previous_frame_ids: list[str],
    action: str,
    strip_number: int,
    variant_count: int,
    image_size: str = "1K",
) -> list[str]:
    prompt = animation_strip_prompt(action, strip_number)

    image_parts = []
    # Base sprite sheet as primary context
    base_data = get_image_bytes(base_sprite_id)
    if base_data:
        image_parts.append(
            types.Part.from_bytes(data=base_data, mime_type="image/png")
        )
    # Previous confirmed frames as continuation context
    for img_id in previous_frame_ids:
        data = get_image_bytes(img_id)
        if data:
            image_parts.append(
                types.Part.from_bytes(data=data, mime_type="image/png")
            )

    tasks = [
        _generate_one(prompt, image_parts, image_size=image_size)
        for _ in range(variant_count)
    ]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    image_ids = []
    for result in results:
        if isinstance(result, bytes):
            image_ids.append(save_image(result))
    return image_ids
