'use client';

import { useState, useEffect } from 'react';
import { Plus, CheckCircle, Circle, Tag, X, Folder } from 'lucide-react';
import { clsx } from 'clsx';

interface Task {
  id: string;
  title: string;
  project: 'iwashurtlawyer' | 'law-school-academy' | 'titanhub';
  status: 'todo' | 'in-progress' | 'done';
}

const initialTasks: Task[] = [
  { id: '1', title: 'Plan IWHL social media content', project: 'iwashurtlawyer', status: 'in-progress' },
  { id: '2', title: 'Coordinate photoshoot with Vinny', project: 'iwashurtlawyer', status: 'todo' },
  { id: '3', title: 'Get MiniMax API key', project: 'law-school-academy', status: 'todo' },
  { id: '4', title: 'Research competitors', project: 'law-school-academy', status: 'todo' },
  // TitanHub Tasks
  { id: 'th-001', title: 'Fix site crash - debug MODULE_NOT_FOUND error', project: 'titanhub', status: 'done' },
  { id: 'th-002', title: 'Connect Agents page to real OpenClaw gateway API', project: 'titanhub', status: 'done' },
  { id: 'th-003', title: 'Build Sessions page - live session monitoring', project: 'titanhub', status: 'done' },
  { id: 'th-004', title: 'Build System page - gateway health, channels, nodes', project: 'titanhub', status: 'done' },
  { id: 'th-005', title: 'Build Cron page - scheduled tasks with enable/disable', project: 'titanhub', status: 'done' },
  { id: 'th-006', title: 'Connect Chat page to real OpenClaw messages', project: 'titanhub', status: 'done' },
  { id: 'th-007', title: 'Show sub-agent relationships (parent-child)', project: 'titanhub', status: 'done' },
  { id: 'th-008', title: 'Auto-refresh agent status every 10 seconds', project: 'titanhub', status: 'done' },
  { id: 'th-009', title: 'Agent logs viewer - make View Logs button work', project: 'titanhub', status: 'todo' },
  { id: 'th-010', title: 'Agent details modal - make Details button work', project: 'titanhub', status: 'todo' },
  { id: 'th-011', title: 'Connect Memory page to actual MEMORY.md files', project: 'titanhub', status: 'done' },
  { id: 'th-012', title: 'Two-way sync Memory page with file system', project: 'titanhub', status: 'done' },
  { id: 'th-013', title: 'Connect Dashboard metrics to real OpenClaw data', project: 'titanhub', status: 'done' },
  { id: 'th-014', title: 'Make dashboard tiles draggable (drag-and-drop)', project: 'titanhub', status: 'todo' },
  { id: 'th-018', title: 'Test all features end-to-end', project: 'titanhub', status: 'todo' },
  { id: 'th-019', title: 'Add advanced charts - area, radial progress, bar, line, donut, bubble', project: 'titanhub', status: 'done' },
  { id: 'th-020', title: 'Redesign with retro CRT/holographic aesthetic (modernized)', project: 'titanhub', status: 'done' },
];

const projectColors: Record<string, string> = {
  iwashurtlawyer: 'bg-red-500/20 text-red-400',
  'law-school-academy': 'bg-blue-500/20 text-blue-400',
  titanhub: 'bg-purple-500/20 text-purple-400',
};

const projectLabels: Record<string, string> = {
  iwashurtlawyer: 'IWHL',
  'law-school-academy': 'LSA',
  titanhub: 'TitanHub',
};

const STORAGE_KEY = 'titanhub_tasks';

