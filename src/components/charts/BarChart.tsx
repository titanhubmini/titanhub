'use client';

import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { chartColors, chartTheme, gradients } from './theme';

interface DataPoint {
  name: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: DataPoint[];
  title?: string;
  color?: keyof typeof gradients;
  height?: number;
  horizontal?: boolean;
  showGrid?: boolean;
}

export default function BarChart({ 
  data, 
  title, 
  color = 'neonPurple',
  height = 300,
  horizontal = false,
  showGrid = true 
}: BarChartProps) {
  const [colorStart, colorEnd] = gradients[color];

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-sm font-semibold text-white mb-3 font-mono tracking-wide">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart
          data={data}
          layout={horizontal ? 'vertical' : 'horizontal'}
          margin={{ top: 10, right: 10, left: horizontal ? 80 : 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id={`bar-gradient-${color}`} x1="0" y1="0" x2={horizontal ? "1" : "0"} y2={horizontal ? "0" : "1"}>
              <stop offset="5%" stopColor={colorStart} stopOpacity={0.9}/>
              <stop offset="95%" stopColor={colorEnd} stopOpacity={0.6}/>
            </linearGradient>
          </defs>
          {showGrid && (
            <CartesianGrid 
              strokeDasharray={chartTheme.grid.strokeDasharray}
              stroke={chartTheme.grid.stroke}
              horizontal={!horizontal}
              vertical={horizontal}
            />
          )}
          {horizontal ? (
            <>
              <XAxis 
                type="number"
                stroke={chartTheme.axis.stroke}
                style={chartTheme.axis}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                type="category"
                dataKey="name"
                stroke={chartTheme.axis.stroke}
                style={chartTheme.axis}
                tickLine={false}
                axisLine={false}
                width={70}
              />
            </>
          ) : (
            <>
              <XAxis 
                dataKey="name"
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
              />
            </>
          )}
          <Tooltip 
            contentStyle={chartTheme.tooltip.contentStyle}
            labelStyle={chartTheme.tooltip.labelStyle}
            itemStyle={chartTheme.tooltip.itemStyle}
            cursor={{ fill: 'rgba(0, 217, 255, 0.1)' }}
          />
          <Bar
            dataKey="value"
            fill={`url(#bar-gradient-${color})`}
            radius={[8, 8, 0, 0]}
            animationDuration={1000}
            animationEasing="ease-out"
            style={{ filter: 'drop-shadow(0 0 6px ' + colorStart + ')' }}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
