import { useState } from 'react';

const COUNT_OPTIONS = [2, 4, 6, 8] as const;

interface Props {
  onGenerate: (description: string, count: number) => void;
  loading: boolean;
}

export function PromptInput({ onGenerate, loading }: Props) {
  const [description, setDescription] = useState('');
  const [count, setCount] = useState<number>(4);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (description.trim() && !loading) {
      onGenerate(description.trim(), count);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Describe your character
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g., A wizard cat with a purple hat and glowing staff..."
          className="w-full h-24 px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          maxLength={500}
          disabled={loading}
        />
      </div>
      <div className="flex items-center gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            Results
          </label>
          <div className="flex gap-2">
            {COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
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
          className="ml-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors"
        >
          {loading ? 'Generating...' : 'Generate Sprites'}
        </button>
      </div>
    </form>
  );
}