function loadTasks(): Task[] {
  if (typeof window === 'undefined') return initialTasks;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return initialTasks;
    }
  }
  return initialTasks;
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export default function TasksPage() {
  const [tasksList, setTasksList] = useState<Task[]>(() => loadTasks());
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'todo' | 'in-progress' | 'done'>('all');
  const [mounted, setMounted] = useState(false);
  
  // Form state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProject, setNewTaskProject] = useState<'iwashurtlawyer' | 'law-school-academy' | 'titanhub'>('titanhub');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && tasksList.length > 0) {
      saveTasks(tasksList);
    }
  }, [tasksList, mounted]);

  const filteredTasks = tasksList.filter(task => 
    filter === 'all' || task.status === filter
  );

  const toggleTask = (id: string) => {
    setTasksList(tasksList.map(task => 
      task.id === id 
        ? { ...task, status: task.status === 'done' ? 'todo' : 'done' }
        : task
    ));
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      project: newTaskProject,
      status: 'todo',
    };
    
    setTasksList([...tasksList, newTask]);
    setNewTaskTitle('');
    setNewTaskProject('titanhub');
    setShowAddModal(false);
  };

  const handleDeleteTask = (id: string) => {
    setTasksList(tasksList.filter(t => t.id !== id));
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold text-white">Tasks</h1>
          <p className="text-sm text-[#8888a0] mt-1">Track your priorities</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-sm text-white transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-1.5 mb-4">
        {(['all', 'todo', 'in-progress', 'done'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              filter === f 
                ? "bg-[#1a1a24] text-white" 
                : "text-[#8888a0] hover:text-white"
            )}
          >
            {f === 'all' ? 'All' : f === 'in-progress' ? 'In Progress' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Tasks */}
      <div className="space-y-2">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className={clsx(
              "flex items-center gap-3 p-3 bg-[#12121a] border border-[#2a2a3a] rounded-xl transition-all hover:border-[#3a3a4a]",
              task.status === 'done' && "opacity-60"
            )}
          >
            <button
              onClick={() => toggleTask(task.id)}
              className={clsx(
                "flex-shrink-0",
                task.status === 'done' ? "text-green-400" : "text-[#8888a0] hover:text-green-400"
              )}
            >
              {task.status === 'done' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
            </button>

            <p className={clsx(
              "flex-1 text-sm",
              task.status === 'done' ? "text-[#8888a0] line-through" : "text-white"
            )}>
              {task.title}
            </p>

            <span className={clsx(
              "px-2 py-0.5 rounded-full text-xs",
              projectColors[task.project]
            )}>
              {projectLabels[task.project]}
            </span>

            <button
              onClick={() => handleDeleteTask(task.id)}
              className="p-1 text-[#8888a0] hover:text-red-400 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
        
        {filteredTasks.length === 0 && (
          <div className="text-center py-8 text-[#8888a0]">
            No tasks found
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mt-5">
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-3 text-center">
          <p className="text-xl font-semibold text-white">{tasksList.filter(t => t.status === 'todo').length}</p>
          <p className="text-xs text-[#8888a0]">To Do</p>
        </div>
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-3 text-center">
          <p className="text-xl font-semibold text-blue-400">{tasksList.filter(t => t.status === 'in-progress').length}</p>
          <p className="text-xs text-[#8888a0]">In Progress</p>
        </div>
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-3 text-center">
          <p className="text-xl font-semibold text-green-400">{tasksList.filter(t => t.status === 'done').length}</p>
          <p className="text-xs text-[#8888a0]">Done</p>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-5 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Add Task</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#8888a0] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#8888a0] mb-1.5">Task</label>
                <input 
                  type="text" 
                  placeholder="What needs to be done?"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                  className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-xs text-[#8888a0] mb-1.5">Project</label>
                <select 
                  value={newTaskProject}
                  onChange={(e) => setNewTaskProject(e.target.value as typeof newTaskProject)}
                  className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500"
                >
                  <option value="iwashurtlawyer">IWasHurtLawyer</option>
                  <option value="law-school-academy">Law School Academy</option>
                  <option value="titanhub">TitanHub</option>
                </select>
              </div>

              <button 
                onClick={handleAddTask}
                className="w-full py-2.5 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg transition-colors"
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
