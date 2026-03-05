import uuid
from pathlib import Path

from app.config import settings

_image_dir = Path(settings.image_dir)
_image_dir.mkdir(exist_ok=True)

# In-memory index: id -> filename
_index: dict[str, Path] = {}


def save_image(data: bytes) -> str:
    image_id = uuid.uuid4().hex[:12]
    filename = f"{image_id}.png"
    path = _image_dir / filename
    path.write_bytes(data)
    _index[image_id] = path
    return image_id


def get_image_path(image_id: str) -> Path | None:
    if image_id in _index:
        return _index[image_id]
    # Fallback: check filesystem
    path = _image_dir / f"{image_id}.png"
    if path.exists():
        _index[image_id] = path
        return path
    return None


def get_image_bytes(image_id: str) -> bytes | None:
    path = get_image_path(image_id)
    if path is None:
        return None
    return path.read_bytes()
