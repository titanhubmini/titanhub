import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
import path from 'path';
import os from 'os';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const output = execSync('openclaw gateway call status --json 2>&1', {
      encoding: 'utf8',
      timeout: 10000,
    });
    
    const data = JSON.parse(output);
    const sessionsObj = data.sessions || {};
    const sessions = sessionsObj.recent || [];
    
    // OpenClaw sessions base path
    const openclawPath = path.join(os.homedir(), '.openclaw', 'agents');
    
    // Build agents list and sessions map
    const agentsMap = new Map<string, any>();
    const sessionsMap: Record<string, any> = {};
    
    sessions.forEach((session: any) => {
      const key = session.key || '';
      const agentId = session.agentId || 'main';
      const sessionId = session.sessionId;
      
      // Construct session file path
      const sessionFile = sessionId 
        ? path.join(openclawPath, agentId, 'sessions', `${sessionId}.jsonl`)
        : undefined;
      
      // Add sessionFile to session object
      sessionsMap[key] = {
        ...session,
        sessionFile
      };
      
      // Extract agent ID from session key (e.g., "agent:main:main" -> "main")
      const parts = key.split(':');
      if (parts.length >= 2 && parts[0] === 'agent') {
        const agentId = parts[1];
        if (!agentsMap.has(agentId)) {
          agentsMap.set(agentId, {
            agentId,
            isDefault: agentId === 'main',
            sessions: {
              path: '',
              count: 0,
              recent: []
            }
          });
        }
      }
    });
    
    const agents = Array.from(agentsMap.values());
    
    return NextResponse.json({
      agents,
      sessions: sessionsMap,
      defaults: data.defaults || {}
    });
  } catch (error) {
    console.error('Failed to fetch agents:', error);
    return NextResponse.json({ agents: [], sessions: {}, defaults: {} }, { status: 200 });
  }
}
