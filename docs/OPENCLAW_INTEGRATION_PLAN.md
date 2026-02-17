# OpenClaw Gateway Integration Plan for TitanHub

## Overview
This document outlines the plan to integrate OpenClaw gateway data into TitanHub, bringing the gateway dashboard functionality directly into TitanHub pages.

---

## Available Gateway Data

### 1. Gateway Status (`openclaw gateway call status`)
- **Sessions**: Count, recent sessions with tokens, models, age
- **Heartbeat**: Config, agents with heartbeat enabled
- **Channel Summary**: Telegram configuration status
- **Queued System Events**: Recent system events

### 2. Gateway Health (`openclaw gateway call health`)
- **Channels**: Telegram status, bot info, accounts
- **Heartbeat**: Seconds, default agent, agent configs
- **Sessions**: Path, count, recent with timestamps
- **System Status**: OK flag, timestamp

### 3. System Presence (`openclaw gateway call system-presence`)
- **Connected Nodes**: Host, IP, platform, mode, roles
- **Gateway**: Host, IP, platform, device family

### 4. Cron Jobs (`openclaw gateway call cron.list`)
- **Jobs**: ID, name, enabled, schedule, next run, payload

---

## Data Mapping to TitanHub Pages

### Dashboard (Home - `/`)
**Add widgets showing:**
- Active sessions count & status
- System presence (gateway + connected nodes)
- Channel health (Telegram)
- Recent sessions preview

### Agents Page (`/agents`)
**Replace static data with live data:**
- Agent list from `health.agents`
- Each agent's session count
- Heartbeat status (enabled/disabled, interval)
- Session breakdown per agent from `status.sessions.byAgent`

### Sessions Panel (New - `/sessions`)
**Full session management:**
- All sessions from `status.sessions.recent`
- Per-session details:
  - Session ID, key, agent ID
  - Model being used
  - Token usage (input/output/total/remaining/percent)
  - Age/updated timestamp
  - Flags (system, aborted, etc.)
- Filter by agent, status, model

### System Page (New - `/system`)
**Gateway & infrastructure:**
- **Gateway Status**: Host, IP, platform
- **Channels**: Telegram bot info, running status
- **System Presence**: All connected nodes
- **Heartbeat Config**: Interval, default agent

### Cron Jobs Page (New - `/cron`)
**Scheduled tasks:**
- All jobs from `cron.list`
- Job details: name, schedule, next run, enabled status
- Toggle enable/disable (via `cron.enable`/`cron.disable`)

---

## Implementation Approach

### 1. Gateway API Client
Create a utility to call gateway methods from TitanHub:

```typescript
// src/lib/gateway.ts
export async function callGateway(method: string, params = {}) {
  const { execSync } = await import('child_process');
  const result = execSync(
    `openclaw gateway call ${method} --json --params '${JSON.stringify(params)}'`,
    { encoding: 'utf8' }
  );
  return JSON.parse(result);
}
```

### 2. Data Fetching Strategy
- **Server Components**: Fetch data server-side for initial render
- **Client Components**: Use `useEffect` for polling (every 30s)
- **SWR/React Query**: Optional for caching

### 3. New Pages to Create
| Page | Route | Data Sources |
|------|-------|--------------|
| Sessions | `/sessions` | status, health |
| System | `/system` | health, system-presence |
| Cron | `/cron` | cron.list |

### 4. Update Existing Pages
- **Dashboard** (`/`): Add gateway widgets
- **Agents** (`/agents`): Replace static with live data

---

## CLI Commands Reference

```bash
# Get status (sessions, tokens)
openclaw gateway call status --json

# Get health (channels, agents, heartbeat)
openclaw gateway call health --json

# Get connected nodes
openclaw gateway call system-presence --json

# List cron jobs
openclaw gateway call cron.list --json --params '{}'
```

---

## UI Components to Build

### SessionCard
- Shows session key, model, tokens
- Progress bar for context usage
- Age indicator

### AgentCard (enhanced)
- Heartbeat status badge
- Session count
- Link to filtered sessions

### SystemStatus
- Gateway connection indicator
- Channel status icons
- Node list

### CronJobRow
- Name, schedule, next run
- Enable/disable toggle
- Last run info

---

## Next Steps

1. **Create `src/lib/gateway.ts`** - Gateway API client
2. **Create `/sessions` page** - Full session management
3. **Create `/system` page** - Infrastructure dashboard
4. **Create `/cron` page** - Scheduled tasks
5. **Update `/` dashboard** - Add gateway widgets
6. **Update `/agents` page** - Connect to live data
7. **Add to Sidebar** - Sessions, System, Cron links

---

## Notes

- Gateway CLI must be accessible from TitanHub server
- Consider WebSocket for real-time updates (future enhancement)
- Token usage calculation: `(totalTokens / contextTokens) * 100`
- Session age: `Date.now() - updatedAt` (in ms)
