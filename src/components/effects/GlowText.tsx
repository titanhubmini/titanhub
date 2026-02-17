'use client';

import { ReactNode } from 'react';
import { clsx } from 'clsx';

interface GlowTextProps {
  children: ReactNode;
  color?: 'cyan' | 'blue' | 'purple' | 'pink' | 'green' | 'orange';
  intensity?: 'low' | 'medium' | 'high';
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

const glowTextColors = {
  cyan: 'text-[#00FFF0]',
  blue: 'text-[#00D9FF]',
  purple: 'text-[#B026FF]',
  pink: 'text-[#FF006E]',
  green: 'text-[#00FF88]',
  orange: 'text-[#FF9500]',
};

const glowShadows = {
  low: {
    cyan: '[text-shadow:0_0_5px_rgba(0,255,240,0.5)]',
    blue: '[text-shadow:0_0_5px_rgba(0,217,255,0.5)]',
    purple: '[text-shadow:0_0_5px_rgba(176,38,255,0.5)]',
    pink: '[text-shadow:0_0_5px_rgba(255,0,110,0.5)]',
    green: '[text-shadow:0_0_5px_rgba(0,255,136,0.5)]',
    orange: '[text-shadow:0_0_5px_rgba(255,149,0,0.5)]',
  },
  medium: {
    cyan: '[text-shadow:0_0_10px_rgba(0,255,240,0.8),0_0_20px_rgba(0,255,240,0.4)]',
    blue: '[text-shadow:0_0_10px_rgba(0,217,255,0.8),0_0_20px_rgba(0,217,255,0.4)]',
    purple: '[text-shadow:0_0_10px_rgba(176,38,255,0.8),0_0_20px_rgba(176,38,255,0.4)]',
    pink: '[text-shadow:0_0_10px_rgba(255,0,110,0.8),0_0_20px_rgba(255,0,110,0.4)]',
    green: '[text-shadow:0_0_10px_rgba(0,255,136,0.8),0_0_20px_rgba(0,255,136,0.4)]',
    orange: '[text-shadow:0_0_10px_rgba(255,149,0,0.8),0_0_20px_rgba(255,149,0,0.4)]',
  },
  high: {
    cyan: '[text-shadow:0_0_15px_rgba(0,255,240,1),0_0_30px_rgba(0,255,240,0.6),0_0_45px_rgba(0,255,240,0.3)]',
    blue: '[text-shadow:0_0_15px_rgba(0,217,255,1),0_0_30px_rgba(0,217,255,0.6),0_0_45px_rgba(0,217,255,0.3)]',
    purple: '[text-shadow:0_0_15px_rgba(176,38,255,1),0_0_30px_rgba(176,38,255,0.6),0_0_45px_rgba(176,38,255,0.3)]',
    pink: '[text-shadow:0_0_15px_rgba(255,0,110,1),0_0_30px_rgba(255,0,110,0.6),0_0_45px_rgba(255,0,110,0.3)]',
    green: '[text-shadow:0_0_15px_rgba(0,255,136,1),0_0_30px_rgba(0,255,136,0.6),0_0_45px_rgba(0,255,136,0.3)]',
    orange: '[text-shadow:0_0_15px_rgba(255,149,0,1),0_0_30px_rgba(255,149,0,0.6),0_0_45px_rgba(255,149,0,0.3)]',
  },
};

export default function GlowText({ 
  children, 
  color = 'cyan', 
  intensity = 'medium',
  className = '',
  as: Component = 'span',
}: GlowTextProps) {
  return (
    <Component
      className={clsx(
        'font-mono font-bold',
        glowTextColors[color],
        glowShadows[intensity][color],
        className
      )}
    >
      {children}
    </Component>
  );
}
