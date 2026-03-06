import { useState } from 'react';
import type { SpriteInfo, AnimationFrame, ImageSize } from '../types';
import { imageUrl, sliceImage } from '../api/client';
import { useGenerateStrip } from '../hooks/useGenerateFrame';
import { FrameStrip } from './FrameStrip';
import { SliceEditor } from './SliceEditor';

type WorkbenchPhase = 'setup' | 'picking' | 'slicing';

interface Props {
  baseSprite: SpriteInfo;
  frames: AnimationFrame[];
  onFramesChange: (frames: AnimationFrame[]) => void;
  imageSize: ImageSize;
  disabled?: boolean;
}

export function AnimationWorkbench({ baseSprite, frames, onFramesChange, imageSize, disabled }: Props) {
  const [action, setAction] = useState('');
  const [variantCount, setVariantCount] = useState<number>(2);
  const [phase, setPhase] = useState<WorkbenchPhase>('setup');
  const [chosenStrip, setChosenStrip] = useState<SpriteInfo | null>(null);
  const [slicing, setSlicing] = useState(false);
  const { variants, loading, error, generate, clearVariants } = useGenerateStrip();

  const stripNumber = Math.floor(frames.length / 4) + 1;

  function handleGenerate() {
    if (!action.trim()) return;
    generate({
      base_sprite_id: baseSprite.id,
      previous_frame_ids: frames.map((f) => f.sprite.id),
      action: action.trim(),
      strip_number: stripNumber,
      variant_count: variantCount,
      image_size: imageSize,
    });
    setPhase('picking');
  }

  function handlePickVariant(strip: SpriteInfo) {
    setChosenStrip(strip);
    clearVariants();
    setPhase('slicing');
  }

  async function handleConfirmSlice(positions: number[]) {
    if (!chosenStrip) return;
    setSlicing(true);
    try {
      const res = await sliceImage(chosenStrip.id, positions);
      const newFrames: AnimationFrame[] = res.frames.map((sprite, i) => ({
        sprite,
        frameNumber: frames.length + i + 1,
      }));
      onFramesChange([...frames, ...newFrames]);
      setChosenStrip(null);
      setPhase('setup');
    } catch {
      // stay in slicing phase so user can retry
    } finally {
      setSlicing(false);
    }
  }

  function handleCancelSlice() {
    setChosenStrip(null);
    setPhase('setup');
  }

  function handleReset() {
    onFramesChange([]);
    clearVariants();
    setChosenStrip(null);
    setPhase('setup');
    setAction('');
  }

  return (
    <div className={`space-y-3 ${disabled ? 'opacity-40 pointer-events-none' : ''}`}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="checkerboard rounded overflow-hidden border-2 border-indigo-500 shrink-0">
          <img
            src={imageUrl(baseSprite.id)}
            alt="Base sprite sheet"
            className="h-10 block"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white">Animation</h3>
          <p className="text-xs text-slate-500">
            {frames.length} frames ({stripNumber - (frames.length % 4 === 0 && frames.length > 0 ? 0 : 0)} strips)
          </p>
        </div>
        {frames.length > 0 && (
          <button onClick={handleReset} className="text-xs text-slate-500 hover:text-red-400">
            Reset
          </button>
        )}
      </div>

      {/* Setup: action + settings */}
      {phase === 'setup' && (
        <>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Action</label>
            <input
              type="text"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="walking, attacking, jumping..."
              className="w-full px-3 py-1.5 bg-slate-800 border border-slate-600 rounded text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={frames.length > 0}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Strip variants</label>
            <div className="flex gap-1.5">
              {[2, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setVariantCount(n)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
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

          <button
            onClick={handleGenerate}
            disabled={!action.trim() || loading}
            className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {loading ? 'Generating...' : `Generate Strip ${stripNumber} (4 frames)`}
          </button>
        </>
      )}

      {/* Picking: show variant strips */}
      {phase === 'picking' && (
        <div className="space-y-3">
          {loading ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Generating strip variants...</p>
              {Array.from({ length: variantCount }).map((_, i) => (
                <div
                  key={i}
                  className="w-full bg-slate-800 rounded-lg animate-pulse border-2 border-slate-700"
                  style={{ aspectRatio: '4/1' }}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Pick the best strip:</p>
              {variants.map((v) => (
                <button
                  key={v.id}
                  onClick={() => handlePickVariant(v)}
                  className="w-full checkerboard rounded-lg overflow-hidden border-2 border-slate-600 hover:border-green-500 transition-colors"
                >
                  <img
                    src={imageUrl(v.id)}
                    alt="Strip variant"
                    className="w-full block"
                    style={{ imageRendering: 'pixelated' }}
                  />
                </button>
              ))}
              <button
                onClick={() => { clearVariants(); setPhase('setup'); }}
                className="text-xs text-slate-500 hover:text-slate-300"
              >
                Back
              </button>
            </div>
          )}
        </div>
      )}

      {/* Slicing: slice editor */}
      {phase === 'slicing' && chosenStrip && (
        <SliceEditor
          spriteId={chosenStrip.id}
          sliceCount={4}
          onConfirm={handleConfirmSlice}
          onCancel={handleCancelSlice}
          confirming={slicing}
        />
      )}

      {/* Error */}
      {error && <p className="text-xs text-red-400">{error}</p>}

      {/* Confirmed frames */}
      {frames.length > 0 && (
        <div>
          <h4 className="text-xs font-medium text-slate-400 mb-1">Confirmed Frames</h4>
          <FrameStrip frames={frames} />
        </div>
      )}
    </div>
  );
}
