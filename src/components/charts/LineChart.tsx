'use client';

import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { chartColors, chartTheme, gradients } from './theme';

interface DataPoint {
  time: string;
  [key: string]: string | number;
}

interface LineConfig {
  dataKey: string;
  color: string;
  name?: string;
}

interface LineChartProps {
  data: DataPoint[];
  lines: LineConfig[];
  title?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
}

export default function LineChart({ 
  data, 
  lines,
  title, 
  height = 300,
  showGrid = true,
  showLegend = true
}: LineChartProps) {
  return (
    <div className="w-full">
      {title && (
        <h3 className="text-sm font-semibold text-white mb-3 font-mono tracking-wide">
          {title}
        </h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsLineChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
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
          />
          <Tooltip 
            contentStyle={chartTheme.tooltip.contentStyle}
            labelStyle={chartTheme.tooltip.labelStyle}
            itemStyle={chartTheme.tooltip.itemStyle}
          />
          {showLegend && (
            <Legend 
              wrapperStyle={{ 
                paddingTop: '20px',
                fontSize: '12px',
                fontFamily: 'monospace'
              }}
              iconType="line"
            />
          )}
          {lines.map((line, index) => (
            <Line
              key={line.dataKey}
              type="monotone"
              dataKey={line.dataKey}
              name={line.name || line.dataKey}
              stroke={line.color}
              strokeWidth={2.5}
              dot={{ fill: line.color, r: 4 }}
              activeDot={{ r: 6, style: { filter: 'drop-shadow(0 0 8px ' + line.color + ')' } }}
              animationDuration={1000}
              animationEasing="ease-in-out"
              style={{ filter: 'drop-shadow(0 0 6px ' + line.color + ')' }}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}
