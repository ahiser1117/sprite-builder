export interface SpriteInfo {
  id: string;
  url: string;
}

export interface SpriteGenerateResponse {
  sprites: SpriteInfo[];
}

export interface AnimationStripResponse {
  variants: SpriteInfo[];
}

export interface SliceResponse {
  frames: SpriteInfo[];
}

export interface AnimationFrame {
  sprite: SpriteInfo;
  frameNumber: number;
}

export type ImageSize = '512px' | '1K' | '2K' | '4K';
