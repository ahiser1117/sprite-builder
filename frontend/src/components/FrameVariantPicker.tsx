import type { SpriteInfo } from '../types';
import { imageUrl } from '../api/client';

interface Props {
  variants: SpriteInfo[];
  onPick: (sprite: SpriteInfo) => void;
  loading: boolean;
}

export function FrameVariantPicker({ variants, onPick, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-400">Generating variants...</p>
        <div className="flex gap-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="w-32 h-32 bg-slate-800 rounded-lg animate-pulse border-2 border-slate-700"
            />
          ))}
        </div>
      </div>
    );
  }

  if (variants.length === 0) return null;

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-400">Pick the best variant for this frame:</p>
      <div className="flex gap-3 flex-wrap">
        {variants.map((v) => (
          <button
            key={v.id}
            onClick={() => onPick(v)}
            className="group relative"
          >
            <div className="checkerboard rounded-lg overflow-hidden border-2 border-slate-600 hover:border-green-500 transition-colors">
              <img
                src={imageUrl(v.id)}
                alt="Frame variant"
                className="w-32 h-32 object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <span className="absolute inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="mb-2 px-3 py-1 bg-green-600 text-white text-xs font-medium rounded-full shadow-lg">
                Use this
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
