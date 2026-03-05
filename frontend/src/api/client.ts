import type { SpriteGenerateResponse, AnimationFrameResponse } from '../types';

const BASE = '/api';

export async function generateSprites(
  description: string,
  count: number
): Promise<SpriteGenerateResponse> {
  const res = await fetch(`${BASE}/sprites/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description, count }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Generation failed' }));
    throw new Error(err.detail || 'Generation failed');
  }
  return res.json();
}

export async function generateFrame(params: {
  base_sprite_id: string;
  previous_frame_ids: string[];
  action: string;
  frame_number: number;
  total_frames: number;
  variant_count: number;
}): Promise<AnimationFrameResponse> {
  const res = await fetch(`${BASE}/animations/generate-frame`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Frame generation failed' }));
    throw new Error(err.detail || 'Frame generation failed');
  }
  return res.json();
}

export function imageUrl(id: string): string {
  return `${BASE}/images/${id}`;
}
