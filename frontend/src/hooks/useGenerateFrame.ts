import { useState } from 'react';
import type { SpriteInfo, ImageSize } from '../types';
import { generateStrip as apiGenerateStrip } from '../api/client';

export function useGenerateStrip() {
  const [variants, setVariants] = useState<SpriteInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate(params: {
    base_sprite_id: string;
    previous_frame_ids: string[];
    action: string;
    strip_number: number;
    variant_count: number;
    image_size: ImageSize;
  }) {
    setLoading(true);
    setError(null);
    setVariants([]);
    try {
      const res = await apiGenerateStrip(params);
      setVariants(res.variants);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  function clearVariants() {
    setVariants([]);
  }

  return { variants, loading, error, generate, clearVariants };
}
