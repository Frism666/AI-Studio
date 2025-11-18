
import React, { useState, useCallback, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { MainContent } from './components/MainContent';
import { Chatbot } from './components/Chatbot';
import type { Feature, FeatureID, ImageFile, Result } from './types';
import { FEATURES } from './constants';
import * as geminiService from './services/geminiService';
import { MenuIcon, XIcon } from './components/icons/EditorIcons';

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [activeFeatureId, setActiveFeatureId] = useState<FeatureID>('auto-prompt-generator');
  const [results, setResults] = useState<Result[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeFeature = useMemo(() => FEATURES.find(f => f.id === activeFeatureId) as Feature, [activeFeatureId]);

  const handleImageUpload = (file: ImageFile) => {
    setSelectedImage(file);
    setResults([]);
    setError(null);
  };

  const handleImageRemove = () => {
    setSelectedImage(null);
    setResults([]);
    setError(null);
  };

  const handleFeatureSelect = (featureId: FeatureID) => {
    setActiveFeatureId(featureId);
    setResults([]);
    setError(null);
    setSidebarOpen(false); // Close sidebar on feature selection in mobile
  };

  const runAnalysis = useCallback(async (prompt?: string) => {
    if (activeFeature.requiresImage && !selectedImage) {
      setError('Please upload an image for this feature.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      let featureResults: Result[] = [];
      if (selectedImage) {
        featureResults = await geminiService.runFeature(activeFeatureId, selectedImage, prompt);
      } else {
        featureResults = await geminiService.runFeature(activeFeatureId, null, prompt);
      }
      setResults(featureResults);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [activeFeatureId, selectedImage, activeFeature]);

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
      <div className={`fixed inset-y-0 left-0 z-30 w-72 bg-gray-900/95 backdrop-blur-sm transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:flex-shrink-0`}>
        <Sidebar
          onImageUpload={handleImageUpload}
          onImageRemove={handleImageRemove}
          selectedImage={selectedImage}
          onFeatureSelect={handleFeatureSelect}
          activeFeatureId={activeFeatureId}
        />
      </div>
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <div className="md:hidden flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700">
          <h1 className="text-lg font-bold">AI Studio</h1>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
            {sidebarOpen ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
        <MainContent
          activeFeature={activeFeature}
          isLoading={isLoading}
          results={results}
          error={error}
          selectedImage={selectedImage}
          runAnalysis={runAnalysis}
        />
      </main>
      
      <Chatbot />
    </div>
  );
};

export default App;
