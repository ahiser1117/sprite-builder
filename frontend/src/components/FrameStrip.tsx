import type { AnimationFrame } from '../types';
import { imageUrl } from '../api/client';

interface Props {
  frames: AnimationFrame[];
  currentFrame?: number;
  onFrameClick?: (index: number) => void;
}

export function FrameStrip({ frames, currentFrame, onFrameClick }: Props) {
  if (frames.length === 0) {
    return (
      <p className="text-sm text-slate-500 italic">No frames yet. Generate your first frame below.</p>
    );
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      {frames.map((frame, i) => (
        <button
          key={frame.sprite.id}
          onClick={() => onFrameClick?.(i)}
          className={`shrink-0 relative ${
            currentFrame === i ? 'ring-2 ring-indigo-500' : ''
          }`}
        >
          <div className="checkerboard rounded overflow-hidden border border-slate-600">
            <img
              src={imageUrl(frame.sprite.id)}
              alt={`Frame ${frame.frameNumber}`}
              className="w-16 h-16 object-contain"
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
          <span className="absolute bottom-0 right-0 bg-slate-900/80 text-[10px] text-slate-300 px-1 rounded-tl">
            {frame.frameNumber}
          </span>
        </button>
      ))}
    </div>
  );
}
