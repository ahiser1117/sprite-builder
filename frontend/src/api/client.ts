import type {
  SpriteGenerateResponse,
  AnimationStripResponse,
  SliceResponse,
  ImageSize,
} from '../types';

const BASE = '/api';

export async function generateSprites(
  description: string,
  count: number,
  imageSize: ImageSize,
): Promise<SpriteGenerateResponse> {
  const res = await fetch(`${BASE}/sprites/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description, count, image_size: imageSize }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Generation failed' }));
    throw new Error(err.detail || 'Generation failed');
  }
  return res.json();
}

export async function generateStrip(params: {
  base_sprite_id: string;
  previous_frame_ids: string[];
  action: string;
  strip_number: number;
  variant_count: number;
  image_size: ImageSize;
}): Promise<AnimationStripResponse> {
  const res = await fetch(`${BASE}/animations/generate-strip`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Strip generation failed' }));
    throw new Error(err.detail || 'Strip generation failed');
  }
  return res.json();
}

export async function sliceImage(
  imageId: string,
  positions: number[],
): Promise<SliceResponse> {
  const res = await fetch(`${BASE}/images/slice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_id: imageId, positions }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Slice failed' }));
    throw new Error(err.detail || 'Slice failed');
  }
  return res.json();
}

export function imageUrl(id: string): string {
  return `${BASE}/images/${id}`;
}

export async function downloadImage(id: string, filename: string) {
  const res = await fetch(imageUrl(id));
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportSpritesheet(imageIds: string[]) {
  const res = await fetch(`${BASE}/export/spritesheet`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_ids: imageIds }),
  });
  if (!res.ok) throw new Error('Export failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'spritesheet.png';
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportGif(imageIds: string[], fps: number) {
  const res = await fetch(`${BASE}/export/gif`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_ids: imageIds, fps }),
  });
  if (!res.ok) throw new Error('Export failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'animation.gif';
  a.click();
  URL.revokeObjectURL(url);
}
