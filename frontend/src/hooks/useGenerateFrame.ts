import { useState } from 'react';
import type { SpriteInfo } from '../types';
import { generateFrame as apiGenerateFrame } from '../api/client';

export function useGenerateFrame() {
  const [variants, setVariants] = useState<SpriteInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate(params: {
    base_sprite_id: string;
    previous_frame_ids: string[];
    action: string;
    frame_number: number;
    total_frames: number;
    variant_count: number;
  }) {
    setLoading(true);
    setError(null);
    setVariants([]);
    try {
      const res = await apiGenerateFrame(params);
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
