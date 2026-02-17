'use client';

import { ReactNode } from 'react';
import { clsx } from 'clsx';

interface GlowCardProps {
  children: ReactNode;
  color?: 'cyan' | 'blue' | 'purple' | 'pink' | 'green' | 'orange';
  intensity?: 'low' | 'medium' | 'high';
  className?: string;
  animate?: boolean;
}

const glowColors = {
  cyan: {
    border: 'border-[#00FFF0]',
    shadow: 'shadow-[0_0_10px_rgba(0,255,240,0.3),0_0_20px_rgba(0,255,240,0.2)]',
    shadowHover: 'hover:shadow-[0_0_15px_rgba(0,255,240,0.5),0_0_30px_rgba(0,255,240,0.3)]',
  },
  blue: {
    border: 'border-[#00D9FF]',
    shadow: 'shadow-[0_0_10px_rgba(0,217,255,0.3),0_0_20px_rgba(0,217,255,0.2)]',
    shadowHover: 'hover:shadow-[0_0_15px_rgba(0,217,255,0.5),0_0_30px_rgba(0,217,255,0.3)]',
  },
  purple: {
    border: 'border-[#B026FF]',
    shadow: 'shadow-[0_0_10px_rgba(176,38,255,0.3),0_0_20px_rgba(176,38,255,0.2)]',
    shadowHover: 'hover:shadow-[0_0_15px_rgba(176,38,255,0.5),0_0_30px_rgba(176,38,255,0.3)]',
  },
  pink: {
    border: 'border-[#FF006E]',
    shadow: 'shadow-[0_0_10px_rgba(255,0,110,0.3),0_0_20px_rgba(255,0,110,0.2)]',
    shadowHover: 'hover:shadow-[0_0_15px_rgba(255,0,110,0.5),0_0_30px_rgba(255,0,110,0.3)]',
  },
  green: {
    border: 'border-[#00FF88]',
    shadow: 'shadow-[0_0_10px_rgba(0,255,136,0.3),0_0_20px_rgba(0,255,136,0.2)]',
    shadowHover: 'hover:shadow-[0_0_15px_rgba(0,255,136,0.5),0_0_30px_rgba(0,255,136,0.3)]',
  },
  orange: {
    border: 'border-[#FF9500]',
    shadow: 'shadow-[0_0_10px_rgba(255,149,0,0.3),0_0_20px_rgba(255,149,0,0.2)]',
    shadowHover: 'hover:shadow-[0_0_15px_rgba(255,149,0,0.5),0_0_30px_rgba(255,149,0,0.3)]',
  },
};

export default function GlowCard({ 
  children, 
  color = 'cyan', 
  intensity = 'medium',
  className = '',
  animate = true,
}: GlowCardProps) {
  const styles = glowColors[color];

  return (
    <div
      className={clsx(
        'relative rounded-2xl border bg-[#0D1B2A]/80 backdrop-blur-sm',
        styles.border,
        styles.shadow,
        animate && styles.shadowHover,
        'transition-all duration-300',
        animate && 'hover:scale-[1.02]',
        className
      )}
    >
      {children}
    </div>
  );
}
