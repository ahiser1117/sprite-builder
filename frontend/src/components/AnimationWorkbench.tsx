import { useState } from 'react';
import type { SpriteInfo, AnimationFrame } from '../types';
import { imageUrl } from '../api/client';
import { useGenerateFrame } from '../hooks/useGenerateFrame';
import { FrameStrip } from './FrameStrip';
import { FrameVariantPicker } from './FrameVariantPicker';

interface Props {
  baseSprite: SpriteInfo;
  onComplete: (frames: AnimationFrame[]) => void;
  onBack: () => void;
}

export function AnimationWorkbench({ baseSprite, onComplete, onBack }: Props) {
  const [action, setAction] = useState('');
  const [totalFrames, setTotalFrames] = useState(6);
  const [variantCount, setVariantCount] = useState<number>(2);
  const [frames, setFrames] = useState<AnimationFrame[]>([]);
  const { variants, loading, error, generate, clearVariants } = useGenerateFrame();

  const nextFrameNumber = frames.length + 1;
  const allFramesDone = frames.length >= totalFrames;

  function handleGenerateNext() {
    if (!action.trim()) return;
    generate({
      base_sprite_id: baseSprite.id,
      previous_frame_ids: frames.map((f) => f.sprite.id),
      action: action.trim(),
      frame_number: nextFrameNumber,
      total_frames: totalFrames,
      variant_count: variantCount,
    });
  }

  function handlePickVariant(sprite: SpriteInfo) {
    const newFrame: AnimationFrame = {
      sprite,
      frameNumber: nextFrameNumber,
    };
    const newFrames = [...frames, newFrame];
    setFrames(newFrames);
    clearVariants();

    if (newFrames.length >= totalFrames) {
      // All frames done
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="checkerboard rounded-lg overflow-hidden border-2 border-indigo-500 shrink-0">
          <img
            src={imageUrl(baseSprite.id)}
            alt="Base sprite"
            className="w-24 h-24 object-contain"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-white">Animation Workbench</h2>
          <p className="text-sm text-slate-400 mt-1">
            Frame {nextFrameNumber > totalFrames ? totalFrames : nextFrameNumber} of {totalFrames}
          </p>
          <button
            onClick={onBack}
            className="text-sm text-slate-500 hover:text-slate-300 mt-1"
          >
            &larr; Back to sprite selection
          </button>
        </div>
      </div>

      {/* Settings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1">
          <label className="block text-sm font-medium text-slate-300 mb-1">
            Animation action
          </label>
          <input
            type="text"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            placeholder="e.g., walking, attacking, jumping"
            className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={frames.length > 0}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            Total frames: {totalFrames}
          </label>
          <input
            type="range"
            min={2}
            max={12}
            value={totalFrames}
            onChange={(e) => setTotalFrames(Number(e.target.value))}
            className="w-full accent-indigo-500"
            disabled={frames.length > 0}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            Variants per frame
          </label>
          <div className="flex gap-2">
            {[2, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setVariantCount(n)}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  variantCount === n
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Frame strip */}
      <div>
        <h3 className="text-sm font-medium text-slate-300 mb-2">Frames</h3>
        <FrameStrip frames={frames} />
      </div>

      {/* Variant picker */}
      <FrameVariantPicker
        variants={variants}
        onPick={handlePickVariant}
        loading={loading}
      />

      {/* Actions */}
      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <div className="flex gap-3">
        {!allFramesDone && (
          <button
            onClick={handleGenerateNext}
            disabled={!action.trim() || loading}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors"
          >
            {loading
              ? 'Generating...'
              : `Generate Frame ${nextFrameNumber}`}
          </button>
        )}
        {allFramesDone && (
          <button
            onClick={() => onComplete(frames)}
            className="px-5 py-2.5 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg transition-colors"
          >
            Preview Animation
          </button>
        )}
      </div>
    </div>
  );
}
