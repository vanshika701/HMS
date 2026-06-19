'use client';

import { useState, useEffect } from 'react';
import { AppShell, type Section } from '@/components/AppShell';
import { RoleLoginScreen } from '@/components/RoleLoginScreen';
import { FrontDeskView } from '@/components/FrontDeskView';
import { DoctorView } from '@/components/DoctorView';
import { AdminView } from '@/components/AdminView';

const ROLE_STORAGE_KEY = 'pms_active_role';
const VALID_ROLES: Section[] = ['frontdesk', 'doctor', 'admin'];

export default function Home() {
  const [role, setRole] = useState<Section | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(ROLE_STORAGE_KEY);
    if (stored && VALID_ROLES.includes(stored as Section)) {
      setRole(stored as Section);
    }
    setChecked(true);
  }, []);

  const selectRole = (r: Section) => {
    localStorage.setItem(ROLE_STORAGE_KEY, r);
    setRole(r);
  };

  const switchRole = () => {
    localStorage.removeItem(ROLE_STORAGE_KEY);
    setRole(null);
  };

  if (!checked) return null;

  if (!role) {
    return <RoleLoginScreen onSelect={selectRole} />;
  }

  return (
    <AppShell active={role} onSwitchRole={switchRole}>
      {role === 'frontdesk' && <FrontDeskView />}
      {role === 'doctor' && <DoctorView />}
      {role === 'admin' && <AdminView />}
    </AppShell>
  );
}
