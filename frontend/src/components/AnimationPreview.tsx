import type { AnimationFrame } from '../types';
import { useAnimationPlayer } from '../hooks/useAnimationPlayer';
import { FrameStrip } from './FrameStrip';
import { exportSpritesheet, exportGif } from '../api/client';

interface Props {
  frames: AnimationFrame[];
  disabled?: boolean;
}

export function AnimationPreview({ frames, disabled }: Props) {
  const {
    canvasRef,
    currentFrame,
    setCurrentFrame,
    playing,
    setPlaying,
    fps,
    setFps,
    loop,
    setLoop,
    stepForward,
    stepBack,
  } = useAnimationPlayer(frames);

  const hasFrames = frames.length > 0;

  function handleExportSpritesheet() {
    exportSpritesheet(frames.map((f) => f.sprite.id));
  }

  function handleExportGif() {
    exportGif(frames.map((f) => f.sprite.id), fps);
  }

  return (
    <div className={`space-y-3 ${disabled ? 'opacity-40 pointer-events-none' : ''}`}>
      <h3 className="text-sm font-semibold text-white">Preview</h3>

      {/* Canvas */}
      <div className="flex justify-center">
        <div className="checkerboard rounded-lg overflow-hidden border-2 border-slate-600">
          <canvas
            ref={canvasRef}
            width={256}
            height={256}
            className="block"
            style={{
              maxWidth: '100%',
              imageRendering: 'pixelated',
            }}
          />
        </div>
      </div>

      {!hasFrames && (
        <p className="text-xs text-slate-500 text-center italic">
          Generate and slice animation strips to preview
        </p>
      )}

      {hasFrames && (
        <>
          {/* Controls */}
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={stepBack}
              className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs"
            >
              Prev
            </button>
            <button
              onClick={() => setPlaying(!playing)}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded text-xs"
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              onClick={stepForward}
              className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs"
            >
              Next
            </button>
          </div>

          {/* FPS + Loop */}
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-1.5">
              <label className="text-xs text-slate-400">FPS: {fps}</label>
              <input
                type="range"
                min={2}
                max={24}
                value={fps}
                onChange={(e) => setFps(Number(e.target.value))}
                className="w-20 accent-indigo-500"
              />
            </div>
            <label className="flex items-center gap-1 text-xs text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={loop}
                onChange={(e) => setLoop(e.target.checked)}
                className="accent-indigo-500"
              />
              Loop
            </label>
          </div>

          {/* Frame strip */}
          <FrameStrip
            frames={frames}
            currentFrame={currentFrame}
            onFrameClick={(i) => setCurrentFrame(i)}
          />

          {/* Export */}
          <div className="flex gap-2">
            <button
              onClick={handleExportSpritesheet}
              className="flex-1 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium rounded-lg transition-colors"
            >
              Save Spritesheet
            </button>
            <button
              onClick={handleExportGif}
              className="flex-1 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-medium rounded-lg transition-colors"
            >
              Save GIF
            </button>
          </div>
        </>
      )}
    </div>
  );
}
