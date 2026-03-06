import { useState } from 'react';
import type { ImageSize } from '../types';

const COUNT_OPTIONS = [2, 4, 6, 8] as const;

const IMAGE_SIZES: { value: ImageSize; label: string }[] = [
  { value: '512px', label: '512px' },
  { value: '1K', label: '1K' },
  { value: '2K', label: '2K' },
  { value: '4K', label: '4K' },
];

interface Props {
  onGenerate: (description: string, count: number, imageSize: ImageSize) => void;
  loading: boolean;
  imageSize: ImageSize;
  onImageSizeChange: (size: ImageSize) => void;
}

export function PromptInput({ onGenerate, loading, imageSize, onImageSizeChange }: Props) {
  const [description, setDescription] = useState('');
  const [count, setCount] = useState<number>(4);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (description.trim() && !loading) {
      onGenerate(description.trim(), count, imageSize);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">
          Describe your character
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="A wizard cat with a purple hat and glowing staff..."
          className="w-full h-20 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          maxLength={500}
          disabled={loading}
        />
      </div>

      <div className="flex items-end gap-3 flex-wrap">
        {/* Resolution */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Resolution</label>
          <div className="flex gap-1.5">
            {IMAGE_SIZES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => onImageSizeChange(s.value)}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  imageSize === s.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Variants */}
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Sheets</label>
          <div className="flex gap-1.5">
            {COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  count === n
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
          type="submit"
          disabled={!description.trim() || loading}
          className="ml-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      <p className="text-[10px] text-slate-600">
        Generates 4:1 sprite sheets (front, 3/4, side, back views)
      </p>
    </form>
  );
}
