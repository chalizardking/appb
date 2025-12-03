export enum FeatureCategory {
  VideoGeneration = 'video-generation',
  ImageGeneration = 'image-generation',
  ImageEditing = 'image-editing',
  ImageAnalysis = 'image-analysis',
  VideoAnalysis = 'video-analysis',
  TextGeneration = 'text-generation',
  Thinking = 'thinking',
}

export interface Feature {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: FeatureCategory;
}

export enum GenerationStatus {
  Idle = 'idle',
  Pending = 'pending',
  Processing = 'processing',
  Completed = 'completed',
  Failed = 'failed',
}

export interface GenerationResult {
  type: 'text' | 'image' | 'video';
  content: string; // Text content or URL/Base64
  metadata?: Record<string, any>;
}
