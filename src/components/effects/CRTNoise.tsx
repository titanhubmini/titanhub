'use client';

import { useEffect, useRef } from 'react';

interface CRTNoiseProps {
  opacity?: number;
  className?: string;
}

export default function CRTNoise({ opacity = 0.08, className = '' }: CRTNoiseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 200;
    canvas.height = 200;

    // Generate noise texture
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const value = Math.random() * 255;
      data[i] = value;     // R
      data[i + 1] = value; // G
      data[i + 2] = value; // B
      data[i + 3] = 255;   // A
    }

    ctx.putImageData(imageData, 0, 0);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 z-50 w-full h-full ${className}`}
      style={{
        opacity,
        mixBlendMode: 'overlay',
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}
