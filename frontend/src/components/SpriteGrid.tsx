import type { SpriteInfo } from '../types';
import { imageUrl, downloadImage, exportSpritesheet } from '../api/client';

interface Props {
  sprites: SpriteInfo[];
  onSelect: (sprite: SpriteInfo) => void;
  loading: boolean;
  loadingCount: number;
  selectedId?: string;
}

export function SpriteGrid({ sprites, onSelect, loading, loadingCount, selectedId }: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: loadingCount }).map((_, i) => (
          <div
            key={i}
            className="w-full bg-slate-800 rounded-lg animate-pulse border-2 border-slate-700"
            style={{ aspectRatio: '4/1' }}
          />
        ))}
      </div>
    );
  }

  if (sprites.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-slate-500">Click a sheet to select</p>
        <button
          onClick={() => exportSpritesheet(sprites.map((s) => s.id))}
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
        >
          Save all
        </button>
      </div>
      <div className="space-y-3">
        {sprites.map((sprite) => (
          <div key={sprite.id} className="group relative">
            <button
              onClick={() => onSelect(sprite)}
              className={`w-full checkerboard rounded-lg overflow-hidden border-2 transition-colors ${
                sprite.id === selectedId
                  ? 'border-green-500'
                  : 'border-slate-600 hover:border-indigo-500'
              }`}
            >
              <img
                src={imageUrl(sprite.id)}
                alt="Sprite sheet"
                className="w-full block"
                style={{ imageRendering: 'pixelated' }}
              />
            </button>
            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  downloadImage(sprite.id, `sheet-${sprite.id}.png`);
                }}
                className="px-2 py-0.5 bg-slate-800/90 text-white text-[10px] font-medium rounded shadow"
              >
                Save
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
