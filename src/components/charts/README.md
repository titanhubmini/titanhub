# TitanHub Charts - Retro-Futuristic Visualizations

Beautiful, performant charts with a retro CRT aesthetic for the TitanHub dashboard.

## 📊 Chart Components

### AreaChart
Smooth gradient-filled area charts for time-series data.
```tsx
<AreaChart 
  data={[{ time: '10:00', value: 1234 }]}
  title="Token Usage Over Time"
  color="electricBlue"
  height={350}
/>
```

### RadialProgress
Circular progress indicators with animated gradients.
```tsx
<RadialProgress 
  value={87} 
  title="System Health"
  subtitle="All systems operational"
  color="neonPurple"
  size={220}
/>
```

### BarChart
Horizontal or vertical bar charts with gradient fills.
```tsx
<BarChart 
  data={[{ name: 'Main', value: 156000 }]}
  title="Agent Comparison"
  color="hotPink"
  horizontal={false}
/>
```

### LineChart
Multi-line charts for trend comparison.
```tsx
<LineChart 
  data={[{ time: '10:00', input: 1000, output: 800 }]}
  lines={[
    { dataKey: 'input', color: chartColors.electricBlue, name: 'Input' },
    { dataKey: 'output', color: chartColors.neonPurple, name: 'Output' }
  ]}
  title="Token Trends"
/>
```

### DonutChart
Pie charts with center labels and gradient segments.
```tsx
<DonutChart 
  data={[
    { name: 'Model A', value: 245000, color: chartColors.electricBlue },
    { name: 'Model B', value: 112000, color: chartColors.neonPurple }
  ]}
  title="Token Distribution"
/>
```

### BubbleChart
Scatter plots with variable-sized bubbles for multi-dimensional data.
```tsx
<BubbleChart 
  data={[
    { x: 85, y: 120, z: 500, name: 'Agent 1', color: chartColors.electricBlue }
  ]}
  title="Agent Performance"
  xLabel="Efficiency"
  yLabel="Activity"
/>
```

### Sparkline
Tiny inline trend indicators.
```tsx
<Sparkline 
  data={[{ value: 10 }, { value: 20 }, { value: 15 }]}
  height={30}
/>
```

## 🎨 Color Theme

The charts use the retro-futuristic color palette defined in `theme.ts`:

- **Electric Blue**: `#00D9FF` - Primary accent
- **Neon Purple**: `#B026FF` - Secondary accent
- **Cyan Glow**: `#00FFF0` - Tertiary accent
- **Hot Pink**: `#FF006E` - Highlight
- **Warning Orange**: `#FF9500` - Warnings
- **Success Green**: `#00FF88` - Success states
- **Error Red**: `#FF3366` - Errors

## ✨ Effects

All charts feature:
- Smooth gradient fills
- Glow effects on hover
- Animated transitions (1000ms ease-in-out)
- Scanline overlays on containers
- Dark theme optimized
- Responsive sizing

## 🚀 Performance

- Client-side rendering only (`'use client'`)
- SSR warnings are harmless (charts render on client)
- Smooth 60fps animations
- Optimized for large datasets

## 📦 Dependencies

- `recharts` - React charting library
- Installed via: `npm install recharts`

## 🔧 Usage Tips

1. **Wrap in client components** - Charts must be in `'use client'` components
2. **Provide real data** - Replace sample data generators with actual API calls
3. **Customize colors** - Use `color` prop or pass custom colors in data
4. **Responsive sizing** - Charts automatically fill their containers
5. **SSR warnings** - Safe to ignore "width(-1) height(-1)" warnings during build

## 🎯 Dashboard Integration

The main dashboard (`/src/app/page.tsx`) showcases all chart types:
- Top metrics grid with sparklines
- Large area chart for token usage
- Radial progress for system health
- Donut chart for token distribution
- Bar chart for agent comparison
- Multi-line chart for trends
- Bubble chart for performance metrics

All styled with the retro CRT aesthetic including:
- Scanline overlays
- Neon glow effects
- Gradient backgrounds
- Monospace fonts
- Box shadows with color tinting

## 📝 Next Steps

To connect real data:
1. Replace sample data generators in `page.tsx`
2. Create API endpoints to fetch real metrics
3. Update `fetchStats()` to include chart data
4. Consider WebSocket for real-time updates
5. Add data caching for performance

Enjoy the retro-futuristic vibes! 🚀✨
