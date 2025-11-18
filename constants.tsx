
import type { Feature } from './types';
import { SparklesIcon, PhotographIcon, CodeIcon, HashtagIcon, SearchIcon, TrendingUpIcon, ShieldCheckIcon, AdjustmentsIcon, VideoCameraIcon, ChatAlt2Icon, DocumentTextIcon, DuplicateIcon, BeakerIcon, LightBulbIcon } from './components/icons/FeatureIcons';

export const FEATURES: Feature[] = [
  {
    id: 'image-generator',
    title: 'Image Generator',
    description: 'Create stunning images from a text description using Imagen 4.',
    icon: PhotographIcon,
    requiresImage: false,
    requiresPrompt: true,
    promptPlaceholder: "e.g., A majestic lion wearing a crown, cinematic lighting...",
  },
  {
    id: 'auto-prompt-generator',
    title: 'Auto-Prompt Generator',
    description: 'Generate multiple creative prompts based on an uploaded image.',
    icon: SparklesIcon,
    requiresImage: true,
  },
  {
    id: 'upgrade-image',
    title: 'Upgrade Image',
    description: 'Automatically improve your image: make it sharper, more aesthetic, or fix lighting.',
    icon: AdjustmentsIcon,
    requiresImage: true,
    requiresPrompt: true,
    promptPlaceholder: "e.g., Make this image sharper and more detailed"
  },
  {
    id: 'background-replacer',
    title: 'Background Replacer',
    description: 'Replace the background of your image with something new from a description.',
    icon: BeakerIcon,
    requiresImage: true,
    requiresPrompt: true,
    promptPlaceholder: "e.g., a futuristic neon city skyline"
  },
  {
    id: 'style-detector',
    title: 'Style Detector',
    description: 'Identifies the artistic style, aspect ratio, ambiance, and quality of your image.',
    icon: CodeIcon,
    requiresImage: true,
  },
  {
    id: 'object-detector',
    title: 'Object & Element Detector',
    description: 'Lists all visual elements in the image, from objects to dominant colors and textures.',
    icon: DocumentTextIcon,
    requiresImage: true,
  },
  {
    id: 'caption-generator',
    title: 'Caption Generator',
    description: 'Creates engaging social media captions for your image in various tones.',
    icon: ChatAlt2Icon,
    requiresImage: true,
  },
  {
    id: 'hashtag-generator',
    title: 'Hashtag Generator',
    description: 'Generates relevant and trending hashtags for your image to boost visibility.',
    icon: HashtagIcon,
    requiresImage: true,
  },
  {
    id: 'seo-identifier',
    title: 'SEO Identifier',
    description: 'Detects keywords, visual niche, and content ideas to improve search ranking.',
    icon: SearchIcon,
    requiresImage: true,
  },
  {
    id: 'viral-idea-generator',
    title: 'Viral Idea Generator',
    description: 'Sparks viral content ideas based on your image, complete with hooks and angles.',
    icon: TrendingUpIcon,
    requiresImage: true,
  },
  {
    id: 'realism-score',
    title: 'AI Realism Score',
    description: 'Scores your image on a scale of 1-100 for how realistic it appears.',
    icon: LightBulbIcon,
    requiresImage: true,
  },
  {
    id: 'copy-pose',
    title: 'Copy Pose',
    description: 'Analyzes a person\'s pose and generates a prompt to replicate it on a new character.',
    icon: DuplicateIcon,
    requiresImage: true,
  },
  {
    id: 'watermark-detector',
    title: 'Watermark Detector',
    description: 'Checks your image for any watermarks, logos, or overlaid text.',
    icon: ShieldCheckIcon,
    requiresImage: true,
  },
  {
    id: 'storyboard-generator',
    title: 'Storyboard Generator',
    description: 'Creates a multi-scene storyboard that continues the story from your image.',
    icon: VideoCameraIcon,
    requiresImage: true,
  },
  {
    id: 'prompt-rewriter',
    title: 'Prompt Rewriter',
    description: 'Refines your text description into a more powerful and detailed AI art prompt.',
    icon: DocumentTextIcon,
    requiresImage: false,
    requiresPrompt: true,
    promptPlaceholder: "e.g., a cat in a hat"
  },
];
