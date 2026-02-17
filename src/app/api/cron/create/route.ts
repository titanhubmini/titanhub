import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { job } = await request.json();
    
    if (!job) {
      return NextResponse.json(
        { error: 'Job configuration required' },
        { status: 400 }
      );
    }
    
    const params = JSON.stringify({ job });
    const escaped = params.replace(/'/g, "'\\''");
    
    const output = execSync(
      `openclaw gateway call cron.add --json --params '${escaped}'`,
      { encoding: 'utf8', timeout: 10000 }
    );
    
    const data = JSON.parse(output);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Failed to create cron job:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create job' },
      { status: 500 }
    );
  }
}
