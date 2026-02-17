'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Clock, Tag, X, Brain, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';

interface Memory {
  id: string;
  title: string;
  content: string;
  date: string;
  tags: string[];
  source?: string;
}

export default function MemoryPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [memoriesList, setMemoriesList] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  
  // Form state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');

  const fetchMemories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/memory');
      if (response.ok) {
        const data = await response.json();
        setMemoriesList(data);
      }
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch memories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
    const interval = setInterval(fetchMemories, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const filteredMemories = memoriesList.filter(memory =>
    memory.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    memory.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddMemory = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    
    const tags = newTags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);
    
    try {
      const response = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          content: newContent.trim(),
          tags: tags.length > 0 ? tags : ['memory'],
        }),
      });
      
      if (response.ok) {
        setNewTitle('');
        setNewContent('');
        setNewTags('');
        setShowAddModal(false);
        fetchMemories(); // Refresh list
      }
    } catch (error) {
      console.error('Failed to add memory:', error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            <Brain className="w-6 h-6 text-purple-400" />
            Memory
          </h1>
          <p className="text-sm text-[#8888a0] mt-1">Your knowledge base from MEMORY.md and memory/*.md</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={fetchMemories}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] border border-[#2a2a3a] rounded-lg text-sm text-white transition-colors disabled:opacity-50"
          >
            <RefreshCw className={clsx("w-4 h-4", loading && "animate-spin")} />
            Refresh
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg text-sm text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Memory
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8888a0]" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search memories..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#12121a] border border-[#2a2a3a] rounded-xl text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-purple-500"
        />
      </div>

      <p className="text-xs text-[#8888a0] mb-3">{filteredMemories.length} memories found</p>

      {/* List */}
      <div className="space-y-2">
        {filteredMemories.map((memory) => (
          <div
            key={memory.id}
            className="group bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4 hover:border-[#3a3a4a] transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-white mb-1">{memory.title}</h3>
                <p className="text-xs text-[#8888a0] mb-2 line-clamp-2">{memory.content}</p>
                
                <div className="flex items-center gap-3 flex-wrap">
                  {memory.source && (
                    <div className="flex items-center gap-1 text-xs text-[#8888a0]">
                      <Tag className="w-3 h-3" />
                      <span className="font-mono">{memory.source.split('/').pop()}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-xs text-[#8888a0]">
                    <Clock className="w-3 h-3" />
                    <span>{memory.date}</span>
                  </div>
                  <div className="flex gap-1">
                    {memory.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-full text-xs bg-purple-500/20 text-purple-400">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {filteredMemories.length === 0 && !loading && (
          <div className="text-center py-8 text-[#8888a0]">
            No memories found
          </div>
        )}
        
        {loading && (
          <div className="text-center py-8 text-[#8888a0]">
            Loading memories...
          </div>
        )}
      </div>

      {/* Last Updated */}
      <div className="mt-4 text-center">
        <p className="text-xs text-[#8888a0]">
          Last updated: {lastUpdate.toLocaleTimeString()} • Auto-refresh every minute
        </p>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-5 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Add Memory</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8888a0] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#8888a0] mb-1.5">Title</label>
                <input 
                  type="text" 
                  placeholder="Memory title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-xs text-[#8888a0] mb-1.5">Content</label>
                <textarea 
                  placeholder="What do you want to remember?"
                  rows={3}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#8888a0] mb-1.5">Tags (comma-separated)</label>
                <input 
                  type="text" 
                  placeholder="e.g., project, important"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-purple-500"
                />
              </div>

              <p className="text-xs text-[#8888a0]">
                Memory will be appended to MEMORY.md
              </p>

              <button 
                onClick={handleAddMemory}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-lg transition-colors"
              >
                Save Memory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
