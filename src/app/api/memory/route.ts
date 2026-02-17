import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';

export const dynamic = 'force-dynamic';

const WORKSPACE_PATH = '/Users/titan/.openclaw/workspace';
const MEMORY_FILE = join(WORKSPACE_PATH, 'MEMORY.md');
const MEMORY_DIR = join(WORKSPACE_PATH, 'memory');

interface Memory {
  id: string;
  title: string;
  content: string;
  date: string;
  tags: string[];
  source?: string; // file path
}

function parseMemoryFile(filePath: string, filename: string): Memory[] {
  try {
    const content = readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    // Simple parsing - look for headers and content blocks
    const memories: Memory[] = [];
    let currentTitle = '';
    let currentContent: string[] = [];
    
    for (const line of lines) {
      if (line.startsWith('## ') || line.startsWith('### ')) {
        if (currentTitle && currentContent.length > 0) {
          memories.push({
            id: `${filename}-${memories.length}`,
            title: currentTitle,
            content: currentContent.join('\n').trim(),
            date: new Date().toISOString().split('T')[0],
            tags: [filename.replace('.md', '')],
            source: filePath
          });
        }
        currentTitle = line.replace(/^#+\s/, '');
        currentContent = [];
      } else if (line.trim()) {
        currentContent.push(line);
      }
    }
    
    // Add last memory
    if (currentTitle && currentContent.length > 0) {
      memories.push({
        id: `${filename}-${memories.length}`,
        title: currentTitle,
        content: currentContent.join('\n').trim(),
        date: new Date().toISOString().split('T')[0],
        tags: [filename.replace('.md', '')],
        source: filePath
      });
    }
    
    return memories;
  } catch (error) {
    console.error(`Failed to parse ${filePath}:`, error);
    return [];
  }
}

export async function GET() {
  try {
    const memories: Memory[] = [];
    
    // Read MEMORY.md
    if (existsSync(MEMORY_FILE)) {
      memories.push(...parseMemoryFile(MEMORY_FILE, 'MEMORY.md'));
    }
    
    // Read memory/*.md files
    if (existsSync(MEMORY_DIR)) {
      const files = readdirSync(MEMORY_DIR).filter(f => f.endsWith('.md'));
      for (const file of files) {
        const filePath = join(MEMORY_DIR, file);
        memories.push(...parseMemoryFile(filePath, file));
      }
    }
    
    return NextResponse.json(memories);
  } catch (error) {
    console.error('Failed to read memories:', error);
    return NextResponse.json(
      { error: 'Failed to read memories' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { title, content, tags } = await request.json();
    
    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content required' },
        { status: 400 }
      );
    }
    
    // Append to MEMORY.md
    const date = new Date().toISOString().split('T')[0];
    const newEntry = `\n\n## ${title}\n\n${content}\n\n_Added: ${date}_\n_Tags: ${tags.join(', ')}_\n`;
    
    if (existsSync(MEMORY_FILE)) {
      const currentContent = readFileSync(MEMORY_FILE, 'utf8');
      writeFileSync(MEMORY_FILE, currentContent + newEntry, 'utf8');
    } else {
      writeFileSync(MEMORY_FILE, `# MEMORY\n${newEntry}`, 'utf8');
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to write memory:', error);
    return NextResponse.json(
      { error: 'Failed to write memory' },
      { status: 500 }
    );
  }
}
