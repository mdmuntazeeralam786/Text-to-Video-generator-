export enum AspectRatio {
  SIXTEEN_NINE = '16:9',
  NINE_SIXTEEN = '9:16',
  ONE_ONE = '1:1',
}

export enum ArtStyle {
  REALISTIC = 'Realistic',
  CINEMATIC = 'Cinematic',
  ANIME = 'Anime',
  THREE_D = '3D Render',
  MINIMAL = 'Minimal',
  SURREAL = 'Surreal',
  CYBERPUNK = 'Cyberpunk',
}

export enum MotionSpeed {
  SLOW = 'Slow Motion',
  NORMAL = 'Normal',
  FAST = 'Fast Motion',
}

export enum Tone {
  DRAMATIC = 'Dramatic',
  FUNNY = 'Funny',
  MOTIVATIONAL = 'Motivational',
  SAD = 'Sad',
  MYSTERIOUS = 'Mysterious',
  PROFESSIONAL = 'Professional',
}

export interface VideoOptions {
  aspectRatio: AspectRatio;
  artStyle: ArtStyle;
  motionSpeed: MotionSpeed;
  tone: Tone;
}

export type GenerationStatus = 'idle' | 'generating' | 'polling' | 'success' | 'error';

export interface StoredVideo {
  id: 'last'; // Use a fixed key for easy retrieval of the last video
  prompt: string;
  options: VideoOptions;
  videoBlob: Blob;
}
