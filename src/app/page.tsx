'use client';

import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { 
  Users,
  Activity,
  Zap,
  TrendingUp,
  Brain,
  Target,
  RefreshCw,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { 
  AreaChart, 
  RadialProgress, 
  BarChart, 
  LineChart, 
  DonutChart, 
  BubbleChart, 
  Sparkline,
  chartColors 
} from '@/components/charts';

interface MetricTile {
  id: string;
  title: string;
  value: string | number;
  icon: React.ComponentType<any>;
  color: string;
  sparklineData?: Array<{ value: number }>;
  change?: number;
}

interface GatewayStats {
  agents: number;
  sessions: number;
  totalTokens: number;
  inputTokens: number;
  outputTokens: number;
  model: string;
}

function formatTokens(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

const colorStyles: Record<string, { gradient: string; iconBg: string; icon: string; border: string }> = {
  blue: { 
    gradient: 'from-blue-500/20 to-blue-600/5', 
    iconBg: 'bg-blue-500/20', 
    icon: 'text-blue-400', 
    border: 'border-blue-500/30',
  },
  green: { 
    gradient: 'from-green-500/20 to-green-600/5', 
    iconBg: 'bg-green-500/20', 
    icon: 'text-green-400', 
    border: 'border-green-500/30',
  },
  yellow: { 
    gradient: 'from-yellow-500/20 to-yellow-600/5', 
    iconBg: 'bg-yellow-500/20', 
    icon: 'text-yellow-400', 
    border: 'border-yellow-500/30',
  },
  purple: { 
    gradient: 'from-purple-500/20 to-purple-600/5', 
    iconBg: 'bg-purple-500/20', 
    icon: 'text-purple-400', 
    border: 'border-purple-500/30',
  },
  cyan: { 
    gradient: 'from-cyan-500/20 to-cyan-600/5', 
    iconBg: 'bg-cyan-500/20', 
    icon: 'text-cyan-400', 
    border: 'border-cyan-500/30',
  },
  orange: { 
    gradient: 'from-orange-500/20 to-orange-600/5', 
    iconBg: 'bg-orange-500/20', 
    icon: 'text-orange-400', 
    border: 'border-orange-500/30',
  },
};

// Sample data generators (replace with real API data)
const generateTimeSeriesData = (points: number, baseValue: number, variance: number) => {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - i) * 3600000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    value: baseValue + Math.random() * variance - variance / 2,
  }));
};

const generateSparklineData = (points: number) => {
  return Array.from({ length: points }, () => ({
    value: Math.random() * 100,
  }));
};

