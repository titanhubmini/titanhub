import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [healthOutput, presenceOutput] = await Promise.all([
      new Promise<string>((resolve) => {
        try {
          resolve(execSync('openclaw gateway call health --json 2>&1', {
            encoding: 'utf8',
            timeout: 10000,
          }));
        } catch (e) {
          resolve('{}');
        }
      }),
      new Promise<string>((resolve) => {
        try {
          resolve(execSync('openclaw gateway call system-presence --json 2>&1', {
            encoding: 'utf8',
            timeout: 10000,
          }));
        } catch (e) {
          resolve('{}');
        }
      }),
    ]);
    
    const health = JSON.parse(healthOutput);
    const presence = JSON.parse(presenceOutput);
    
    return NextResponse.json({
      gateway: health.gateway || {},
      channels: health.channels || {},
      nodes: presence.nodes || [],
      agents: health.agents || [],
    });
  } catch (error) {
    console.error('Failed to fetch system data:', error);
    return NextResponse.json({
      gateway: {},
      channels: {},
      nodes: [],
      agents: [],
    }, { status: 200 });
  }
}
