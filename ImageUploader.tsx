
import React, { useCallback, useState } from 'react';
import { fileToBase64 } from '../utils/fileUtils';
import type { ImageFile } from '../types';
import { UploadIcon, XIcon } from './icons/EditorIcons';


interface ImageUploaderProps {
  onImageUpload: (file: ImageFile) => void;
  onImageRemove: () => void;
  selectedImage: ImageFile | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, onImageRemove, selectedImage }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = useCallback(async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const base64 = await fileToBase64(file);
        onImageUpload({
          file,
          previewUrl: URL.createObjectURL(file),
          base64,
          mimeType: file.type,
        });
      }
    }
  }, [onImageUpload]);

  const onDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  if (selectedImage) {
    return (
      <div className="relative group w-full aspect-video rounded-lg overflow-hidden border-2 border-dashed border-gray-600">
        <img src={selectedImage.previewUrl} alt="Preview" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <label htmlFor="file-upload" className="cursor-pointer text-white font-semibold py-2 px-4 rounded-md bg-blue-600 hover:bg-blue-500 transition">
              Change Image
            </label>
           <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e.target.files)}
            className="hidden"
          />
        </div>
        <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onImageRemove(); }}
            className="absolute top-2 right-2 z-10 p-1 bg-gray-900/50 rounded-full text-white opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all"
            aria-label="Remove image"
        >
            <XIcon className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <label
      htmlFor="file-upload"
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={`relative block w-full aspect-video rounded-lg border-2 border-dashed transition-colors ${
        isDragging ? 'border-blue-500 bg-blue-900/20' : 'border-gray-600 hover:border-gray-500'
      } cursor-pointer`}
    >
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-4">
        <UploadIcon className="w-8 h-8 mb-2"/>
        <p className="text-sm font-semibold">
          <span className="text-blue-400">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs">PNG, JPG, GIF up to 10MB</p>
      </div>
      <input
        id="file-upload"
        type="file"
        accept="image/*"
        onChange={(e) => handleFileChange(e.target.files)}
        className="hidden"
      />
    </label>
  );
};
