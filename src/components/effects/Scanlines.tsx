'use client';

interface ScanlinesProps {
  opacity?: number;
  className?: string;
}

export default function Scanlines({ opacity = 0.15, className = '' }: ScanlinesProps) {
  return (
    <div 
      className={`pointer-events-none fixed inset-0 z-50 ${className}`}
      style={{
        background: `repeating-linear-gradient(
          0deg,
          rgba(0, 0, 0, ${opacity}) 0px,
          transparent 1px,
          transparent 2px,
          rgba(0, 0, 0, ${opacity}) 3px
        )`,
        mixBlendMode: 'multiply',
      }}
      aria-hidden="true"
    />
  );
}
