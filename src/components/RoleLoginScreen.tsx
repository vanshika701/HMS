'use client';

import React from 'react';
import { Activity, Users, Stethoscope, ChevronRight } from 'lucide-react';
import type { Section } from './AppShell';

interface RoleLoginScreenProps {
  onSelect: (role: Section) => void;
}

const ROLES: { id: Section; title: string; description: string; icon: typeof Users }[] = [
  {
    id: 'frontdesk',
    title: 'Front Desk',
    description: 'Patient registration, queue management, and billing & invoices.',
    icon: Users,
  },
  {
    id: 'doctor',
    title: 'Doctor',
    description: 'Consultation workspace, vitals, diagnosis, and prescriptions.',
    icon: Stethoscope,
  },
  {
    id: 'admin',
    title: 'Admin',
    description: 'Staff registry, medicine pricing, inventory, purchases, and analytics.',
    icon: Activity,
  },
];

export const RoleLoginScreen: React.FC<RoleLoginScreenProps> = ({ onSelect }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-10">
        <div className="inline-flex p-3 bg-blue-600 rounded-2xl mb-4">
          <Activity className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Settlement Sense PMS</h1>
        <p className="text-sm text-slate-500 mt-1">Select your workspace to continue</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-5 w-full max-w-3xl">
        {ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <button
              key={role.id}
              onClick={() => onSelect(role.id)}
              className="group bg-white border border-slate-200 rounded-2xl p-6 text-left shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col gap-4"
            >
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Icon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">{role.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{role.description}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-blue-600 mt-auto">
                Continue <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-400 mt-10">No password required — click a role to enter that workspace.</p>
    </div>
  );
};
