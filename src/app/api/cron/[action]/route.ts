import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  
  try {
    const { jobId } = await request.json();
    
    if (!['enable', 'disable'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }
    
    const method = `cron.${action}`;
    execSync(
      `openclaw gateway call ${method} --json --params '{"jobId": "${jobId}"}'`,
      { encoding: 'utf8', timeout: 10000 }
    );
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Failed to ${action} cron job:`, error);
    return NextResponse.json(
      { error: 'Failed to toggle job' },
      { status: 500 }
    );
  }
}
