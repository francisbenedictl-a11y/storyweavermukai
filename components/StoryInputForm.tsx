import React, { useState } from 'react';
import MagicWandIcon from './icons/MagicWandIcon';
import BookOpenIcon from './icons/BookOpenIcon';

interface StoryInputFormProps {
  onGenerate: (title: string, prompt: string) => void;
  isLoading: boolean;
}

const StoryInputForm: React.FC<StoryInputFormProps> = ({ onGenerate, isLoading }) => {
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && prompt.trim() && !isLoading) {
      onGenerate(title, prompt);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-300">
        <div className="text-center mb-6">
          <BookOpenIcon className="w-16 h-16 mx-auto text-sky-500" />
          <h1 className="text-4xl font-bold text-slate-800 mt-2">Gemini Storybook Weaver</h1>
          <p className="text-slate-500 mt-2">What magical story shall we create today?</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter your story title..."
            className="w-full p-4 border-2 border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition text-slate-700"
            disabled={isLoading}
            aria-label="Story title"
          />
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="For example: A story about a friendly robot who discovers a garden on the moon..."
            className="w-full h-32 p-4 border-2 border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition resize-none text-slate-700"
            disabled={isLoading}
            aria-label="Story prompt"
          />
          <button
            type="submit"
            disabled={isLoading || !prompt.trim() || !title.trim()}
            className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-all duration-300 disabled:bg-slate-300 disabled:cursor-not-allowed group"
          >
            <MagicWandIcon className="w-5 h-5 mr-2 group-hover:animate-ping" />
            {isLoading ? 'Creating...' : 'Weave My Story'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StoryInputForm;