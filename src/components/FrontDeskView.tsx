'use client';

import React, { useState, useEffect } from 'react';
import { mockDb, Patient, QueueEntry, Staff } from '@/lib/mockDb';
import { useToast } from '@/context/ToastContext';
import { BillingView } from './BillingView';
import {
  Search, UserCheck, Clock, FileText, X, Users,
  Activity, UserPlus, Receipt
} from 'lucide-react';

export const FrontDeskView: React.FC = () => {
  const { toast } = useToast();

  // Lists
  const [patients, setPatients] = useState<Patient[]>([]);
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [doctors, setDoctors] = useState<Staff[]>([]);
  
  // View switches
  const [activeSubTab, setActiveSubTab] = useState<'queue' | 'register' | 'directory' | 'billing'>('queue');
  const [billingPreselectedPatientId, setBillingPreselectedPatientId] = useState<string | null>(null);
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  
  // State for Registration Form
  const [regName, setRegName] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regGender, setRegGender] = useState<'male' | 'female' | 'other'>('male');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regInsurance, setRegInsurance] = useState('');
  const [regPolicyNo, setRegPolicyNo] = useState('');
  const [regAllergies, setRegAllergies] = useState('');

  // State for Check-in Form Modal
  const [selectedPatientForCheckin, setSelectedPatientForCheckin] = useState<Patient | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [priority, setPriority] = useState<'regular' | 'urgent' | 'emergency'>('regular');
  const [symptoms, setSymptoms] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [temp, setTemp] = useState('');
  const [pulse, setPulse] = useState('');
  const [weight, setWeight] = useState('');


  // Load Initial Data
  const loadData = () => {
    setPatients(mockDb.getPatients());
    setQueue(mockDb.getQueue());
    setDoctors(mockDb.getDoctors());
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Patient Registration
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regDob || !regPhone) {
      toast('Registration Failed', 'Name, DOB, and Phone number are required.', 'error');
      return;
    }

    try {
      const newPatient = mockDb.addPatient({
        name: regName,
        dob: regDob,
        gender: regGender,
        phone: regPhone,
        email: regEmail || undefined,
        address: regAddress || undefined,
        insuranceProvider: regInsurance || undefined,
        insurancePolicyNo: regPolicyNo || undefined,
        allergies: regAllergies ? regAllergies.split(',').map(s => s.trim()) : [],
      });

      toast('Registration Successful', `${newPatient.name} has been registered.`, 'success');
      loadData();
      
      // Clear form
      setRegName('');
      setRegDob('');
      setRegGender('male');
      setRegPhone('');
      setRegEmail('');
      setRegAddress('');
      setRegInsurance('');
      setRegPolicyNo('');
      setRegAllergies('');

      // Open immediately in Directory or switch back to queue
      setActiveSubTab('directory');
    } catch (err) {
      toast('Error', 'Failed to register patient.', 'error');
    }
  };

  // Open check-in modal
  const openCheckin = (patient: Patient) => {
    setSelectedPatientForCheckin(patient);
    if (doctors.length > 0) {
      setSelectedDoctorId(doctors[0].id);
    }
    setPriority('regular');
    setSymptoms('');
    setSystolic('');
    setDiastolic('');
    setTemp('');
    setPulse('');
    setWeight('');
  };

  // Confirm Check-in
  const handleCheckin = () => {
    if (!selectedPatientForCheckin || !selectedDoctorId) {
      toast('Error', 'Please select a doctor.', 'error');
      return;
    }

    const doctor = doctors.find(d => d.id === selectedDoctorId);
    if (!doctor) return;

    // Calculate age
    const dob = new Date(selectedPatientForCheckin.dob);
    const age = new Date().getFullYear() - dob.getFullYear();

    const bpVal = systolic && diastolic ? `${systolic}/${diastolic}` : '';

    try {
      mockDb.addToQueue({
        patientId: selectedPatientForCheckin.id,
        patientName: selectedPatientForCheckin.name,
        patientAge: age,
        doctorId: doctor.id,
        doctorName: doctor.name,
        priority: priority,
        symptoms: symptoms || undefined,
        vitals: bpVal || temp || pulse || weight ? {
          bp: bpVal || 'N/A',
          temp: temp || 'N/A',
          pulse: pulse || 'N/A',
          weight: weight || 'N/A',
        } : undefined
      });

      toast('Check-in Complete', `${selectedPatientForCheckin.name} added to ${doctor.name}'s queue.`, 'success');
      loadData();
      setSelectedPatientForCheckin(null);
      setActiveSubTab('queue');
    } catch (err) {
      toast('Error', 'Check-in failed.', 'error');
    }
  };

  // Cancel Queue Item
  const handleCancelQueue = (id: string, name: string) => {
    try {
      mockDb.updateQueueStatus(id, 'cancelled');
      toast('Status Updated', `Check-in for ${name} has been cancelled.`, 'warning');
      loadData();
    } catch (err) {
      toast('Error', 'Failed to update queue status.', 'error');
    }
  };

  // Open billing tab pre-loaded with a patient
  const goToBilling = (patient: Patient) => {
    setBillingPreselectedPatientId(patient.id);
    setActiveSubTab('billing');
  };

  // Filtered patients list
  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      {/* Front Desk Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveSubTab('queue')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'queue'
              ? 'border-blue-600 text-blue-600 bg-blue-50/20'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Clock className="w-4 h-4" />
          Active Queue ({queue.filter(q => q.status === 'waiting' || q.status === 'in-consultation').length})
        </button>
        <button
          onClick={() => setActiveSubTab('register')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'register'
              ? 'border-blue-600 text-blue-600 bg-blue-50/20'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Patient Registration
        </button>
        <button
          onClick={() => setActiveSubTab('directory')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'directory'
              ? 'border-blue-600 text-blue-600 bg-blue-50/20'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Patient Directory
        </button>
        <button
          onClick={() => setActiveSubTab('billing')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'billing'
              ? 'border-blue-600 text-blue-600 bg-blue-50/20'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Receipt className="w-4 h-4" />
          Billing &amp; Invoices
        </button>
      </div>

      {/* 1. Queue Management View */}
      {activeSubTab === 'queue' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Active Waiting List */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              Patient Waiting & Consulting Queue
            </h3>
            
            {queue.filter(q => q.status === 'waiting' || q.status === 'in-consultation').length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-100 p-8 text-center text-slate-500">
                <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm">There are no patients currently in the check-in queue.</p>
                <button 
                  onClick={() => setActiveSubTab('directory')}
                  className="mt-3 text-xs text-blue-600 hover:underline font-semibold"
                >
                  Check in a patient from directory →
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {queue.filter(q => q.status === 'waiting' || q.status === 'in-consultation').map((q) => {
                  const statusColors = {
                    waiting: 'bg-amber-100 text-amber-800 border-amber-200',
                    'in-consultation': 'bg-blue-100 text-blue-800 border-blue-200',
                    completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                    cancelled: 'bg-slate-100 text-slate-800 border-slate-200'
                  }[q.status];

                  const priorityColors = {
                    regular: 'bg-slate-100 text-slate-600',
                    urgent: 'bg-orange-100 text-orange-800 font-bold',
                    emergency: 'bg-rose-100 text-rose-800 font-extrabold animate-pulse'
                  }[q.priority];

                  return (
                    <div 
                      key={q.id} 
                      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 transition-all"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-800 text-base">{q.patientName}</h4>
                          <span className="text-xs text-slate-500">({q.patientAge} yrs)</span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full border ${statusColors}`}>
                            {q.status === 'in-consultation' ? 'With Doctor' : q.status}
                          </span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full ${priorityColors}`}>
                            {q.priority}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          Assigned to: <strong className="text-slate-700">{q.doctorName}</strong>
                        </p>
                        {q.symptoms && (
                          <p className="text-xs text-slate-500 line-clamp-1 italic">
                            Symptoms: "{q.symptoms}"
                          </p>
                        )}
                        {q.vitals && (
                          <div className="flex gap-4 mt-2 text-[10px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <span>BP: <strong>{q.vitals.bp}</strong></span>
                            <span>Temp: <strong>{q.vitals.temp}°F</strong></span>
                            <span>Pulse: <strong>{q.vitals.pulse} bpm</strong></span>
                            <span>Weight: <strong>{q.vitals.weight} kg</strong></span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-center">
                        <span className="text-[10px] text-slate-400 font-mono">
                          Checked-in: {new Date(q.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                        <button
                          onClick={() => handleCancelQueue(q.id, q.patientName)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Cancel check-in"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Stats & Actions */}
          <div className="space-y-6">
            {/* Quick Actions Panel */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-sm border-b pb-2 border-slate-100 uppercase tracking-wide">
                Queue Summary
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="block text-[10px] text-slate-500 font-semibold uppercase">Waiting</span>
                  <span className="text-2xl font-black text-slate-800">
                    {queue.filter(q => q.status === 'waiting').length}
                  </span>
                </div>
                <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100/50">
                  <span className="block text-[10px] text-blue-600 font-semibold uppercase">In Consult</span>
                  <span className="text-2xl font-black text-blue-700">
                    {queue.filter(q => q.status === 'in-consultation').length}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs border-b border-dashed pb-2 border-slate-100 text-slate-600">
                  <span>Average Wait Time:</span>
                  <strong className="text-slate-800">14 mins</strong>
                </div>
                <div className="flex justify-between items-center text-xs border-b border-dashed pb-2 border-slate-100 text-slate-600">
                  <span>Today's Total Visits:</span>
                  <strong className="text-slate-800">
                    {queue.filter(q => q.status === 'completed' || q.status === 'in-consultation' || q.status === 'waiting').length}
                  </strong>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 p-5 rounded-2xl border border-blue-100/60 text-blue-900 shadow-sm space-y-2">
              <h5 className="font-bold text-sm">Front Desk Checklist</h5>
              <ul className="text-xs space-y-1.5 list-disc pl-4 text-blue-800/90 leading-relaxed font-light">
                <li>Register new patients before checking in.</li>
                <li>Capture core vitals if nursing staff is busy.</li>
                <li>Keep check-in list fresh by resolving or canceling inactive entries.</li>
                <li>Invoice generated upon consultation signoff.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 2. Patient Registration Form */}
      {activeSubTab === 'register' && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 border-b pb-4 mb-6 border-slate-100">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Patient Registration Form</h3>
              <p className="text-xs text-slate-500">Register new patient records directly into the local repository.</p>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Johnathan Doe"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth *</label>
                <input
                  type="date"
                  required
                  value={regDob}
                  onChange={(e) => setRegDob(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Gender *</label>
                <select
                  value={regGender}
                  onChange={(e) => setRegGender(e.target.value as any)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other / Non-binary</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="patient@example.com"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Residential Address</label>
                <input
                  type="text"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Street Address, City, State"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Insurance Provider</label>
                <input
                  type="text"
                  value={regInsurance}
                  onChange={(e) => setRegInsurance(e.target.value)}
                  placeholder="e.g. Blue Cross"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Insurance Policy Number</label>
                <input
                  type="text"
                  value={regPolicyNo}
                  onChange={(e) => setRegPolicyNo(e.target.value)}
                  placeholder="e.g. BC1234567"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Medical Allergies (comma separated)
              </label>
              <input
                type="text"
                value={regAllergies}
                onChange={(e) => setRegAllergies(e.target.value)}
                placeholder="e.g. Penicillin, Peanuts, Sulfa"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveSubTab('queue')}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-all shadow-md hover:shadow-lg flex items-center gap-1.5"
              >
                Register Patient Record
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Patient Directory View */}
      {activeSubTab === 'directory' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Global Patient Directory</h3>
            
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search patient name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                  <th className="p-4">Patient Name</th>
                  <th className="p-4">DOB / Age</th>
                  <th className="p-4">Gender</th>
                  <th className="p-4">Phone / Contact</th>
                  <th className="p-4">Insurance Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 text-xs">
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No patients found matching "{searchQuery}"
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((patient) => {
                    const dob = new Date(patient.dob);
                    const age = new Date().getFullYear() - dob.getFullYear();

                    return (
                      <tr key={patient.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="p-4 font-bold text-slate-900">{patient.name}</td>
                        <td className="p-4">
                          <span>{patient.dob}</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">{age} years old</span>
                        </td>
                        <td className="p-4 capitalize">{patient.gender}</td>
                        <td className="p-4">
                          <span>{patient.phone}</span>
                          {patient.email && (
                            <span className="block text-[10px] text-slate-400 mt-0.5">{patient.email}</span>
                          )}
                        </td>
                        <td className="p-4">
                          {patient.insuranceProvider ? (
                            <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                              {patient.insuranceProvider}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">Self Pay</span>
                          )}
                        </td>
                        <td className="p-4 text-right space-x-1">
                          <button
                            onClick={() => openCheckin(patient)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg text-xs font-bold transition-all"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Check In
                          </button>
                          
                          <button
                            onClick={() => goToBilling(patient)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold transition-all"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Invoice
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Check-in Modal Form */}
      {selectedPatientForCheckin && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-800 text-base">Check-In Patient</h4>
                <p className="text-xs text-slate-500">Route {selectedPatientForCheckin.name} to consultation queue.</p>
              </div>
              <button 
                onClick={() => setSelectedPatientForCheckin(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Doctor Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Select Consulting Doctor *</label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                >
                  <option value="" disabled>-- Choose Doctor --</option>
                  {doctors.map(doc => (
                    <option key={doc.id} value={doc.id}>{doc.name} ({doc.specialty})</option>
                  ))}
                </select>
              </div>

              {/* Priority and Symptoms */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Assign Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                  >
                    <option value="regular">Regular Visit</option>
                    <option value="urgent">Urgent Concern</option>
                    <option value="emergency">Emergency Case</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Systolic / Diastolic BP</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="SYS"
                      value={systolic}
                      onChange={(e) => setSystolic(e.target.value)}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm text-center"
                    />
                    <span className="text-slate-400">/</span>
                    <input
                      type="text"
                      placeholder="DIA"
                      value={diastolic}
                      onChange={(e) => setDiastolic(e.target.value)}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-sm text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Vitals */}
              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold uppercase mb-0.5">Temp (°F)</label>
                  <input
                    type="text"
                    placeholder="98.6"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value)}
                    className="w-full px-2 py-1 border border-slate-200 rounded-lg text-xs text-center bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold uppercase mb-0.5">Pulse (bpm)</label>
                  <input
                    type="text"
                    placeholder="72"
                    value={pulse}
                    onChange={(e) => setPulse(e.target.value)}
                    className="w-full px-2 py-1 border border-slate-200 rounded-lg text-xs text-center bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold uppercase mb-0.5">Weight (kg)</label>
                  <input
                    type="text"
                    placeholder="65"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full px-2 py-1 border border-slate-200 rounded-lg text-xs text-center bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Chief Complaints / Symptoms</label>
                <textarea
                  rows={3}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Record symptoms reported by patient during check-in..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
                />
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 flex justify-end gap-2 bg-slate-50/50">
              <button
                type="button"
                onClick={() => setSelectedPatientForCheckin(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-100 transition-colors"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleCheckin}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-all shadow"
              >
                Confirm Check-in
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Billing & Invoices Tab */}
      {activeSubTab === 'billing' && (
        <BillingView
          preselectedPatientId={billingPreselectedPatientId}
          onPatientConsumed={() => setBillingPreselectedPatientId(null)}
        />
      )}
    </div>
  );
};
