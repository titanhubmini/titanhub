'use client';

import { useState, useEffect } from 'react';
import { Terminal, Clock, RefreshCw, Circle, Activity } from 'lucide-react';
import { clsx } from 'clsx';

interface Session {
  key: string;
  agentId: string;
  sessionId: string;
  updatedAt: number;
  age: number;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens: number;
  remainingTokens: number;
  percentUsed: number;
  model: string;
  contextTokens: number;
  flags: string[];
}

function formatAge(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString();
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchSessions = async () => {
    try {
      setError(null);
      const response = await fetch('/api/sessions');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setSessions(data || []);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to fetch sessions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 30000);
    return () => clearInterval(interval);
  }, []);

  const systemSession = sessions.find(s => s.flags?.includes('system'));
  const otherSessions = sessions.filter(s => !s.flags?.includes('system'));

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Sessions</h1>
          <p className="text-sm text-[#8888a0] mt-1">
            Active sessions • {sessions.length} total
            {lastUpdated && (
              <span className="ml-2">• Updated {lastUpdated.toLocaleTimeString()}</span>
            )}
          </p>
        </div>
        <button 
          onClick={fetchSessions}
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

      {/* System Session */}
      {systemSession && (
        <div className="mb-6">
          <h2 className="text-sm font-medium text-[#8888a0] mb-3 flex items-center gap-2">
            <Circle className="w-2 h-2 fill-current text-green-400" />
            Main Agent (System)
          </h2>
          <SessionCard session={systemSession} isSystem />
        </div>
      )}

      {/* Other Sessions */}
      {otherSessions.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-[#8888a0] mb-3 flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            Subagents
          </h2>
          <div className="grid gap-3">
            {otherSessions.map((session) => (
              <SessionCard key={session.sessionId} session={session} />
            ))}
          </div>
        </div>
      )}

      {sessions.length === 0 && !loading && !error && (
        <div className="text-center py-12 text-[#8888a0]">
          <Terminal className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No active sessions</p>
        </div>
      )}
    </div>
  );
}

function SessionCard({ session, isSystem = false }: { session: Session; isSystem?: boolean }) {
  const isActive = session.percentUsed < 100;
  
  return (
    <div className={clsx(
      "bg-[#12121a] border rounded-xl p-4",
      isSystem ? "border-blue-500/30" : "border-[#2a2a3a]"
    )}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={clsx(
            "w-10 h-10 rounded-lg flex items-center justify-center",
            isSystem ? "bg-blue-500/20" : "bg-[#1a1a24]"
          )}>
            <Terminal className={clsx("w-5 h-5", isSystem ? "text-blue-400" : "text-[#8888a0]")} />
          </div>
          <div>
            <h3 className="font-medium text-white">
              {session.key.split(':').pop()?.substring(0, 8) || session.sessionId.substring(0, 8)}
            </h3>
            <p className="text-xs text-[#8888a0]">{session.model}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Activity className={clsx("w-4 h-4", isActive ? "text-green-400" : "text-gray-500")} />
          <span className={clsx("text-xs", isActive ? "text-green-400" : "text-gray-500")}>
            {isActive ? 'Active' : 'Complete'}
          </span>
        </div>
      </div>

      {/* Token Usage */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-[#8888a0]">Context Usage</span>
          <span className="text-white">{session.percentUsed}%</span>
        </div>
        <div className="h-2 bg-[#1a1a24] rounded-full overflow-hidden">
          <div 
            className={clsx(
              "h-full rounded-full transition-all",
              session.percentUsed > 80 ? "bg-red-500" : session.percentUsed > 50 ? "bg-yellow-500" : "bg-green-500"
            )}
            style={{ width: `${Math.min(session.percentUsed, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs mt-1.5 text-[#8888a0]">
          <span>{session.totalTokens.toLocaleString()} used</span>
          <span>{session.remainingTokens.toLocaleString()} remaining</span>
        </div>
      </div>

      {/* Details */}
      <div className="flex items-center gap-4 text-xs text-[#8888a0]">
        {session.inputTokens !== undefined && (
          <span>In: {session.inputTokens.toLocaleString()}</span>
        )}
        {session.outputTokens !== undefined && (
          <span>Out: {session.outputTokens.toLocaleString()}</span>
        )}
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatAge(session.age)}
        </span>
      </div>
    </div>
  );
}
