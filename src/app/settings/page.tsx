'use client';

import { Settings as SettingsIcon, Save, RefreshCw } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-gray-400" />
            Settings
          </h1>
          <p className="text-sm text-[#8888a0] mt-1">Configure TitanHub</p>
        </div>
        
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white transition-colors"
        >
          {saved ? (
            <>
              <span>✓ Saved</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save</span>
            </>
          )}
        </button>
      </div>

      <div className="space-y-4">
        {/* Theme */}
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <h3 className="text-sm font-medium text-white mb-3">Appearance</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-[#8888a0] mb-1.5">Theme</label>
              <select className="w-full bg-[#1a1a24] border border-[#2a2a3a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500">
                <option>Dark</option>
                <option>Light</option>
                <option>System</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <h3 className="text-sm font-medium text-white mb-3">Notifications</h3>
          <div className="space-y-3">
            {[
              { label: 'Email notifications', desc: 'Receive updates via email' },
              { label: 'Push notifications', desc: 'Browser push notifications' },
              { label: 'Daily briefing', desc: 'Morning summary at 8 AM' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white">{item.label}</p>
                  <p className="text-xs text-[#8888a0]">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded bg-[#1a1a24] border-[#2a2a3a] text-blue-600 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Chat Settings */}
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <h3 className="text-sm font-medium text-white mb-3">Chat</h3>
          <div className="space-y-3">
            {[
              { label: 'Show typing indicator', desc: 'Display when AI is thinking' },
              { label: 'Save chat history', desc: 'Keep messages between sessions' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white">{item.label}</p>
                  <p className="text-xs text-[#8888a0]">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded bg-[#1a1a24] border-[#2a2a3a] text-blue-600 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Data */}
        <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4">
          <h3 className="text-sm font-medium text-white mb-3">Data</h3>
          <div className="space-y-3">
            <button className="flex items-center gap-2 px-3 py-2 bg-[#1a1a24] hover:bg-[#2a2a3a] rounded-lg text-sm text-white transition-colors w-full">
              <RefreshCw className="w-4 h-4" />
              Clear all data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}