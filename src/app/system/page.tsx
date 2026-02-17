'use client';

import { useState, useEffect } from 'react';
import { 
  Server, 
  Wifi, 
  RefreshCw, 
  Circle, 
  Bot, 
  HardDrive,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { clsx } from 'clsx';

interface NodePresence {
  host: string;
  ip?: string;
  platform: string;
  mode: string;
  roles?: string[];
  text: string;
  ts: number;
}

interface ChannelStatus {
  configured: boolean;
  running: boolean;
  mode: string | null;
  lastProbeAt?: number;
  probe?: {
    ok: boolean;
    bot?: {
      id: number;
      username: string;
    };
  };
  accounts?: Record<string, ChannelStatus>;
}

export default function SystemPage() {
  const [presence, setPresence] = useState<NodePresence[]>([]);
  const [channels, setChannels] = useState<Record<string, ChannelStatus>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = async () => {
    try {
      setError(null);
      const response = await fetch('/api/system');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();

      const presenceData = { nodes: data.nodes || [] };
      const healthData = { channels: data.channels || {} };

      setPresence(Array.isArray(presenceData) ? presenceData : []);
      setChannels(healthData.channels || {});
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to fetch system data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const gatewayNode = presence.find(p => p.mode === 'gateway');
  const connectedNodes = presence.filter(p => p.mode !== 'gateway');

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">System</h1>
          <p className="text-sm text-[#8888a0] mt-1">
            Infrastructure & connectivity
            {lastUpdated && (
              <span className="ml-2">• Updated {lastUpdated.toLocaleTimeString()}</span>
            )}
          </p>
        </div>
        <button 
          onClick={fetchData}
          className="flex items-center gap-2 px-3 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-sm text-[#8888a0] transition-colors"
        >
          <RefreshCw className={clsx("w-4 h-4", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-6">
        {/* Gateway Status */}
        <section>
          <h2 className="text-sm font-medium text-[#8888a0] mb-3 flex items-center gap-2">
            <Server className="w-4 h-4" />
            Gateway
          </h2>
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
            {gatewayNode ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-[#8888a0] mb-1">Host</p>
                  <p className="text-sm text-white font-medium">{gatewayNode.host}</p>
                </div>
                {gatewayNode.ip && (
                  <div>
                    <p className="text-xs text-[#8888a0] mb-1">IP Address</p>
                    <p className="text-sm text-white font-mono">{gatewayNode.ip}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-[#8888a0] mb-1">Platform</p>
                  <p className="text-sm text-white">{gatewayNode.platform}</p>
                </div>
                <div>
                  <p className="text-xs text-[#8888a0] mb-1">Status</p>
                  <p className="text-sm text-green-400 flex items-center gap-1">
                    <Circle className="w-2 h-2 fill-current" />
                    Online
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[#8888a0]">Gateway information unavailable</p>
            )}
          </div>
        </section>

        {/* Channels */}
        <section>
          <h2 className="text-sm font-medium text-[#8888a0] mb-3 flex items-center gap-2">
            <Wifi className="w-4 h-4" />
            Channels
          </h2>
          <div className="grid gap-3">
            {Object.entries(channels).map(([name, channel]) => (
              <div 
                key={name}
                className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Bot className="w-5 h-5 text-[#8888a0]" />
                    <div>
                      <h3 className="text-sm font-medium text-white capitalize">{name}</h3>
                      {channel.probe?.bot && (
                        <p className="text-xs text-[#8888a0]">
                          @{channel.probe.bot.username}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {channel.configured ? (
                      <span className="flex items-center gap-1 text-xs text-green-400">
                        <CheckCircle className="w-3 h-3" />
                        Configured
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <XCircle className="w-3 h-3" />
                        Not configured
                      </span>
                    )}
                    {channel.running ? (
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                        Running
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-500/20 text-gray-400 text-xs rounded-full">
                        Stopped
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Connected Nodes */}
        {connectedNodes.length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-[#8888a0] mb-3 flex items-center gap-2">
              <HardDrive className="w-4 h-4" />
              Connected Nodes
            </h2>
            <div className="grid gap-3">
              {connectedNodes.map((node, i) => (
                <div 
                  key={i}
                  className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#1a1a24] flex items-center justify-center">
                        <HardDrive className="w-5 h-5 text-[#8888a0]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-white">{node.host}</h3>
                        <p className="text-xs text-[#8888a0]">{node.mode} • {node.platform}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {node.roles?.map(role => (
                        <span 
                          key={role}
                          className="px-2 py-1 bg-purple-500/20 text-purple-400 text-xs rounded-full"
                        >
                          {role}
                        </span>
                      ))}
                      <span className="flex items-center gap-1 text-xs text-green-400">
                        <Circle className="w-2 h-2 fill-current" />
                        Connected
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
