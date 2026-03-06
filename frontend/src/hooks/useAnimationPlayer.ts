import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnimationFrame } from '../types';
import { imageUrl } from '../api/client';

export function useAnimationPlayer(frames: AnimationFrame[]) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fps, setFps] = useState(8);
  const [loop, setLoop] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const intervalRef = useRef<number | null>(null);
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Preload images
  useEffect(() => {
    frames.forEach((f) => {
      if (!imagesRef.current.has(f.sprite.id)) {
        const img = new Image();
        img.src = imageUrl(f.sprite.id);
        imagesRef.current.set(f.sprite.id, img);
      }
    });
  }, [frames]);

  // Draw current frame
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || frames.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frame = frames[currentFrame];
    if (!frame) return;

    const img = imagesRef.current.get(frame.sprite.id);
    if (img && img.complete) {
      // Resize canvas to match image dimensions on first draw
      if (img.naturalWidth && img.naturalHeight) {
        if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
        }
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    }
  }, [currentFrame, frames]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Playback
  useEffect(() => {
    if (playing && frames.length > 0) {
      intervalRef.current = window.setInterval(() => {
        setCurrentFrame((prev) => {
          const next = prev + 1;
          if (next >= frames.length) {
            if (loop) return 0;
            setPlaying(false);
            return prev;
          }
          return next;
        });
      }, 1000 / fps);
    }
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [playing, fps, loop, frames.length]);

  function stepForward() {
    setCurrentFrame((prev) => (prev + 1) % frames.length);
  }

  function stepBack() {
    setCurrentFrame((prev) => (prev - 1 + frames.length) % frames.length);
  }

  return {
    canvasRef,
    currentFrame,
    setCurrentFrame,
    playing,
    setPlaying,
    fps,
    setFps,
    loop,
    setLoop,
    stepForward,
    stepBack,
  };
}
