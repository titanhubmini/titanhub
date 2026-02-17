import { NextResponse } from 'next/server';
import fs from 'fs';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sessionFile = searchParams.get('file');
  
  if (!sessionFile) {
    return NextResponse.json(
      { error: 'Session file path required' },
      { status: 400 }
    );
  }

  try {
    if (!fs.existsSync(sessionFile)) {
      return NextResponse.json(
        { error: 'Session file not found' },
        { status: 404 }
      );
    }

    // Read first 100 lines (most recent entries)
    const content = fs.readFileSync(sessionFile, 'utf8');
    const lines = content.trim().split('\n').filter(Boolean).slice(-100);
    
    const transcript = lines.map(line => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    }).filter(Boolean);

    return NextResponse.json({ transcript });
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transcript' },
      { status: 500 }
    );
  }
}
