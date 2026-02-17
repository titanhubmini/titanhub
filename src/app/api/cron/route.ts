import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const output = execSync('openclaw gateway call cron.list --json 2>&1', {
      encoding: 'utf8',
      timeout: 10000,
    });
    
    const data = JSON.parse(output);
    return NextResponse.json(data.jobs || []);
  } catch (error) {
    console.error('Failed to fetch cron jobs:', error);
    return NextResponse.json([], { status: 200 });
  }
}
