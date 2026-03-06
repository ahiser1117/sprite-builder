import { useState } from 'react';
import type { SpriteInfo, AnimationFrame, ImageSize } from './types';
import { useGenerateSprites } from './hooks/useGenerateSprites';
import { PromptInput } from './components/PromptInput';
import { SpriteGrid } from './components/SpriteGrid';
import { AnimationWorkbench } from './components/AnimationWorkbench';
import { AnimationPreview } from './components/AnimationPreview';

function App() {
  const [selectedSprite, setSelectedSprite] = useState<SpriteInfo | null>(null);
  const [animationFrames, setAnimationFrames] = useState<AnimationFrame[]>([]);
  const [imageSize, setImageSize] = useState<ImageSize>('1K');
  const { sprites, loading, error, generate } = useGenerateSprites();

  function handleSelectSprite(sprite: SpriteInfo) {
    setSelectedSprite(sprite);
    setAnimationFrames([]);
  }

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      <header className="border-b border-slate-800 px-4 py-2 shrink-0">
        <h1 className="text-sm font-bold text-white tracking-tight">Sprite Builder</h1>
      </header>

      <div className="flex-1 grid grid-cols-[1fr_1fr_1fr] min-h-0">
        {/* Panel 1: Generate */}
        <div className="border-r border-slate-800 flex flex-col min-h-0">
          <div className="px-3 py-2 border-b border-slate-800/50">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              1. Generate
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            <PromptInput
              onGenerate={generate}
              loading={loading}
              imageSize={imageSize}
              onImageSizeChange={setImageSize}
            />
            {error && <p className="text-xs text-red-400">{error}</p>}
            <SpriteGrid
              sprites={sprites}
              onSelect={handleSelectSprite}
              loading={loading}
              loadingCount={4}
              selectedId={selectedSprite?.id}
            />
          </div>
        </div>

        {/* Panel 2: Animate */}
        <div className="border-r border-slate-800 flex flex-col min-h-0">
          <div className="px-3 py-2 border-b border-slate-800/50">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              2. Animate
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            {selectedSprite ? (
              <AnimationWorkbench
                baseSprite={selectedSprite}
                frames={animationFrames}
                onFramesChange={setAnimationFrames}
                imageSize={imageSize}
              />
            ) : (
              <p className="text-xs text-slate-500 italic mt-4 text-center">
                Select a sprite sheet to begin animating
              </p>
            )}
          </div>
        </div>

        {/* Panel 3: Preview */}
        <div className="flex flex-col min-h-0">
          <div className="px-3 py-2 border-b border-slate-800/50">
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              3. Preview
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            <AnimationPreview
              frames={animationFrames}
              disabled={animationFrames.length === 0}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
