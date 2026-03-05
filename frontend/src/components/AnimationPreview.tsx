import type { AnimationFrame } from '../types';
import { useAnimationPlayer } from '../hooks/useAnimationPlayer';
import { FrameStrip } from './FrameStrip';

interface Props {
  frames: AnimationFrame[];
  onBack: () => void;
}

export function AnimationPreview({ frames, onBack }: Props) {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Animation Preview</h2>
        <button
          onClick={onBack}
          className="text-sm text-slate-500 hover:text-slate-300"
        >
          &larr; Back to workbench
        </button>
      </div>

      {/* Canvas */}
      <div className="flex justify-center">
        <div className="checkerboard rounded-lg overflow-hidden border-2 border-slate-600">
          <canvas
            ref={canvasRef}
            width={256}
            height={256}
            className="block"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={stepBack}
          className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm"
        >
          &laquo; Prev
        </button>
        <button
          onClick={() => setPlaying(!playing)}
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={stepForward}
          className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm"
        >
          Next &raquo;
        </button>
      </div>

      {/* FPS + Loop */}
      <div className="flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-400">FPS: {fps}</label>
          <input
            type="range"
            min={2}
            max={24}
            value={fps}
            onChange={(e) => setFps(Number(e.target.value))}
            className="w-32 accent-indigo-500"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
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
      <div>
        <h3 className="text-sm font-medium text-slate-300 mb-2">Frames</h3>
        <FrameStrip
          frames={frames}
          currentFrame={currentFrame}
          onFrameClick={(i) => setCurrentFrame(i)}
        />
      </div>
    </div>
  );
}
