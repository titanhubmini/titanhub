'use client';

import { useState, useEffect, useMemo } from 'react';
import { Plus, UserPlus, MessageSquare, Brain, X, Settings, Circle, RefreshCw, Activity, Check, ChevronRight, FileText, Info, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';

interface Agent {
  agentId: string;
  isDefault?: boolean;
  heartbeat?: {
    enabled: boolean;
    every: string;
    everyMs: number;
    prompt?: string;
    target?: string;
  };
  sessions?: {
    path: string;
    count: number;
    recent: Array<{
      key: string;
      updatedAt: number;
      age: number;
    }>;
  };
}

interface SessionInfo {
  key: string;
  sessionId: string;
  updatedAt: number;
  label?: string;
  spawnedBy?: string;
  channel?: string;
  modelProvider?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  sessionFile?: string;
}

interface SessionTranscript {
  type: string;
  id: string;
  timestamp: string;
  message?: {
    role: string;
    content?: Array<{ type: string; text?: string; thinking?: string }>;
  };
}

const avatarColors = [
  'from-blue-500 to-purple-600',
  'from-green-500 to emerald-600',
  'from-orange-500 to-red-600',
  'from-pink-500 to-rose-600',
  'from-cyan-500 to-blue-600',
];

function getAgentColor(index: number): string {
  return avatarColors[index % avatarColors.length];
}

function formatHeartbeat(interval: string): string {
  return `Every ${interval}`;
}

function formatAge(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function parseSessionKey(key: string): { type: 'main' | 'subagent'; parentId?: string; uuid?: string } {
  const parts = key.split(':');
  if (parts.length === 3 && parts[1] === 'main' && parts[2] === 'main') {
    return { type: 'main' };
  }
  if (parts.length === 4 && parts[1] === 'main' && parts[2] === 'subagent') {
    return { type: 'subagent', parentId: 'agent:main:main', uuid: parts[3] };
  }
  return { type: 'main' };
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [sessionsData, setSessionsData] = useState<Record<string, SessionInfo>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<SessionInfo | null>(null);
  const [transcript, setTranscript] = useState<SessionTranscript[]>([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  
  // Form state
  const [newAgentId, setNewAgentId] = useState('');
  const [newAgentRole, setNewAgentRole] = useState('');
  const [newAgentHeartbeat, setNewAgentHeartbeat] = useState('30m');
  const [agentConfig, setAgentConfig] = useState('');
  const [showConfig, setShowConfig] = useState(false);

  const fetchAgents = async () => {
    try {
      setError(null);
      const response = await fetch('/api/agents', { 
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' }
      });
      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setAgents(data.agents || []);
        setSessionsData(data.sessions || {});
        setLastUpdated(new Date());
      }
    } catch (err) {
      setError('Failed to fetch agents');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh every 10 seconds
  useEffect(() => {
    fetchAgents();
    const interval = setInterval(fetchAgents, 10000);
    return () => clearInterval(interval);
  }, []);

  // Build hierarchical agent list
  const hierarchicalAgents = useMemo(() => {
    const mainAgents: Array<{ agent: Agent; subAgents: SessionInfo[]; color: string; index: number }> = [];
    
    agents.forEach((agent, index) => {
      const subAgents: SessionInfo[] = [];
      
      // Find sub-agents from sessions data
      Object.entries(sessionsData).forEach(([key, session]) => {
        const parsed = parseSessionKey(key);
        if (parsed.type === 'subagent' && parsed.parentId === `agent:${agent.agentId}:main`) {
          subAgents.push(session);
        }
      });
      
      // Sort sub-agents by updatedAt (most recent first)
      subAgents.sort((a, b) => b.updatedAt - a.updatedAt);
      
      mainAgents.push({ agent, subAgents, color: getAgentColor(index), index });
    });
    
    return mainAgents;
  }, [agents, sessionsData]);

  const loadTranscript = async (sessionFile: string) => {
    setTranscriptLoading(true);
    setTranscript([]);
    
    try {
      const response = await fetch(`/api/transcript?file=${encodeURIComponent(sessionFile)}`);
      const data = await response.json();
      if (data.transcript) {
        setTranscript(data.transcript);
      }
    } catch (err) {
      console.error('Failed to load transcript:', err);
      setTranscript([]);
    } finally {
      setTranscriptLoading(false);
    }
  };

  const handleViewLogs = async (session: SessionInfo) => {
    setSelectedSession(session);
    setShowLogsModal(true);
    if (session.sessionFile) {
      await loadTranscript(session.sessionFile);
    }
  };

  const handleViewDetails = (session: SessionInfo) => {
    setSelectedSession(session);
    setShowDetailsModal(true);
  };

  const generateAgentConfig = () => {
    if (!newAgentId.trim()) return;
    
    const config = `agents:
  - agentId: ${newAgentId.trim()}
    isDefault: false
    heartbeat:
      enabled: ${newAgentHeartbeat !== 'disabled'}
      every: "${newAgentHeartbeat}"
      everyMs: ${parseInt(newAgentHeartbeat) * 60 * 1000 || 0}
    role: "${newAgentRole.trim() || newAgentId.trim()}"`;
    
    setAgentConfig(config);
    setShowConfig(true);
  };

  const handleAddAgent = () => {
    generateAgentConfig();
  };

  const resetForm = () => {
    setNewAgentId('');
    setNewAgentRole('');
    setNewAgentHeartbeat('30m');
    setAgentConfig('');
    setShowConfig(false);
    setShowAddModal(false);
  };

  // Count total sub-agents
  const totalSubAgents = Object.keys(sessionsData).filter(key => parseSessionKey(key).type === 'subagent').length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Agents</h1>
          <p className="text-sm text-[#8888a0] mt-1">
            Your AI team • {agents.length} main agents • {totalSubAgents} sub-agents
            {lastUpdated && (
              <span className="ml-2">• Auto-refresh 10s</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={fetchAgents}
            className="flex items-center gap-2 px-3 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-sm text-[#8888a0] transition-colors"
          >
            <RefreshCw className={clsx("w-4 h-4", loading && "animate-spin")} />
            Refresh
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Add Agent
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Agents Grid with Hierarchy */}
      {hierarchicalAgents.length > 0 ? (
        <div className="space-y-6">
          {hierarchicalAgents.map(({ agent, subAgents, color, index }) => (
            <div key={agent.agentId} className="space-y-3">
              {/* Main Agent Card */}
              <AgentCard 
                agent={agent} 
                color={color}
                sessionInfo={sessionsData[`agent:${agent.agentId}:main`]}
                onViewLogs={handleViewLogs}
                onViewDetails={handleViewDetails}
              />
              
              {/* Sub-agents (indented) */}
              {subAgents.length > 0 && (
                <div className="ml-8 pl-4 border-l-2 border-[#2a2a3a] space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#8888a0] mb-2">
                    <ArrowRight className="w-3 h-3" />
                    <span>Sub-agents ({subAgents.length})</span>
                  </div>
                  {subAgents.map((subAgent) => (
                    <SubAgentCard 
                      key={subAgent.key}
                      session={subAgent}
                      color={getAgentColor(index + 1)}
                      onViewLogs={handleViewLogs}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : !loading && (
        <div className="text-center py-12 text-[#8888a0]">
          <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No agents found</p>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-5 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Add Agent</h2>
              <button onClick={resetForm} className="text-[#8888a0] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!showConfig ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[#8888a0] mb-1.5">Agent ID</label>
                  <input 
                    type="text" 
                    placeholder="agent-name"
                    value={newAgentId}
                    onChange={(e) => setNewAgentId(e.target.value)}
                    className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-xs text-[#8888a0] mb-1.5">Role</label>
                  <input 
                    type="text" 
                    placeholder="e.g., Research Assistant"
                    value={newAgentRole}
                    onChange={(e) => setNewAgentRole(e.target.value)}
                    className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#8888a0] mb-1.5">Heartbeat Interval</label>
                  <select 
                    value={newAgentHeartbeat}
                    onChange={(e) => setNewAgentHeartbeat(e.target.value)}
                    className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="15m">15 minutes</option>
                    <option value="30m">30 minutes</option>
                    <option value="1h">1 hour</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>

                <button 
                  onClick={handleAddAgent}
                  disabled={!newAgentId.trim()}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
                >
                  Generate Config
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <div className="flex items-center gap-2 text-green-400 text-sm mb-2">
                    <Check className="w-4 h-4" />
                    Config Generated
                  </div>
                  <p className="text-xs text-[#8888a0]">
                    Copy this config and add it to your gateway config file, then restart the gateway.
                  </p>
                </div>

                <div>
                  <label className="block text-xs text-[#8888a0] mb-1.5">Agent Config</label>
                  <pre className="bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-xs text-green-400 font-mono overflow-x-auto whitespace-pre-wrap">
                    {agentConfig}
                  </pre>
                </div>

                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(agentConfig);
                  }}
                  className="w-full py-2.5 bg-[#1a1a24] hover:bg-[#2a2a3a] border border-[#2a2a3a] text-white font-medium rounded-lg transition-colors"
                >
                  Copy to Clipboard
                </button>

                <button 
                  onClick={resetForm}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View Logs Modal */}
      {showLogsModal && selectedSession && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-5 w-full max-w-4xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Session Transcript</h2>
                <p className="text-xs text-[#8888a0] mt-1">
                  {selectedSession.label || selectedSession.key} • {selectedSession.sessionId?.slice(0, 8)}...
                </p>
              </div>
              <button onClick={() => setShowLogsModal(false)} className="text-[#8888a0] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#1a1a24] rounded-lg p-4 space-y-3">
              {transcriptLoading ? (
                <div className="text-center py-8 text-[#8888a0]">
                  <RefreshCw className="w-6 h-6 mx-auto animate-spin" />
                  <p className="mt-2">Loading transcript...</p>
                </div>
              ) : transcript.length > 0 ? (
                transcript.map((entry, idx) => (
                  <div 
                    key={entry.id || idx} 
                    className={clsx(
                      "p-3 rounded-lg text-sm",
                      entry.message?.role === 'user' 
                        ? "bg-blue-600/20 border border-blue-500/30 ml-8" 
                        : entry.message?.role === 'assistant'
                        ? "bg-[#2a2a3a] mr-8"
                        : "bg-[#2a2a3a]"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={clsx(
                        "text-xs font-medium",
                        entry.message?.role === 'user' ? "text-blue-400" :
                        entry.message?.role === 'assistant' ? "text-purple-400" :
                        "text-[#8888a0]"
                      )}>
                        {entry.message?.role || entry.type}
                      </span>
                      <span className="text-xs text-[#8888a0]">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    {entry.message?.content?.map((content, cidx) => (
                      <div key={cidx}>
                        {content.thinking && (
                          <details className="mb-2">
                            <summary className="text-xs text-[#8888a0] cursor-pointer hover:text-white">
                              Show thinking
                            </summary>
                            <p className="text-xs text-yellow-400/80 mt-1 pl-2 border-l border-yellow-500/30">
                              {content.thinking.slice(0, 200)}...
                            </p>
                          </details>
                        )}
                        {content.text && (
                          <p className="text-[#f0f0f5] whitespace-pre-wrap">
                            {content.text.slice(0, 500)}{content.text.length > 500 ? '...' : ''}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-[#8888a0]">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No transcript available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedSession && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-5 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Info className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white">Agent Details</h2>
                  <p className="text-xs text-[#8888a0]">
                    {selectedSession.label || selectedSession.key}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowDetailsModal(false)} className="text-[#8888a0] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Session ID</p>
                  <p className="text-sm text-white font-mono truncate">{selectedSession.sessionId || 'N/A'}</p>
                </div>
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Last Updated</p>
                  <p className="text-sm text-white">
                    {selectedSession.updatedAt ? formatAge(Date.now() - selectedSession.updatedAt) : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="bg-[#1a1a24] rounded-lg p-3">
                <p className="text-xs text-[#8888a0]">Spawned By</p>
                <p className="text-sm text-white">{selectedSession.spawnedBy || 'Main agent'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Model</p>
                  <p className="text-sm text-white">{selectedSession.model || 'N/A'}</p>
                </div>
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Provider</p>
                  <p className="text-sm text-white">{selectedSession.modelProvider || 'N/A'}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Input</p>
                  <p className="text-sm text-white">{selectedSession.inputTokens?.toLocaleString() || 0}</p>
                </div>
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Output</p>
                  <p className="text-sm text-white">{selectedSession.outputTokens?.toLocaleString() || 0}</p>
                </div>
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Total</p>
                  <p className="text-sm text-white">{selectedSession.totalTokens?.toLocaleString() || 0}</p>
                </div>
              </div>

              <div className="bg-[#1a1a24] rounded-lg p-3">
                <p className="text-xs text-[#8888a0]">Channel</p>
                <p className="text-sm text-white">{selectedSession.channel || 'N/A'}</p>
              </div>

              {selectedSession.sessionFile && (
                <div className="bg-[#1a1a24] rounded-lg p-3">
                  <p className="text-xs text-[#8888a0]">Session File</p>
                  <p className="text-xs text-white font-mono truncate">{selectedSession.sessionFile}</p>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <button 
                onClick={() => {
                  setShowDetailsModal(false);
                  if (selectedSession.sessionFile) {
                    loadTranscript(selectedSession.sessionFile);
                    setShowLogsModal(true);
                  }
                }}
                disabled={!selectedSession.sessionFile}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                View Logs
              </button>
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="flex-1 py-2.5 bg-[#1a1a24] hover:bg-[#2a2a3a] border border-[#2a2a3a] text-white font-medium rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AgentCard({ 
  agent, 
  color, 
  sessionInfo, 
  onViewLogs, 
  onViewDetails 
}: { 
  agent: Agent; 
  color: string;
  sessionInfo?: SessionInfo;
  onViewLogs: (session: SessionInfo) => void;
  onViewDetails: (session: SessionInfo) => void;
}) {
  const isOnline = agent.sessions && agent.sessions.count > 0;
  const sessionCount = agent.sessions?.count || 0;
  
  // Get the main session info
  const mainSession: SessionInfo = sessionInfo || {
    key: `agent:${agent.agentId}:main`,
    sessionId: '',
    updatedAt: 0,
  };

  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4 hover:border-[#3a3a4a] transition-all">
      {/* Status & Badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {agent.isDefault && (
            <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
              Default
            </span>
          )}
          {agent.heartbeat?.enabled && (
            <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full flex items-center gap-1">
              <Activity className="w-3 h-3" />
              Active
            </span>
          )}
        </div>
        <Circle 
          className={clsx(
            "w-2.5 h-2.5 fill-current",
            isOnline ? "text-green-400" : "text-gray-500"
          )} 
        />
 "text-gray-      </div>

      {/* Avatar & Name */}
      <div className="flex items-center gap-3 mb-3">
        <div className={clsx(
          "w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center",
          color
        )}>
          <span className="text-xl font-bold text-white">
            {agent.agentId.charAt(0).toUpperCase()}
          </span>
        </div>
        <div>
          <h3 className="font-semibold text-white">{agent.agentId}</h3>
          <p className="text-xs text-[#8888a0]">
            {isOnline ? 'Online' : 'Idle'}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-[#1a1a24] rounded-lg p-2">
          <p className="text-xs text-[#8888a0]">Sessions</p>
          <p className="text-lg font-semibold text-white">{sessionCount}</p>
        </div>
        <div className="bg-[#1a1a24] rounded-lg p-2">
          <p className="text-xs text-[#8888a0]">Heartbeat</p>
          <p className="text-sm font-medium text-white">
            {agent.heartbeat?.enabled ? agent.heartbeat.every : 'Off'}
          </p>
        </div>
      </div>

      {/* Heartbeat Info */}
      {agent.heartbeat?.enabled && (
        <div className="mb-3 p-2 bg-[#1a1a24] rounded-lg">
          <p className="text-xs text-[#8888a0]">
            {formatHeartbeat(agent.heartbeat.every)}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-3 border-t border-[#2a2a3a]">
        <button 
          onClick={() => onViewLogs(mainSession)}
          className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-sm text-[#8888a0] transition-colors"
        >
          <FileText className="w-4 h-4" />
          View Logs
        </button>
        <button 
          onClick={() => onViewDetails(mainSession)}
          className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-sm text-[#8888a0] transition-colors"
        >
          <Info className="w-4 h-4" />
          Details
        </button>
        <button className="p-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-[#8888a0] transition-colors">
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function SubAgentCard({ 
  session, 
  color, 
  onViewLogs, 
  onViewDetails 
}: { 
  session: SessionInfo;
  color: string;
  onViewLogs: (session: SessionInfo) => void;
  onViewDetails: (session: SessionInfo) => void;
}) {
  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-3 hover:border-[#3a3a4a] transition-all">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={clsx(
            "w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center",
            color
          )}>
            <span className="text-sm font-bold text-white">
              {session.label?.charAt(0).toUpperCase() || 'S'}
            </span>
          </div>
          <div>
            <h4 className="font-medium text-white text-sm">
              {session.label || session.key.split(':').pop()?.slice(0, 8)}
            </h4>
            <p className="text-xs text-[#8888a0]">
              {session.model || 'Unknown model'} • {formatAge(Date.now() - session.updatedAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => onViewLogs(session)}
            className="p-2 hover:bg-[#2a2a3a] rounded-lg text-[#8888a0] transition-colors"
            title="View Logs"
          >
            <FileText className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onViewDetails(session)}
            className="p-2 hover:bg-[#2a2a3a] rounded-lg text-[#8888a0] transition-colors"
            title="Details"
          >
            <Info className="w-4 h-4" />
          </button>
          <ChevronRight className="w-4 h-4 text-[#8888a0]" />
        </div>
      </div>
    </div>
  );
}
