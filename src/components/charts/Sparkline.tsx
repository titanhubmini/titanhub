'use client';

import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { chartColors } from './theme';

interface DataPoint {
  value: number;
}

interface SparklineProps {
  data: DataPoint[];
  color?: string;
  height?: number;
  width?: string | number;
  trend?: 'up' | 'down' | 'neutral';
}

export default function Sparkline({ 
  data, 
  color,
  height = 40,
  width = '100%',
  trend
}: SparklineProps) {
  // Auto-detect trend if not provided
  const autoTrend = trend || (() => {
    if (data.length < 2) return 'neutral';
    const first = data[0].value;
    const last = data[data.length - 1].value;
    if (last > first * 1.05) return 'up';
    if (last < first * 0.95) return 'down';
    return 'neutral';
  })();

  const trendColor = color || (() => {
    switch (autoTrend) {
      case 'up': return chartColors.successGreen;
      case 'down': return chartColors.errorRed;
      default: return chartColors.electricBlue;
    }
  })();

  return (
    <div style={{ width, height }} className="inline-block">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={trendColor}
            strokeWidth={2}
            dot={false}
            animationDuration={800}
            animationEasing="ease-in-out"
            style={{ filter: 'drop-shadow(0 0 4px ' + trendColor + ')' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
