// TitanHub Chart Theme - Retro-Futuristic CRT Aesthetic
export const chartColors = {
  electricBlue: '#00D9FF',
  neonPurple: '#B026FF',
  cyanGlow: '#00FFF0',
  hotPink: '#FF006E',
  warningOrange: '#FF9500',
  successGreen: '#00FF88',
  errorRed: '#FF3366',
  deepBlack: '#0A0A0F',
  darkNavy: '#0D1B2A',
  spaceGray: '#1B263B',
};

export const gradients = {
  electricBlue: ['#00D9FF', '#0066FF'],
  neonPurple: ['#B026FF', '#6600CC'],
  cyanGlow: ['#00FFF0', '#00CCBB'],
  hotPink: ['#FF006E', '#CC0055'],
  multiColor: ['#00D9FF', '#B026FF', '#00FFF0', '#FF006E', '#FF9500', '#00FF88'],
};

export const chartTheme = {
  grid: {
    stroke: 'rgba(136, 136, 160, 0.1)',
    strokeDasharray: '3 3',
  },
  axis: {
    stroke: 'rgba(136, 136, 160, 0.3)',
    fontSize: 12,
    fontFamily: 'monospace',
    fill: '#8888a0',
  },
  tooltip: {
    contentStyle: {
      backgroundColor: 'rgba(26, 26, 36, 0.95)',
      border: '1px solid rgba(0, 217, 255, 0.3)',
      borderRadius: '8px',
      backdropFilter: 'blur(10px)',
      boxShadow: '0 0 20px rgba(0, 217, 255, 0.2)',
    },
    labelStyle: {
      color: '#ffffff',
      fontWeight: 600,
    },
    itemStyle: {
      color: '#8888a0',
    },
  },
};

export const glowEffect = {
  filter: 'drop-shadow(0 0 8px currentColor)',
};
