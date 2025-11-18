
import React from 'react';
import type { Feature, FeatureID, ImageFile } from '../types';
import { FEATURES } from '../constants';
import { ImageUploader } from './ImageUploader';
import { PowerIcon, SparklesIcon } from './icons/EditorIcons';

interface SidebarProps {
  onImageUpload: (file: ImageFile) => void;
  onImageRemove: () => void;
  selectedImage: ImageFile | null;
  onFeatureSelect: (featureId: FeatureID) => void;
  activeFeatureId: FeatureID;
}

const FeatureButton: React.FC<{
  feature: Feature;
  isActive: boolean;
  onClick: () => void;
}> = ({ feature, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-3 my-1 flex items-center rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-blue-600/80 text-white shadow-lg'
          : 'hover:bg-gray-700/50'
      }`}
    >
      <feature.icon className="w-5 h-5 mr-3 flex-shrink-0" />
      <span className="text-sm font-medium">{feature.title}</span>
    </button>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  onImageUpload,
  onImageRemove,
  selectedImage,
  onFeatureSelect,
  activeFeatureId,
}) => {
  return (
    <div className="h-full flex flex-col p-4 bg-gray-800/50 border-r border-gray-700">
      <div className="flex items-center mb-6">
        <SparklesIcon className="w-8 h-8 text-blue-400" />
        <h1 className="text-xl font-bold ml-2">AI Studio</h1>
      </div>
      <ImageUploader 
        onImageUpload={onImageUpload} 
        onImageRemove={onImageRemove}
        selectedImage={selectedImage} />

      <div className="mt-6 flex-1 overflow-y-auto pr-2 -mr-2">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tools</h2>
        {FEATURES.map((feature) => (
          <FeatureButton
            key={feature.id}
            feature={feature}
            isActive={activeFeatureId === feature.id}
            onClick={() => onFeatureSelect(feature.id)}
          />
        ))}
      </div>
    </div>
  );
};
