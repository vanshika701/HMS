'use client';

import React, { useState, useEffect } from 'react';
import { mockDb, Staff, Patient, QueueEntry, Consultation, Invoice } from '@/lib/mockDb';
import { useToast } from '@/context/ToastContext';
import { BillingView } from './BillingView';
import { MedicineView } from './MedicineView';
import { InventoryView } from './InventoryView';
import { PurchaseInvoiceView } from './PurchaseInvoiceView';
import {
  Users, Stethoscope, Plus,
  Clock, IndianRupee, Activity, ArrowUpRight, Receipt, Pill,
  LayoutDashboard, Boxes, Truck, AlertCircle, CheckCircle2,
  AlertTriangle, CalendarClock,
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';

type AdminTab = 'dashboard' | 'staff' | 'billing' | 'medicines' | 'inventory' | 'purchases';

const STATUS_BADGE: Record<Invoice['paymentStatus'], string> = {
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  unpaid: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const AdminView: React.FC = () => {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // Registry states
  const [staff, setStaff] = useState<Staff[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [consults, setConsults] = useState<Consultation[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [lowStock, setLowStock] = useState<ReturnType<typeof mockDb.getLowStockMedicines>>([]);
  const [expiring, setExpiring] = useState<ReturnType<typeof mockDb.getExpiringBatches>>([]);

  // Staff Creator State
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<'frontdesk' | 'doctor' | 'admin'>('doctor');
  const [specialty, setSpecialty] = useState('');

  // Hydration safety flag
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    loadData();
  }, []);

  const loadData = () => {
    setStaff(mockDb.getStaff());
    setPatients(mockDb.getPatients());
    setQueue(mockDb.getQueue());
    setConsults(mockDb.getConsultations());
    setInvoices(mockDb.getInvoices());
    setLowStock(mockDb.getLowStockMedicines());
    setExpiring(mockDb.getExpiringBatches(30));
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffEmail) {
      toast('Required Input', 'Please fill name and email.', 'warning');
      return;
    }

    try {
      mockDb.addStaff({
        name: staffName,
        email: staffEmail,
        role: staffRole,
        specialty: staffRole === 'doctor' ? (specialty || 'General Medicine') : undefined,
        status: 'active'
      });

      toast('Staff Member Added', `${staffName} registered successfully.`, 'success');
      loadData();

      // Reset fields
      setStaffName('');
      setStaffEmail('');
      setStaffRole('doctor');
      setSpecialty('');
    } catch (err) {
      toast('Error', 'Failed to add staff member.', 'error');
    }
  };

  // Mock charts datasets
  const registrationChartData = [
    { name: 'May 15', registrations: 4 },
    { name: 'May 16', registrations: 8 },
    { name: 'May 17', registrations: 5 },
    { name: 'May 18', registrations: 12 },
    { name: 'May 19', registrations: 9 },
    { name: 'May 20', registrations: 15 },
    { name: 'May 21', registrations: 18 },
  ];

  const waitTimeData = [
    { name: '9:00 AM', waitTime: 12 },
    { name: '10:00 AM', waitTime: 22 },
    { name: '11:00 AM', waitTime: 28 },
    { name: '12:00 PM', waitTime: 32 },
    { name: '1:00 PM', waitTime: 15 },
    { name: '2:00 PM', waitTime: 18 },
    { name: '3:00 PM', waitTime: 14 },
  ];

  // Dashboard stats
  const totalRevenue = invoices.filter(i => i.paymentStatus === 'paid').reduce((s, i) => s + i.total, 0);
  const pendingRevenue = invoices.filter(i => i.paymentStatus !== 'paid').reduce((s, i) => s + i.total, 0);
  const recentInvoices = invoices.slice(0, 5);
  const recentPatients = patients.slice(0, 5);

  const TABS: { id: AdminTab; label: string; icon: typeof Users }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'staff', label: 'Staff & Analytics', icon: Activity },
    { id: 'billing', label: 'Billing & Invoices', icon: Receipt },
    { id: 'medicines', label: 'Medicine Pricing', icon: Pill },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'purchases', label: 'Purchases', icon: Truck },
  ];

  return (
    <div className="space-y-6">
      {/* Admin Tab Bar */}
      <div className="flex border-b border-slate-200 overflow-x-auto">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 bg-blue-50/20'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Billing Tab */}
      {activeTab === 'billing' && <BillingView />}

      {/* Medicines Tab */}
      {activeTab === 'medicines' && <MedicineView />}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && <InventoryView />}

      {/* Purchases Tab */}
      {activeTab === 'purchases' && <PurchaseInvoiceView />}

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Patients</span>
                <span className="text-2xl font-black text-slate-900">{patients.length}</span>
                <span className="text-[10px] text-slate-400 block">{queue.filter(q => q.status === 'waiting' || q.status === 'in-consultation').length} active in queue</span>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Users className="w-6 h-6" /></div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Revenue Collected</span>
                <span className="text-2xl font-black text-emerald-700">₹{totalRevenue.toLocaleString()}</span>
                <span className="text-[10px] text-amber-600 font-semibold block">₹{pendingRevenue.toLocaleString()} outstanding</span>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><IndianRupee className="w-6 h-6" /></div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Invoices</span>
                <span className="text-2xl font-black text-slate-900">{invoices.length}</span>
                <span className="text-[10px] text-slate-400 block">{consults.length} consultations logged</span>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Receipt className="w-6 h-6" /></div>
            </div>

            <div className={`bg-white p-5 rounded-2xl border shadow-sm flex items-center justify-between ${(lowStock.length + expiring.length) > 0 ? 'border-amber-200' : 'border-slate-200'}`}>
              <div className="space-y-1">
                <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Inventory Alerts</span>
                <span className={`text-2xl font-black ${(lowStock.length + expiring.length) > 0 ? 'text-amber-600' : 'text-slate-900'}`}>{lowStock.length + expiring.length}</span>
                <span className="text-[10px] text-slate-400 block">{lowStock.length} low stock · {expiring.length} expiring soon</span>
              </div>
              <div className={`p-3 rounded-xl ${(lowStock.length + expiring.length) > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Three column detail panels */}
          <div className="grid lg:grid-cols-3 gap-5">
            {/* Recent Invoices */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <h4 className="font-bold text-slate-800 text-sm p-4 border-b border-slate-100 flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-blue-600" /> Recent Invoices
              </h4>
              {recentInvoices.length === 0 ? (
                <p className="p-6 text-xs text-slate-400 text-center">No invoices yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentInvoices.map(inv => (
                    <div key={inv.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{inv.patientName}</p>
                        <p className="text-[10px] text-slate-400">{inv.id} · {new Date(inv.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-slate-700">₹{inv.total.toFixed(0)}</p>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${STATUS_BADGE[inv.paymentStatus]}`}>
                          {inv.paymentStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inventory Alerts */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <h4 className="font-bold text-slate-800 text-sm p-4 border-b border-slate-100 flex items-center gap-1.5">
                <Boxes className="w-4 h-4 text-amber-600" /> Medicine Stock Alerts
              </h4>
              {lowStock.length === 0 && expiring.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-400 mb-1.5" />
                  Inventory looks healthy.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                  {lowStock.map(({ medicine, totalStock }) => (
                    <div key={`low-${medicine.id}`} className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <div className="flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="font-semibold text-slate-800">{medicine.name}</span>
                      </div>
                      <span className="font-mono font-bold text-amber-600">{totalStock} left</span>
                    </div>
                  ))}
                  {expiring.map(b => (
                    <div key={`exp-${b.id}`} className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <div className="flex items-center gap-1.5">
                        <CalendarClock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="font-semibold text-slate-800">{b.medicineName}</span>
                      </div>
                      <span className="font-mono font-bold text-rose-600">{new Date(b.expiryDate).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Patients */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <h4 className="font-bold text-slate-800 text-sm p-4 border-b border-slate-100 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-600" /> Recent Patients
              </h4>
              {recentPatients.length === 0 ? (
                <p className="p-6 text-xs text-slate-400 text-center">No patients registered yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentPatients.map(p => (
                    <div key={p.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{p.name}</p>
                        <p className="text-[10px] text-slate-400">{p.phone}</p>
                      </div>
                      <span className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Staff & Analytics Tab */}
      {activeTab === 'staff' && <>

      {/* 1. Analytics Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Patients</span>
            <span className="text-2xl font-black text-slate-900">{patients.length}</span>
            <span className="text-[10px] text-emerald-600 font-semibold block flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> +12% this week
            </span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Queue</span>
            <span className="text-2xl font-black text-slate-900">
              {queue.filter(q => q.status === 'waiting' || q.status === 'in-consultation').length}
            </span>
            <span className="text-[10px] text-amber-600 font-semibold block">
              Avg. Wait: 18 mins
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Consultations</span>
            <span className="text-2xl font-black text-slate-900">{consults.length}</span>
            <span className="text-[10px] text-emerald-600 font-semibold block flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> +8% today
            </span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Stethoscope className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Revenue Collected</span>
            <span className="text-2xl font-black text-slate-900">₹{totalRevenue.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block">
              From paid invoices
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 2. Visualizations Area */}
      {isMounted && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Daily Registrations Area Chart */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Patient Registrations</h4>
              <p className="text-[10px] text-slate-400">Daily clinic growth metrics over past week</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={registrationChartData}>
                  <defs>
                    <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis fontSize={9} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Area type="monotone" dataKey="registrations" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorReg)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Wait Time Trends Line Chart */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div>
              <h4 className="font-bold text-slate-800 text-sm">Queue Waiting Times</h4>
              <p className="text-[10px] text-slate-400">Average duration in minutes by hour of day</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={waitTimeData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis fontSize={9} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Line type="monotone" dataKey="waitTime" stroke="#f59e0b" strokeWidth={2} activeDot={{ r: 6 }} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 3. Staff Registry Control & Form */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form to Register Staff */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
          <h4 className="font-bold text-slate-800 text-sm border-b pb-2 mb-4 border-slate-100 uppercase tracking-wide">
            Add Hospital Staff
          </h4>
          <form onSubmit={handleAddStaff} className="space-y-4">
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-1">Full Name</label>
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="e.g. Dr. Arthur Pendelton"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                required
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="e.g. arthur.p@hospital.com"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-600 font-semibold mb-1">Staff Access Role</label>
              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
              >
                <option value="doctor">Consulting Doctor</option>
                <option value="frontdesk">Front Desk Coordinator</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            {staffRole === 'doctor' && (
              <div>
                <label className="block text-[10px] text-slate-600 font-semibold mb-1">Medical Specialty</label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="e.g. Cardiology, Orthopedics"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Staff Member
            </button>
          </form>
        </div>

        {/* Staff Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-sm p-4 border-b border-slate-100 uppercase tracking-wide">
              Registered Hospital Staff ({staff.length})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[9px] font-black text-slate-500 uppercase tracking-wider">
                    <th className="p-3">Staff Name</th>
                    <th className="p-3">Role / Specialty</th>
                    <th className="p-3">Email Address</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {staff.map((member) => {
                    const roleLabels = {
                      admin: { bg: 'bg-indigo-50 text-indigo-700 border-indigo-100', text: 'Admin' },
                      frontdesk: { bg: 'bg-slate-100 text-slate-700 border-slate-200', text: 'Front Desk' },
                      doctor: { bg: 'bg-blue-50 text-blue-700 border-blue-100', text: member.specialty || 'Doctor' }
                    }[member.role];

                    return (
                      <tr key={member.id} className="hover:bg-slate-50/40">
                        <td className="p-3 font-bold text-slate-900">{member.name}</td>
                        <td className="p-3">
                          <span className={`text-[10px] px-2 py-0.5 rounded border ${roleLabels.bg}`}>
                            {roleLabels.text}
                          </span>
                        </td>
                        <td className="p-3">{member.email}</td>
                        <td className="p-3 text-right">
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                            Active
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <div className="p-4 bg-slate-50/50 border-t text-[10px] text-slate-400">
            * Permissions can be customized inside the configuration settings sheet.
          </div>
        </div>
      </div>

      </> /* end staff tab */}
    </div>
  );
};
