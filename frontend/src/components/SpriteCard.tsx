import type { SpriteInfo } from '../types';
import { imageUrl } from '../api/client';

interface Props {
  sprite: SpriteInfo;
  onSelect: (sprite: SpriteInfo) => void;
}

export function SpriteCard({ sprite, onSelect }: Props) {
  return (
    <div className="group relative">
      <div className="checkerboard rounded-lg overflow-hidden border-2 border-slate-600 hover:border-indigo-500 transition-colors">
        <img
          src={imageUrl(sprite.id)}
          alt="Generated sprite"
          className="w-full aspect-square object-contain"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>
      <button
        onClick={() => onSelect(sprite)}
        className="absolute inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <span className="mb-3 px-4 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-full shadow-lg">
          Select
        </span>
      </button>
    </div>
  );
}
