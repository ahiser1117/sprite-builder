export interface SpriteInfo {
  id: string;
  url: string;
}

export interface SpriteGenerateResponse {
  sprites: SpriteInfo[];
}

export interface AnimationFrameResponse {
  variants: SpriteInfo[];
}

export type AppPhase = 'generate' | 'animate' | 'preview';

export interface AnimationFrame {
  sprite: SpriteInfo;
  frameNumber: number;
}
