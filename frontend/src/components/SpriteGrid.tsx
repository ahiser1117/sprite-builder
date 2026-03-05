import type { SpriteInfo } from '../types';
import { SpriteCard } from './SpriteCard';

interface Props {
  sprites: SpriteInfo[];
  onSelect: (sprite: SpriteInfo) => void;
  loading: boolean;
}

export function SpriteGrid({ sprites, onSelect, loading }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square bg-slate-800 rounded-lg animate-pulse border-2 border-slate-700"
          />
        ))}
      </div>
    );
  }

  if (sprites.length === 0) return null;

  return (
    <div>
      <p className="text-sm text-slate-400 mb-3">
        Click a sprite to select it for animation
      </p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {sprites.map((sprite) => (
          <SpriteCard key={sprite.id} sprite={sprite} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
}
