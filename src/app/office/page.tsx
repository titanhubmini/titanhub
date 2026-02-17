'use client';

import { useState } from 'react';
import { MessageSquare, Clock, Zap, Activity, Brain } from 'lucide-react';
import { clsx } from 'clsx';

interface AgentInOffice {
  id: string;
  name: string;
  x: number;
  y: number;
  status: 'working' | 'chatting' | 'idle';
  avatarColor: string;
}

const officeAgents: AgentInOffice[] = [
  { id: '1', name: 'Titan', x: 50, y: 20, status: 'working', avatarColor: 'from-blue-500 to-purple-600' },
  { id: '2', name: 'Codex', x: 25, y: 55, status: 'working', avatarColor: 'from-green-500 to-emerald-600' },
  { id: '3', name: 'Research', x: 75, y: 55, status: 'idle', avatarColor: 'from-orange-500 to-red-600' },
];

const statusLabels: Record<string, string> = {
  working: 'Working',
  chatting: 'Chatting',
  idle: 'Idle',
};

const statusDotColors: Record<string, string> = {
  working: 'bg-green-400',
  chatting: 'bg-blue-400',
  idle: 'bg-yellow-400',
};

export default function OfficePage() {
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);
  const [hoveredDesk, setHoveredDesk] = useState<string | null>(null);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-white">The Office</h1>
        <p className="text-sm text-[#8888a0] mt-1">Live workspace</p>
      </div>

      {/* Status Legend */}
      <div className="flex items-center gap-4 mb-4">
        {Object.entries(statusLabels).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs text-[#8888a0]">
            <div className={clsx("w-2 h-2 rounded-full", statusDotColors[key])}></div>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Office Grid */}
      <div className="relative bg-[#12121a] border border-[#2a2a3a] rounded-2xl overflow-hidden" style={{ height: '400px' }}>
        {/* Floor Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="w-full h-full" style={{
            backgroundImage: `radial-gradient(circle, #4ade80 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}></div>
        </div>

        {/* Titan's Big Desk (Top Center) */}
        <div 
          className="absolute cursor-pointer"
          style={{ left: '30%', top: '8%', width: '40%', height: '12%' }}
          onMouseEnter={() => setHoveredDesk('titan')}
          onMouseLeave={() => setHoveredDesk(null)}
        >
          <div className="w-full h-full bg-gradient-to-br from-blue-600/20 to-purple-600/10 border border-blue-500/30 rounded-lg flex items-center justify-center">
            <span className="text-xs text-blue-400 font-medium">Titan's Desk</span>
          </div>
          
          {hoveredDesk === 'titan' && (
            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-3 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg shadow-xl z-10 w-48">
              <h4 className="text-sm font-medium text-white mb-2">Titan's Stats</h4>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-[#8888a0]">
                  <span>Active Tasks</span>
                  <span className="text-white">8</span>
                </div>
                <div className="flex justify-between text-[#8888a0]">
                  <span>Tokens Today</span>
                  <span className="text-white">12.4K</span>
                </div>
                <div className="flex justify-between text-[#8888a0]">
                  <span>Uptime</span>
                  <span className="text-green-400">99.8%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Other Desks */}
        <div className="absolute bg-[#1a1a24] border border-[#2a2a3a] rounded-lg flex items-center justify-center text-xs text-[#8888a0]" style={{ left: '8%', top: '45%', width: '18%', height: '8%' }}>
          Codex's Desk
        </div>
        <div className="absolute bg-[#1a1a24] border border-[#2a2a3a] rounded-lg flex items-center justify-center text-xs text-[#8888a0]" style={{ left: '58%', top: '50%', width: '18%', height: '8%' }}>
          Research's Desk
        </div>

        {/* Conference Table */}
        <div className="absolute bg-[#1a1a24]/50 border border-[#2a2a3a] rounded-lg flex items-center justify-center text-xs text-[#8888a0]" style={{ left: '30%', top: '72%', width: '40%', height: '12%' }}>
          Conference Table
        </div>

        {/* Water Cooler */}
        <div className="absolute" style={{ left: '88%', top: '25%' }}>
          <div className="w-6 h-10 bg-blue-900/50 rounded-t-md border border-blue-800 flex items-center justify-center">
            <div className="w-3 h-3 bg-blue-500/50 rounded-full"></div>
          </div>
        </div>

        {/* Plants */}
        <div className="absolute w-5 h-5 bg-green-900/50 rounded-full" style={{ left: '3%', top: '15%' }}></div>
        <div className="absolute w-5 h-5 bg-green-900/50 rounded-full" style={{ left: '92%', top: '65%' }}></div>

        {/* Agents */}
        {officeAgents.map((agent) => (
          <div
            key={agent.id}
            className="absolute cursor-pointer transition-transform hover:scale-110"
            style={{ left: `${agent.x}%`, top: `${agent.y}%` }}
            onMouseEnter={() => setHoveredAgent(agent.id)}
            onMouseLeave={() => setHoveredAgent(null)}
          >
            <div className={clsx(
              "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-lg",
              agent.avatarColor
            )}>
              <span className="text-lg font-bold text-white">{agent.name.charAt(0)}</span>
            </div>
            
            {/* Status Dot */}
            <div className={clsx(
              "absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-[#12121a]",
              statusDotColors[agent.status]
            )}></div>

            {/* Name */}
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span className="text-xs text-[#8888a0]">{agent.name}</span>
            </div>

            {/* Hover Card */}
            {hoveredAgent === agent.id && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-2.5 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg shadow-xl z-10 w-36">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-white">{agent.name}</span>
                  <span className="text-xs text-[#8888a0] capitalize">{statusLabels[agent.status]}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-[#8888a0]">
                  <MessageSquare className="w-3 h-3" />
                  <span>Click to chat</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mt-4">
        {[
          { icon: Clock, label: 'Office Time', value: '10:34 AM' },
          { icon: Zap, label: 'Activity', value: '234 events' },
          { icon: Brain, label: 'Memory', value: '12.4K tokens' },
          { icon: Activity, label: 'Health', value: '99.8%' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-3 flex items-center gap-2.5">
              <Icon className="w-4 h-4 text-[#8888a0]" />
              <div>
                <p className="text-xs text-[#8888a0]">{stat.label}</p>
                <p className="text-sm font-medium text-white">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}