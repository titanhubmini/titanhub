'use client';

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from 'recharts';
import { chartColors, chartTheme } from './theme';

interface DataPoint {
  x: number;
  y: number;
  z: number; // size
  name: string;
  color?: string;
}

interface BubbleChartProps {
  data: DataPoint[];
  title?: string;
  height?: number;
  xLabel?: string;
  yLabel?: string;
  showGrid?: boolean;
}

const DEFAULT_COLORS = [
  chartColors.electricBlue,
  chartColors.neonPurple,
  chartColors.cyanGlow,
  chartColors.hotPink,
  chartColors.warningOrange,
  chartColors.successGreen,
];

export default function BubbleChart({ 
  data, 
  title, 
  height = 400,
  xLabel,
  yLabel,
  showGrid = true 
}: BubbleChartProps) {
  return (
    <div className="w-full">
      {title && (
        <h3 className="text-sm font-semibold text-white mb-3 font-mono tracking-wide">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <ScatterChart
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <defs>
            {DEFAULT_COLORS.map((color, index) => (
              <radialGradient key={`bubble-gradient-${index}`} id={`bubble-gradient-${index}`}>
                <stop offset="0%" stopColor={color} stopOpacity={0.8} />
                <stop offset="100%" stopColor={color} stopOpacity={0.3} />
              </radialGradient>
            ))}
          </defs>
          {showGrid && (
            <CartesianGrid 
              strokeDasharray={chartTheme.grid.strokeDasharray}
              stroke={chartTheme.grid.stroke}
            />
          )}
          <XAxis 
            type="number"
            dataKey="x"
            name={xLabel || 'X'}
            stroke={chartTheme.axis.stroke}
            style={chartTheme.axis}
            tickLine={false}
            axisLine={false}
            label={xLabel ? { 
              value: xLabel, 
              position: 'insideBottom', 
              offset: -10,
              style: { fill: '#8888a0', fontSize: 12 }
            } : undefined}
          />
          <YAxis 
            type="number"
            dataKey="y"
            name={yLabel || 'Y'}
            stroke={chartTheme.axis.stroke}
            style={chartTheme.axis}
            tickLine={false}
            axisLine={false}
            label={yLabel ? { 
              value: yLabel, 
              angle: -90, 
              position: 'insideLeft',
              style: { fill: '#8888a0', fontSize: 12 }
            } : undefined}
          />
          <ZAxis 
            type="number" 
            dataKey="z" 
            range={[100, 1000]}
            name="size"
          />
          <Tooltip 
            contentStyle={chartTheme.tooltip.contentStyle}
            labelStyle={chartTheme.tooltip.labelStyle}
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload as DataPoint;
                return (
                  <div style={chartTheme.tooltip.contentStyle}>
                    <p style={{ color: '#ffffff', fontWeight: 600, marginBottom: '4px' }}>
                      {data.name}
                    </p>
                    <p style={{ color: '#8888a0', fontSize: '12px' }}>
                      {xLabel || 'X'}: {data.x}
                    </p>
                    <p style={{ color: '#8888a0', fontSize: '12px' }}>
                      {yLabel || 'Y'}: {data.y}
                    </p>
                    <p style={{ color: '#8888a0', fontSize: '12px' }}>
                      Size: {data.z}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter
            data={data}
            animationDuration={1000}
            animationEasing="ease-out"
          >
            {data.map((entry, index) => {
              const color = entry.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length];
              return (
                <circle
                  key={`bubble-${index}`}
                  fill={`url(#bubble-gradient-${index % DEFAULT_COLORS.length})`}
                  style={{ 
                    filter: 'drop-shadow(0 0 10px ' + color + ')',
                    cursor: 'pointer'
                  }}
                />
              );
            })}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
