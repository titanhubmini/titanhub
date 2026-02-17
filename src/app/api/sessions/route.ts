import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const output = execSync('openclaw gateway call status --json 2>&1', {
      encoding: 'utf8',
      timeout: 10000,
    });
    
    const data = JSON.parse(output);
    return NextResponse.json(data.sessions || []);
  } catch (error) {
    console.error('Failed to fetch sessions:', error);
    return NextResponse.json([], { status: 200 });
  }
}
