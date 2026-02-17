'use client';

import { RadialBarChart as RechartsRadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { chartColors, gradients } from './theme';

interface RadialProgressProps {
  value: number; // 0-100
  title?: string;
  subtitle?: string;
  color?: keyof typeof gradients;
  size?: number;
}

export default function RadialProgress({ 
  value, 
  title, 
  subtitle,
  color = 'electricBlue',
  size = 200 
}: RadialProgressProps) {
  const [colorStart, colorEnd] = gradients[color];
  const data = [{ value, fill: colorStart }];

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {title && (
        <h3 className="text-sm font-semibold text-white mb-2 font-mono tracking-wide">
          {title}
        </h3>
      )}
      <div className="relative" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <RechartsRadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="70%"
            outerRadius="100%"
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <defs>
              <linearGradient id={`radial-gradient-${color}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={colorStart} />
                <stop offset="100%" stopColor={colorEnd} />
              </linearGradient>
            </defs>
            <RadialBar
              background={{ fill: 'rgba(136, 136, 160, 0.1)' }}
              dataKey="value"
              cornerRadius={10}
              fill={`url(#radial-gradient-${color})`}
              animationDuration={1000}
              animationEasing="ease-out"
              style={{ filter: 'drop-shadow(0 0 10px ' + colorStart + ')' }}
            />
          </RechartsRadialBarChart>
        </ResponsiveContainer>
        
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold text-white" style={{ color: colorStart }}>
            {Math.round(value)}%
          </div>
          {subtitle && (
            <div className="text-xs text-[#8888a0] mt-1">{subtitle}</div>
          )}
        </div>
      </div>
    </div>
  );
}
