import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { jobId } = await request.json();
    
    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID required' },
        { status: 400 }
      );
    }
    
    const params = JSON.stringify({ jobId });
    const escaped = params.replace(/'/g, "'\\''");
    
    execSync(
      `openclaw gateway call cron.remove --json --params '${escaped}'`,
      { encoding: 'utf8', timeout: 10000 }
    );
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Failed to delete cron job:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete job' },
      { status: 500 }
    );
  }
}
