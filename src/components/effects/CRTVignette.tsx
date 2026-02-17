'use client';

interface CRTVignetteProps {
  intensity?: number;
  className?: string;
}

export default function CRTVignette({ intensity = 0.6, className = '' }: CRTVignetteProps) {
  return (
    <div 
      className={`pointer-events-none fixed inset-0 z-50 ${className}`}
      style={{
        background: `radial-gradient(
          ellipse at center,
          transparent 0%,
          transparent 50%,
          rgba(10, 10, 15, ${intensity * 0.3}) 80%,
          rgba(10, 10, 15, ${intensity}) 100%
        )`,
      }}
      aria-hidden="true"
    />
  );
}
