import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { jobId, patch } = await request.json();
    
    if (!jobId || !patch) {
      return NextResponse.json(
        { error: 'Job ID and patch required' },
        { status: 400 }
      );
    }
    
    const params = JSON.stringify({ jobId, patch });
    const escaped = params.replace(/'/g, "'\\''");
    
    const output = execSync(
      `openclaw gateway call cron.update --json --params '${escaped}'`,
      { encoding: 'utf8', timeout: 10000 }
    );
    
    const data = JSON.parse(output);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Failed to update cron job:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update job' },
      { status: 500 }
    );
  }
}
