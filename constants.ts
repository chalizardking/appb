import { Feature, FeatureCategory } from './types';

export const AVAILABLE_FEATURES: Feature[] = [
  {
    id: 'thinking-mode',
    name: 'Deep Thinking',
    description: 'Handle complex queries with extended reasoning budget using Gemini 3 Pro.',
    icon: 'psychology', // Material icon name concept
    category: FeatureCategory.Thinking,
  },
  {
    id: 'gemini-intelligence',
    name: 'Gemini Intelligence',
    description: 'General purpose tasks: analyze content, draft text, and more.',
    icon: 'auto_awesome',
    category: FeatureCategory.TextGeneration,
  },
  {
    id: 'nano-banana-pro',
    name: 'Image Generation',
    description: 'Generate high-quality 1K, 2K, or 4K images with Nano Banana Pro.',
    icon: 'image',
    category: FeatureCategory.ImageGeneration,
  },
  {
    id: 'nano-banana-edit',
    name: 'Image Editor',
    description: 'Edit images using text prompts with Gemini 2.5 Flash Image.',
    icon: 'edit',
    category: FeatureCategory.ImageEditing,
  },
  {
    id: 'gemini-analyze',
    name: 'Image Analysis',
    description: 'Upload photos and analyze them for insights using Gemini.',
    icon: 'image_search',
    category: FeatureCategory.ImageAnalysis,
  },
  {
    id: 'veo-video-gen',
    name: 'Video Generation',
    description: 'Create videos from text prompts using Veo 3.',
    icon: 'videocam',
    category: FeatureCategory.VideoGeneration,
  },
  {
    id: 'veo-animation',
    name: 'Image to Video',
    description: 'Animate static images into video using Veo 3.',
    icon: 'animation',
    category: FeatureCategory.VideoGeneration,
  },
  {
    id: 'video-understanding',
    name: 'Video Understanding',
    description: 'Analyze video content for key information.',
    icon: 'video_library',
    category: FeatureCategory.VideoAnalysis,
  },
];