import { useState } from 'react';
import type { SpriteInfo, AnimationFrame, AppPhase } from './types';
import { useGenerateSprites } from './hooks/useGenerateSprites';
import { PromptInput } from './components/PromptInput';
import { SpriteGrid } from './components/SpriteGrid';
import { AnimationWorkbench } from './components/AnimationWorkbench';
import { AnimationPreview } from './components/AnimationPreview';

function App() {
  const [phase, setPhase] = useState<AppPhase>('generate');
  const [selectedSprite, setSelectedSprite] = useState<SpriteInfo | null>(null);
  const [animationFrames, setAnimationFrames] = useState<AnimationFrame[]>([]);
  const { sprites, loading, error, generate } = useGenerateSprites();

  function handleSelectSprite(sprite: SpriteInfo) {
    setSelectedSprite(sprite);
    setAnimationFrames([]);
    setPhase('animate');
  }

  function handleAnimationComplete(frames: AnimationFrame[]) {
    setAnimationFrames(frames);
    setPhase('preview');
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="border-b border-slate-800 px-6 py-4">
        <h1 className="text-xl font-bold text-white tracking-tight">
          Sprite Builder
        </h1>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {phase === 'generate' && (
          <div className="space-y-8">
            <PromptInput onGenerate={generate} loading={loading} />
            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}
            <SpriteGrid
              sprites={sprites}
              onSelect={handleSelectSprite}
              loading={loading}
            />
          </div>
        )}

        {phase === 'animate' && selectedSprite && (
          <AnimationWorkbench
            baseSprite={selectedSprite}
            onComplete={handleAnimationComplete}
            onBack={() => setPhase('generate')}
          />
        )}

        {phase === 'preview' && animationFrames.length > 0 && (
          <AnimationPreview
            frames={animationFrames}
            onBack={() => setPhase('animate')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
