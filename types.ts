import type { ComponentType } from 'react';

export type FeatureID =
  | 'auto-prompt-generator'
  | 'upgrade-image'
  | 'style-detector'
  | 'object-detector'
  | 'caption-generator'
  | 'hashtag-generator'
  | 'seo-identifier'
  | 'realism-score'
  | 'background-replacer'
  | 'copy-pose'
  | 'watermark-detector'
  | 'viral-idea-generator'
  | 'storyboard-generator'
  | 'prompt-rewriter'
  | 'image-generator';

export interface Feature {
  id: FeatureID;
  title: string;
  description: string;
  // Fix: Use imported ComponentType from React to resolve 'React' namespace not found error.
  icon: ComponentType<{ className?: string }>;
  requiresImage: boolean;
  requiresPrompt?: boolean;
  promptPlaceholder?: string;
}

export interface ImageFile {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export type ResultType = 'text' | 'image' | 'json' | 'list' | 'score' | 'grounding';

export interface Result {
  type: ResultType;
  title: string;
  content: any;
}