interface ChartDataState {
  tokenUsageOverTime: Array<{ time: string; value: number }>;
  agentComparison: Array<{ name: string; value: number }>;
  tokenDistribution: Array<{ name: string; value: number; color: string }>;
  trendData: Array<{ time: string; input: number; output: number; cached: number }>;
  agentPerformance: Array<{ x: number; y: number; z: number; name: string }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<GatewayStats | null>(null);
  const [chartData, setChartData] = useState<ChartDataState | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, chartsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/charts'),
      ]);
      
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }
      
      if (chartsRes.ok) {
        const data = await chartsRes.json();
        setChartData(data);
      }
      
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  // Use real data from API or fallback to generated data
  const tokenUsageData = chartData?.tokenUsageOverTime || generateTimeSeriesData(24, 50000, 20000);
  const trendData = chartData?.trendData || generateTimeSeriesData(20, 1000, 500).map((point, i) => ({
    time: point.time,
    input: point.value,
    output: point.value * 0.7,
    cached: point.value * 0.3,
  }));
  
  const agentComparisonData = chartData?.agentComparison || [
    { name: 'Main', value: 156000 },
    { name: 'Sub-agents', value: 89000 },
  ];

  const modelDistributionData = chartData?.tokenDistribution || [
    { name: 'MiniMax M2.5', value: 245000, color: chartColors.electricBlue },
    { name: 'Claude Sonnet', value: 112000, color: chartColors.neonPurple },
  ];

  const multiLineData = trendData;

  const bubbleData = chartData?.agentPerformance?.map(p => ({
    ...p,
    color: chartColors.electricBlue
  })) || [
    { x: 85, y: 120, z: 500, name: 'Main Agent', color: chartColors.electricBlue },
    { x: 65, y: 95, z: 300, name: 'Sub Agent 1', color: chartColors.neonPurple },
  ];

  const tiles: MetricTile[] = [
    { 
      id: 'agents', 
      title: 'Active Agents', 
      value: stats?.agents ?? 0, 
      icon: Users, 
      color: 'blue',
      sparklineData: generateSparklineData(10),
      change: 12,
    },
    { 
      id: 'sessions', 
      title: 'Active Sessions', 
      value: stats?.sessions ?? 0, 
      icon: Activity, 
      color: 'green',
      sparklineData: generateSparklineData(10),
      change: 8,
    },
    { 
      id: 'tokens', 
      title: 'Total Tokens', 
      value: stats ? formatTokens(stats.totalTokens) : '0', 
      icon: Zap, 
      color: 'yellow',
      sparklineData: generateSparklineData(10),
      change: 23,
    },
    { 
      id: 'input-tokens', 
      title: 'Input Tokens', 
      value: stats ? formatTokens(stats.inputTokens) : '0', 
      icon: TrendingUp, 
      color: 'purple',
      sparklineData: generateSparklineData(10),
      change: 15,
    },
    { 
      id: 'output-tokens', 
      title: 'Output Tokens', 
      value: stats ? formatTokens(stats.outputTokens) : '0', 
      icon: Brain, 
      color: 'cyan',
      sparklineData: generateSparklineData(10),
      change: -5,
    },
    { 
      id: 'model', 
      title: 'Active Model', 
      value: stats?.model ?? 'Loading...', 
      icon: Target, 
      color: 'orange',
      sparklineData: generateSparklineData(10),
    },
  ];

  return (
    <div className="p-6 max-w-[1800px] mx-auto">
      {/* Header with CRT-style title */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-4xl font-bold text-white font-mono tracking-wider" style={{
            textShadow: '0 0 10px rgba(0, 217, 255, 0.5), 0 0 20px rgba(0, 217, 255, 0.3)',
          }}>
            ╔═══ TITANHUB // MISSION CONTROL ═══╗
          </h1>
          <p className="text-sm text-[#8888a0] mt-2 font-mono">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} • System Online
          </p>
        </div>
        <button 
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#1a1a24] hover:bg-[#2a2a3a] border border-[#00D9FF]/30 hover:border-[#00D9FF]/50 rounded-xl text-sm text-white transition-all disabled:opacity-50"
          style={{
            boxShadow: '0 0 10px rgba(0, 217, 255, 0.2)',
          }}
        >
          <RefreshCw className={clsx("w-4 h-4", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {/* Top Metrics Grid with Sparklines */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          const style = colorStyles[tile.color];
          return (
            <div
              key={tile.id}
              className={clsx(
                "p-5 rounded-2xl border bg-gradient-to-br hover:scale-[1.02] transition-all duration-200 relative overflow-hidden",
                style.gradient,
                style.border,
              )}
              style={{
                boxShadow: `0 0 20px ${style.border.replace('border-', '').replace('/30', '')}10`,
              }}
            >
              {/* Scanline effect overlay */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{
                backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.1) 0px, transparent 1px, transparent 2px, rgba(255,255,255,0.1) 3px)',
              }} />
              
              {/* Content */}
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <div className={clsx("p-2.5 rounded-xl", style.iconBg)}>
                    <Icon className={clsx("w-5 h-5", style.icon)} />
                  </div>
                  {tile.change !== undefined && (
                    <div className={clsx(
                      "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg",
                      tile.change >= 0 ? "text-green-400 bg-green-500/10" : "text-red-400 bg-red-500/10"
                    )}>
                      {tile.change >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                      {Math.abs(tile.change)}%
                    </div>
                  )}
                </div>

                <p className="text-xs font-medium text-[#8888a0] mb-1 font-mono">{tile.title}</p>
                <p className="text-3xl font-bold text-white mb-2">{tile.value}</p>
                
                {tile.sparklineData && (
                  <Sparkline data={tile.sparklineData} height={30} />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Large Token Usage Area Chart */}
      <div className="mb-6 p-6 rounded-2xl border border-[#00D9FF]/30 bg-gradient-to-br from-[#0D1B2A] to-[#0A0A0F]" style={{
        boxShadow: '0 0 30px rgba(0, 217, 255, 0.1)',
      }}>
        <AreaChart 
          data={tokenUsageData} 
          title="⚡ TOKEN USAGE OVER TIME"
          color="electricBlue"
          height={350}
        />
      </div>

      {/* Middle Row - 3 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Radial Progress - System Health */}
        <div className="p-6 rounded-2xl border border-[#B026FF]/30 bg-gradient-to-br from-[#0D1B2A] to-[#0A0A0F]" style={{
          boxShadow: '0 0 30px rgba(176, 38, 255, 0.1)',
        }}>
          <RadialProgress 
            value={87} 
            title="🎯 SYSTEM HEALTH"
            subtitle="All systems operational"
            color="neonPurple"
            size={220}
          />
        </div>

        {/* Donut Chart - Token Distribution */}
        <div className="p-6 rounded-2xl border border-[#00FFF0]/30 bg-gradient-to-br from-[#0D1B2A] to-[#0A0A0F]" style={{
          boxShadow: '0 0 30px rgba(0, 255, 240, 0.1)',
        }}>
          <DonutChart 
            data={modelDistributionData}
            title="🤖 TOKEN DISTRIBUTION"
            size={280}
            showLegend={false}
          />
        </div>

        {/* Bar Chart - Agent Comparison */}
        <div className="p-6 rounded-2xl border border-[#FF9500]/30 bg-gradient-to-br from-[#0D1B2A] to-[#0A0A0F]" style={{
          boxShadow: '0 0 30px rgba(255, 149, 0, 0.1)',
        }}>
          <BarChart 
            data={agentComparisonData}
            title="👥 AGENT COMPARISON"
            color="hotPink"
            height={250}
          />
        </div>
      </div>

      {/* Bottom Row - Multi-line and Bubble */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Multi-Line Chart */}
        <div className="p-6 rounded-2xl border border-[#00FF88]/30 bg-gradient-to-br from-[#0D1B2A] to-[#0A0A0F]" style={{
          boxShadow: '0 0 30px rgba(0, 255, 136, 0.1)',
        }}>
          <LineChart 
            data={multiLineData}
            lines={[
              { dataKey: 'input', color: chartColors.electricBlue, name: 'Input Tokens' },
              { dataKey: 'output', color: chartColors.neonPurple, name: 'Output Tokens' },
              { dataKey: 'cached', color: chartColors.successGreen, name: 'Cached' },
            ]}
            title="📈 TOKEN TRENDS (Multi-line)"
            height={300}
          />
        </div>

        {/* Bubble Chart */}
        <div className="p-6 rounded-2xl border border-[#FF006E]/30 bg-gradient-to-br from-[#0D1B2A] to-[#0A0A0F]" style={{
          boxShadow: '0 0 30px rgba(255, 0, 110, 0.1)',
        }}>
          <BubbleChart 
            data={bubbleData}
            title="🔮 AGENT PERFORMANCE (Multi-dimensional)"
            xLabel="Efficiency"
            yLabel="Activity"
            height={300}
          />
        </div>
      </div>

      {/* Last Updated with CRT style */}
      <div className="mt-8 text-center">
        <p className="text-xs text-[#8888a0] font-mono" style={{
          textShadow: '0 0 5px rgba(0, 217, 255, 0.3)',
        }}>
          [ LAST UPDATE: {lastUpdate.toLocaleTimeString()} ] • [ AUTO-REFRESH: 30s ] • [ STATUS: ONLINE ]
        </p>
      </div>
    </div>
  );
}
