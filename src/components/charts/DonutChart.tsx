'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { chartColors, chartTheme, gradients } from './theme';

interface DataPoint {
  name: string;
  value: number;
  color?: string;
}

interface DonutChartProps {
  data: DataPoint[];
  title?: string;
  size?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLegend?: boolean;
}

const DEFAULT_COLORS = [
  chartColors.electricBlue,
  chartColors.neonPurple,
  chartColors.cyanGlow,
  chartColors.hotPink,
  chartColors.warningOrange,
  chartColors.successGreen,
];

export default function DonutChart({ 
  data, 
  title, 
  size = 300,
  innerRadius = 60,
  outerRadius = 100,
  showLegend = true
}: DonutChartProps) {
  const centerValue = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="w-full flex flex-col items-center">
      {title && (
        <h3 className="text-sm font-semibold text-white mb-3 font-mono tracking-wide">
          {title}
        </h3>
      )}
      <div className="relative" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              {data.map((entry, index) => {
                const color = entry.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length];
                return (
                  <linearGradient key={`gradient-${index}`} id={`donut-gradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={1} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.7} />
                  </linearGradient>
                );
              })}
            </defs>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={2}
              dataKey="value"
              animationDuration={1000}
              animationEasing="ease-out"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={`url(#donut-gradient-${index})`}
                  style={{ 
                    filter: 'drop-shadow(0 0 8px ' + (entry.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]) + ')',
                    cursor: 'pointer'
                  }}
                />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={chartTheme.tooltip.contentStyle}
              labelStyle={chartTheme.tooltip.labelStyle}
              itemStyle={chartTheme.tooltip.itemStyle}
              formatter={(value: number | undefined) => {
                if (value === undefined) return '';
                const percentage = ((value / centerValue) * 100).toFixed(1);
                return `${value.toLocaleString()} (${percentage}%)`;
              }}
            />
            {showLegend && (
              <Legend 
                verticalAlign="bottom"
                height={36}
                wrapperStyle={{
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  paddingTop: '10px'
                }}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-2xl font-bold text-white">
            {centerValue.toLocaleString()}
          </div>
          <div className="text-xs text-[#8888a0] mt-1">Total</div>
        </div>
      </div>
    </div>
  );
}
