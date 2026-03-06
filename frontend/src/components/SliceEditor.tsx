import { useCallback, useEffect, useRef, useState } from 'react';
import { imageUrl } from '../api/client';

interface Props {
  spriteId: string;
  sliceCount: number;
  onConfirm: (positions: number[]) => void;
  onCancel: () => void;
  confirming?: boolean;
}

export function SliceEditor({ spriteId, sliceCount, onConfirm, onCancel, confirming }: Props) {
  const dividerCount = sliceCount - 1;
  const [dividers, setDividers] = useState<number[]>(() =>
    Array.from({ length: dividerCount }, (_, i) => (i + 1) / sliceCount)
  );
  const [dragging, setDragging] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  // Reset dividers when sliceCount changes
  useEffect(() => {
    setDividers(Array.from({ length: dividerCount }, (_, i) => (i + 1) / sliceCount));
  }, [dividerCount, sliceCount]);

  const getPositionFromEvent = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return 0;
    const rect = container.getBoundingClientRect();
    return Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width));
  }, []);

  const handlePointerDown = useCallback((index: number, e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(index);
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (dragging === null) return;
    const pos = getPositionFromEvent(e.clientX);
    setDividers((prev) => {
      const next = [...prev];
      // Constrain: must stay between neighbors
      const min = dragging > 0 ? next[dragging - 1] + 0.02 : 0.02;
      const max = dragging < next.length - 1 ? next[dragging + 1] - 0.02 : 0.98;
      next[dragging] = Math.max(min, Math.min(max, pos));
      return next;
    });
  }, [dragging, getPositionFromEvent]);

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  // Build slice regions for preview
  const edges = [0, ...dividers, 1];
  const slices: { left: string; width: string }[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const l = edges[i] * 100;
    const w = (edges[i + 1] - edges[i]) * 100;
    slices.push({ left: `${l}%`, width: `${w}%` });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-400">Drag lines to adjust frame boundaries</p>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            disabled={confirming}
            className="px-2 py-1 text-xs text-slate-500 hover:text-slate-300"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(dividers)}
            disabled={confirming}
            className="px-3 py-1 bg-green-600 hover:bg-green-500 disabled:bg-slate-700 text-white text-xs font-medium rounded transition-colors"
          >
            {confirming ? 'Slicing...' : 'Confirm Slices'}
          </button>
        </div>
      </div>

      {/* Main image with draggable dividers */}
      <div
        ref={containerRef}
        className="relative select-none touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div className="checkerboard rounded-lg overflow-hidden border-2 border-slate-600">
          <img
            ref={imgRef}
            src={imageUrl(spriteId)}
            alt="Strip to slice"
            className="w-full block"
            style={{ imageRendering: 'pixelated' }}
            onLoad={() => setImgLoaded(true)}
            draggable={false}
          />
        </div>

        {/* Divider lines */}
        {imgLoaded &&
          dividers.map((pos, i) => (
            <div
              key={i}
              className="absolute top-0 bottom-0 cursor-col-resize group"
              style={{
                left: `${pos * 100}%`,
                width: 16,
                marginLeft: -8,
                zIndex: 10,
              }}
              onPointerDown={(e) => handlePointerDown(i, e)}
            >
              {/* Visible line */}
              <div
                className={`absolute top-0 bottom-0 left-1/2 -translate-x-1/2 transition-colors ${
                  dragging === i
                    ? 'bg-indigo-400 w-[3px]'
                    : 'bg-red-500/70 group-hover:bg-red-400 w-[2px]'
                }`}
              />
              {/* Handle */}
              <div
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-6 rounded-sm border transition-colors ${
                  dragging === i
                    ? 'bg-indigo-500 border-indigo-300'
                    : 'bg-red-500/80 border-red-400/60 group-hover:bg-red-400'
                }`}
              />
            </div>
          ))}

        {/* Slice region tinting */}
        {imgLoaded &&
          slices.map((s, i) => (
            <div
              key={`region-${i}`}
              className="absolute top-0 bottom-0 pointer-events-none border-x border-slate-500/20"
              style={{ left: s.left, width: s.width }}
            >
              <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] text-slate-400 bg-slate-900/70 px-1 rounded">
                {i + 1}
              </span>
            </div>
          ))}
      </div>

      {/* Slice previews */}
      <div className="flex gap-2">
        {slices.map((s, i) => (
          <div
            key={`preview-${i}`}
            className="flex-1 checkerboard rounded border border-slate-600 overflow-hidden"
          >
            <div className="relative w-full" style={{ paddingBottom: '100%' }}>
              <img
                src={imageUrl(spriteId)}
                alt={`Slice ${i + 1}`}
                className="absolute inset-0 h-full object-cover"
                style={{
                  imageRendering: 'pixelated',
                  objectPosition: `${-edges[i] / (edges[i + 1] - edges[i]) * 100}% 0`,
                  width: `${100 / (edges[i + 1] - edges[i])}%`,
                }}
                draggable={false}
              />
            </div>
            <p className="text-center text-[9px] text-slate-500 py-0.5">Frame {i + 1}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
