'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  MessageSquare, 
  CheckSquare, 
  Brain, 
  Folder,
  Settings,
  Zap,
  Terminal,
  Clock,
  Calendar
} from 'lucide-react';

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Command' },
  { href: '/chat', icon: MessageSquare, label: 'Chat' },
  { href: '/agents', icon: Users, label: 'Agents' },
  { href: '/sessions', icon: Terminal, label: 'Sessions' },
  { href: '/office', icon: Building2, label: 'Office' },
  { href: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { href: '/cron', icon: Calendar, label: 'Cron' },
  { href: '/memory', icon: Brain, label: 'Memory' },
  { href: '/system', icon: Clock, label: 'System' },
  { href: '/projects', icon: Folder, label: 'Projects' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-56 bg-[#12121a] border-r border-[#2a2a3a] flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-[#2a2a3a]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">TitanHub</h1>
            <p className="text-xs text-[#8888a0]">Mission Control</p>
          </div>
        </div>
      </div>
      
      {/* Nav */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#1a1a24] text-white border-l-2 border-blue-500'
                      : 'text-[#8888a0] hover:bg-[#1a1a24] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      {/* Status */}
      <div className="p-3 border-t border-[#2a2a3a]">
        <div className="flex items-center gap-2 text-xs text-[#8888a0]">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span>All systems operational</span>
        </div>
      </div>
    </div>
  );
}