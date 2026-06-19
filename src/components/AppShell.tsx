'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Users,
  Stethoscope,
  Clock,
  Menu,
  X,
  LogOut,
} from 'lucide-react';

export type Section = 'frontdesk' | 'doctor' | 'admin';

interface AppShellProps {
  active: Section;
  onSwitchRole: () => void;
  children: React.ReactNode;
}

const SECTIONS: Record<Section, { title: string; icon: typeof Users }> = {
  frontdesk: { title: 'Front Desk Hub', icon: Users },
  doctor: { title: 'Doctor Workspace', icon: Stethoscope },
  admin: { title: 'Admin Control Center', icon: Activity },
};

export const AppShell: React.FC<AppShellProps> = ({ active, onSwitchRole, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTimeStr(
        d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeInfo = SECTIONS[active];
  const ActiveIcon = activeInfo.icon;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row relative">
      <div className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between border-b border-slate-800 z-30">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-blue-500" />
          <span className="font-bold text-sm tracking-wide uppercase">Settlement Sense</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <aside
        className={`fixed inset-y-0 left-0 bg-slate-900 text-white z-40 w-64 transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col justify-between border-r border-slate-800`}
      >
        <div className="flex flex-col">
          <div className="p-6 border-b border-slate-800 flex items-center gap-3 bg-slate-950/20">
            <div className="p-2 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-black text-sm tracking-wide uppercase block leading-none">
                Settlement Sense
              </span>
              <span className="text-[9px] text-blue-400 font-semibold tracking-widest uppercase block mt-1">
                PMS PORTAL
              </span>
            </div>
          </div>

          <div className="p-4 space-y-1">
            <span className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 px-3">
              Your Workspace
            </span>
            <div className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-lg bg-blue-600/10 text-blue-400 border border-blue-500/15">
              <ActiveIcon className="w-4 h-4" />
              <span>{activeInfo.title}</span>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800/80">
          <button
            onClick={onSwitchRole}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors border border-transparent hover:border-rose-500/20"
          >
            <LogOut className="w-4 h-4" />
            <span>Switch Role</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Settlement Sense PMS</span>
            </div>
            <h2 className="text-xl font-black text-slate-800 mt-0.5 tracking-tight">
              {activeInfo.title}
            </h2>
          </div>

          <div className="font-mono bg-slate-900 text-white border border-slate-800 px-3 py-1 rounded-lg flex items-center gap-1.5 font-bold text-xs">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>{timeStr || '00:00:00'}</span>
          </div>
        </header>

        <div className="flex-1 p-6">{children}</div>
      </main>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-30 md:hidden"
          aria-hidden
        />
      )}
    </div>
  );
};
