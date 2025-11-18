
import React, { useState, useEffect } from 'react';
import type { Feature, Result, ImageFile } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { ResultCard } from './ResultCard';
import { PowerIcon } from './icons/EditorIcons';

interface MainContentProps {
  activeFeature: Feature;
  isLoading: boolean;
  results: Result[];
  error: string | null;
  selectedImage: ImageFile | null;
  runAnalysis: (prompt?: string) => void;
}

export const MainContent: React.FC<MainContentProps> = ({
  activeFeature,
  isLoading,
  results,
  error,
  selectedImage,
  runAnalysis,
}) => {
  const [prompt, setPrompt] = useState('');

  // Clear prompt when feature changes
  useEffect(() => {
    setPrompt('');
  }, [activeFeature.id]);

  const handleRunClick = () => {
    if (activeFeature.requiresPrompt && !prompt.trim()) return;
    runAnalysis(prompt);
  };
  
  const showPromptInput = activeFeature.requiresPrompt;
  const isRunDisabled = isLoading || (activeFeature.requiresImage && !selectedImage) || (showPromptInput && !prompt.trim());

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-gray-900">
      <header className="p-4 border-b border-gray-700 bg-gray-800/50 sticky top-0 backdrop-blur-sm z-10">
        <div className="flex justify-between items-center gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold truncate">{activeFeature.title}</h2>
            <p className="text-sm text-gray-400 truncate">{activeFeature.description}</p>
          </div>
          <button
            onClick={handleRunClick}
            disabled={isRunDisabled}
            className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md flex items-center justify-center transition-all duration-200 enabled:hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed flex-shrink-0"
          >
            <PowerIcon className="w-5 h-5 mr-2" />
            <span>{activeFeature.id === 'image-generator' ? 'Generate' : 'Run'}</span>
          </button>
        </div>
        {showPromptInput && (
          <div className="mt-4">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={activeFeature.promptPlaceholder || "Enter your instructions..."}
              className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              disabled={isLoading}
            />
          </div>
        )}
      </header>

      <div className="flex-1 p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <LoadingSpinner />
            <p className="mt-4 text-gray-400">AI is thinking...</p>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full">
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-md">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          </div>
        ) : results.length > 0 ? (
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {results.map((result, index) => (
              <ResultCard key={index} result={result} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
            <div className="p-6 bg-gray-800/50 rounded-full mb-4">
              <activeFeature.icon className="w-16 h-16 text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-300">Ready to start</h3>
            <p className="max-w-md">
              {activeFeature.requiresImage && !selectedImage
                ? "Upload an image using the panel on the left to begin."
                : `Click '${activeFeature.id === 'image-generator' ? 'Generate' : 'Run'}' ${showPromptInput ? 'after entering your instructions ' : ''} to get results for the "${activeFeature.title}" feature.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
