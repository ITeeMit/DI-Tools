export interface ImageState {
  original: HTMLImageElement | null;
  current: HTMLImageElement | null;
  originalWidth: number;
  originalHeight: number;
  currentWidth: number;
  currentHeight: number;
}

export interface CropArea {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface FilterValues {
  brightness: number;
  contrast: number;
  saturation: number;
  preset: 'none' | 'vintage' | 'grayscale' | 'warm' | 'cool' | 'dramatic';
}

export interface TransformState {
  flipHorizontal: boolean;
  flipVertical: boolean;
  rotation: number;
}