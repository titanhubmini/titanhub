'use client';

import { Folder, TrendingUp, Users, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const projects = [
  {
    id: 'iwashurtlawyer',
    name: 'IWasHurtLawyer',
    description: 'Marketing & client acquisition for Scott Baron & Associates',
    status: 'active',
    priority: 'primary',
    tasks: 8,
    completed: 3
  },
  {
    id: 'law-school-academy',
    name: 'Law School Academy',
    description: 'AI-powered law school companion - ship in 6 months',
    status: 'planning',
    priority: 'secondary',
    tasks: 12,
    completed: 2
  },
  {
    id: 'titanhub',
    name: 'TitanHub 2.0',
    description: 'Mission control dashboard with office visualization',
    status: 'building',
    priority: 'system',
    tasks: 6,
    completed: 4
  },
];

export default function ProjectsPage() {
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
          <Folder className="w-6 h-6 text-yellow-400" />
          Projects
        </h1>
        <p className="text-sm text-[#8888a0] mt-1">All your initiatives</p>
      </div>

      <div className="space-y-3">
        {projects.map((project) => (
          <div
            key={project.id}
            className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4 hover:border-[#3a3a4a] transition-all"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-base font-semibold text-white">{project.name}</h3>
                  <span className={`
                    px-2 py-0.5 rounded-full text-xs
                    ${project.status === 'active' ? 'bg-green-500/20 text-green-400' : ''}
                    ${project.status === 'planning' ? 'bg-blue-500/20 text-blue-400' : ''}
                    ${project.status === 'building' ? 'bg-purple-500/20 text-purple-400' : ''}
                  `}>
                    {project.status}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-[#1a1a24] text-[#8888a0]">
                    {project.priority}
                  </span>
                </div>
                <p className="text-xs text-[#8888a0]">{project.description}</p>
              </div>

              <Link
                href="/tasks"
                className="flex items-center gap-1 px-3 py-1.5 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-xs text-[#8888a0] transition-colors"
              >
                <span>Tasks</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="text-[#8888a0]">{project.tasks} tasks</span>
              <span className="text-[#8888a0]">{project.completed} completed</span>
              <div className="flex-1 h-1.5 bg-[#1a1a24] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                  style={{ width: `${(project.completed / project.tasks) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3 mt-5">
        <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-red-400" />
            <span className="text-xs text-[#8888a0]">Primary</span>
          </div>
          <p className="text-lg font-semibold text-white">IWHL</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-[#8888a0]">Secondary</span>
          </div>
          <p className="text-lg font-semibold text-white">LSA</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Folder className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-[#8888a0]">System</span>
          </div>
          <p className="text-lg font-semibold text-white">TitanHub</p>
        </div>
      </div>
    </div>
  );
}