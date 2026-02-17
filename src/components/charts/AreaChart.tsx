'use client';

import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { chartColors, chartTheme, gradients } from './theme';

interface DataPoint {
  time: string;
  value: number;
  label?: string;
}

interface AreaChartProps {
  data: DataPoint[];
  title?: string;
  color?: keyof typeof gradients;
  height?: number;
  showGrid?: boolean;
}

export default function AreaChart({ 
  data, 
  title, 
  color = 'electricBlue',
  height = 300,
  showGrid = true 
}: AreaChartProps) {
  const [colorStart, colorEnd] = gradients[color];

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-sm font-semibold text-white mb-3 font-mono tracking-wide">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsAreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colorStart} stopOpacity={0.8}/>
              <stop offset="95%" stopColor={colorEnd} stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          {showGrid && (
            <CartesianGrid 
              strokeDasharray={chartTheme.grid.strokeDasharray}
              stroke={chartTheme.grid.stroke}
              vertical={false}
            />
          )}
          <XAxis 
            dataKey="time"
            stroke={chartTheme.axis.stroke}
            style={chartTheme.axis}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke={chartTheme.axis.stroke}
            style={chartTheme.axis}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
              if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
              return value.toString();
            }}
          />
          <Tooltip 
            contentStyle={chartTheme.tooltip.contentStyle}
            labelStyle={chartTheme.tooltip.labelStyle}
            itemStyle={chartTheme.tooltip.itemStyle}
            cursor={{ stroke: colorStart, strokeWidth: 2, strokeDasharray: '5 5' }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={colorStart}
            strokeWidth={3}
            fill={`url(#gradient-${color})`}
            animationDuration={1000}
            animationEasing="ease-in-out"
            style={{ filter: 'drop-shadow(0 0 8px ' + colorStart + ')' }}
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}
