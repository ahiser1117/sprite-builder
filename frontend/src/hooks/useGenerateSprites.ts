import { useState } from 'react';
import type { SpriteInfo } from '../types';
import { generateSprites as apiGenerateSprites } from '../api/client';

export function useGenerateSprites() {
  const [sprites, setSprites] = useState<SpriteInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate(description: string, count: number) {
    setLoading(true);
    setError(null);
    try {
      const res = await apiGenerateSprites(description, count);
      setSprites(res.sprites);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return { sprites, loading, error, generate };
}
