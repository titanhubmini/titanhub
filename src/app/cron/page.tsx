'use client';

import { useState, useEffect } from 'react';
import { 
  Calendar, 
  RefreshCw, 
  Clock, 
  Play, 
  Pause,
  Plus,
  Edit,
  Trash2,
  X
} from 'lucide-react';
import { clsx } from 'clsx';

interface CronJob {
  id: string;
  agentId: string;
  name: string;
  enabled: boolean;
  schedule: {
    kind: string;
    expr?: string;
    tz?: string;
    at?: string;
    everyMs?: number;
  };
  payload: {
    kind: string;
    text?: string;
    message?: string;
  };
  state: {
    nextRunAtMs: number;
  };
}

interface JobFormData {
  name: string;
  scheduleKind: 'cron' | 'at' | 'every';
  cronExpr: string;
  cronTz: string;
  atTime: string;
  everyMinutes: string;
  payloadKind: 'systemEvent' | 'agentTurn';
  payloadText: string;
  enabled: boolean;
}

function formatNextRun(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  
  if (diff < 0) return 'Overdue';
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 24) return `In ${hours}h`;
  
  const days = Math.floor(hours / 24);
  return `In ${days}d`;
}

export default function CronPage() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState<CronJob | null>(null);

  const fetchJobs = async () => {
    try {
      setError(null);
      const response = await fetch('/api/cron');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setJobs(data || []);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to fetch cron jobs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateJob = () => {
    setEditingJob(null);
    setShowModal(true);
  };

  const handleEditJob = (job: CronJob) => {
    setEditingJob(job);
    setShowModal(true);
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this cron job?')) return;
    
    try {
      const response = await fetch('/api/cron/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
      if (response.ok) {
        fetchJobs();
      }
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingJob(null);
    fetchJobs();
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Cron Jobs</h1>
          <p className="text-sm text-[#8888a0] mt-1">
            Scheduled tasks • {jobs.length} jobs
            {lastUpdated && (
              <span className="ml-2">• Updated {lastUpdated.toLocaleTimeString()}</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchJobs}
            className="flex items-center gap-2 px-3 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-sm text-[#8888a0] transition-colors"
          >
            <RefreshCw className={clsx("w-4 h-4", loading && "animate-spin")} />
            Refresh
          </button>
          <button 
            onClick={handleCreateJob}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-sm text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Job
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Jobs List */}
      {jobs.length > 0 ? (
        <div className="space-y-3">
          {jobs.map((job) => (
            <CronJobCard 
              key={job.id} 
              job={job} 
              onUpdate={fetchJobs}
              onEdit={() => handleEditJob(job)}
              onDelete={() => handleDeleteJob(job.id)}
            />
          ))}
        </div>
      ) : !loading && (
        <div className="text-center py-12 text-[#8888a0]">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No scheduled jobs</p>
          <button 
            onClick={handleCreateJob}
            className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-sm text-white transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Your First Job
          </button>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <CronJobModal 
          job={editingJob}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

function CronJobCard({ 
  job, 
  onUpdate, 
  onEdit, 
  onDelete 
}: { 
  job: CronJob; 
  onUpdate: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [toggling, setToggling] = useState(false);

  const toggleJob = async () => {
    setToggling(true);
    try {
      const method = job.enabled ? 'disable' : 'enable';
      const response = await fetch(`/api/cron/${method}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id }),
      });
      if (response.ok) {
        onUpdate();
      }
    } catch (err) {
      console.error('Failed to toggle job:', err);
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4 hover:border-[#3a3a4a] transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className={clsx(
            "w-10 h-10 rounded-lg flex items-center justify-center",
            job.enabled ? "bg-green-500/20" : "bg-gray-500/20"
          )}>
            <Calendar className={clsx("w-5 h-5", job.enabled ? "text-green-400" : "text-gray-400")} />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">{job.name}</h3>
            <p className="text-xs text-[#8888a0] mt-0.5">
              {job.payload.kind === 'systemEvent' ? 'System Event' : 'Agent Turn'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={onEdit}
            className="p-2 rounded-lg bg-[#1a1a24] hover:bg-[#2a2a3a] text-[#8888a0] hover:text-white transition-colors"
            title="Edit"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={toggleJob}
            disabled={toggling}
            className={clsx(
              "p-2 rounded-lg transition-colors",
              job.enabled 
                ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30" 
                : "bg-green-500/20 text-green-400 hover:bg-green-500/30",
              toggling && "opacity-50 cursor-not-allowed"
            )}
            title={job.enabled ? 'Disable' : 'Enable'}
          >
            {job.enabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={onDelete}
            className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Schedule */}
      <div className="mt-4 pt-4 border-t border-[#2a2a3a]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-xs text-[#8888a0] mb-0.5">Schedule</p>
              <p className="text-sm text-white font-mono">
                {job.schedule.kind === 'cron' && job.schedule.expr}
                {job.schedule.kind === 'at' && new Date(job.schedule.at!).toLocaleString()}
                {job.schedule.kind === 'every' && `Every ${job.schedule.everyMs! / 60000} min`}
              </p>
            </div>
            {job.schedule.tz && (
              <div>
                <p className="text-xs text-[#8888a0] mb-0.5">Timezone</p>
                <p className="text-sm text-white">{job.schedule.tz}</p>
              </div>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-[#8888a0] mb-0.5">Next Run</p>
            <p className={clsx(
              "text-sm font-medium flex items-center gap-1",
              job.state.nextRunAtMs < Date.now() ? "text-red-400" : "text-green-400"
            )}>
              <Clock className="w-3 h-3" />
              {formatNextRun(job.state.nextRunAtMs)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CronJobModal({ 
  job, 
  onClose 
}: { 
  job: CronJob | null; 
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<JobFormData>({
    name: job?.name || '',
    scheduleKind: (job?.schedule.kind as 'cron' | 'at' | 'every') || 'cron',
    cronExpr: job?.schedule.expr || '0 8 * * *',
    cronTz: job?.schedule.tz || 'America/New_York',
    atTime: job?.schedule.at || new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    everyMinutes: job?.schedule.everyMs ? String(job.schedule.everyMs / 60000) : '60',
    payloadKind: (job?.payload.kind as 'systemEvent' | 'agentTurn') || 'systemEvent',
    payloadText: job?.payload.text || job?.payload.message || '',
    enabled: job?.enabled ?? true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload: any = {
        job: {
          name: formData.name,
          sessionTarget: formData.payloadKind === 'systemEvent' ? 'main' : 'isolated',
          enabled: formData.enabled,
          schedule: {} as any,
          payload: {} as any,
        }
      };

      // Build schedule
      if (formData.scheduleKind === 'cron') {
        payload.job.schedule = {
          kind: 'cron',
          expr: formData.cronExpr,
          tz: formData.cronTz,
        };
      } else if (formData.scheduleKind === 'at') {
        payload.job.schedule = {
          kind: 'at',
          at: new Date(formData.atTime).toISOString(),
        };
      } else if (formData.scheduleKind === 'every') {
        payload.job.schedule = {
          kind: 'every',
          everyMs: parseInt(formData.everyMinutes) * 60000,
        };
      }

      // Build payload
      if (formData.payloadKind === 'systemEvent') {
        payload.job.payload = {
          kind: 'systemEvent',
          text: formData.payloadText,
        };
      } else {
        payload.job.payload = {
          kind: 'agentTurn',
          message: formData.payloadText,
        };
      }

      const url = job ? '/api/cron/update' : '/api/cron/create';
      if (job) {
        payload.jobId = job.id;
        payload.patch = payload.job;
        delete payload.job;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save job');
      }

      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save job');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#2a2a3a]">
          <h2 className="text-xl font-semibold text-white">
            {job ? 'Edit Cron Job' : 'Create Cron Job'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#1a1a24] rounded-lg text-[#8888a0] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Job Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder="Daily Morning Briefing"
            />
          </div>

          {/* Schedule Type */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Schedule Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['cron', 'at', 'every'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, scheduleKind: type as any })}
                  className={clsx(
                    "px-4 py-2 rounded-lg text-sm transition-colors",
                    formData.scheduleKind === type
                      ? "bg-blue-500 text-white"
                      : "bg-[#1a1a24] text-[#8888a0] hover:bg-[#2a2a3a]"
                  )}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule Config */}
          {formData.scheduleKind === 'cron' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Cron Expression
                </label>
                <input
                  type="text"
                  required
                  value={formData.cronExpr}
                  onChange={(e) => setFormData({ ...formData, cronExpr: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg text-white font-mono focus:outline-none focus:border-blue-500"
                  placeholder="0 8 * * *"
                />
                <p className="text-xs text-[#8888a0] mt-1">
                  e.g., "0 8 * * *" = 8:00 AM daily
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Timezone
                </label>
                <input
                  type="text"
                  required
                  value={formData.cronTz}
                  onChange={(e) => setFormData({ ...formData, cronTz: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  placeholder="America/New_York"
                />
              </div>
            </div>
          )}

          {formData.scheduleKind === 'at' && (
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Run At (Date & Time)
              </label>
              <input
                type="datetime-local"
                required
                value={formData.atTime}
                onChange={(e) => setFormData({ ...formData, atTime: e.target.value })}
                className="w-full px-3 py-2 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {formData.scheduleKind === 'every' && (
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Interval (Minutes)
              </label>
              <input
                type="number"
                required
                min="1"
                value={formData.everyMinutes}
                onChange={(e) => setFormData({ ...formData, everyMinutes: e.target.value })}
                className="w-full px-3 py-2 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg text-white focus:outline-none focus:border-blue-500"
                placeholder="60"
              />
              <p className="text-xs text-[#8888a0] mt-1">
                Run every N minutes
              </p>
            </div>
          )}

          {/* Payload Type */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Action Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['systemEvent', 'agentTurn'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, payloadKind: type as any })}
                  className={clsx(
                    "px-4 py-2 rounded-lg text-sm transition-colors",
                    formData.payloadKind === type
                      ? "bg-blue-500 text-white"
                      : "bg-[#1a1a24] text-[#8888a0] hover:bg-[#2a2a3a]"
                  )}
                >
                  {type === 'systemEvent' ? 'System Event (Main)' : 'Agent Turn (Isolated)'}
                </button>
              ))}
            </div>
          </div>

          {/* Payload Text */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              {formData.payloadKind === 'systemEvent' ? 'Event Text' : 'Agent Message'}
            </label>
            <textarea
              required
              rows={4}
              value={formData.payloadText}
              onChange={(e) => setFormData({ ...formData, payloadText: e.target.value })}
              className="w-full px-3 py-2 bg-[#1a1a24] border border-[#2a2a3a] rounded-lg text-white focus:outline-none focus:border-blue-500"
              placeholder={
                formData.payloadKind === 'systemEvent'
                  ? 'Read HEARTBEAT.md...'
                  : 'Generate daily briefing...'
              }
            />
          </div>

          {/* Enabled Toggle */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-white">
              Start Enabled
            </label>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, enabled: !formData.enabled })}
              className={clsx(
                "relative w-12 h-6 rounded-full transition-colors",
                formData.enabled ? "bg-green-500" : "bg-gray-600"
              )}
            >
              <span
                className={clsx(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-transform",
                  formData.enabled ? "left-7" : "left-1"
                )}
              />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2a2a3a]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-sm text-[#8888a0] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-sm text-white transition-colors disabled:opacity-50"
            >
              {submitting ? 'Saving...' : job ? 'Update Job' : 'Create Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
