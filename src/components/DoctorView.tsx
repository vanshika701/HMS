'use client';

import React, { useState, useEffect } from 'react';
import { mockDb, Patient, QueueEntry, Consultation, Medication, MedicineCatalogEntry, Staff } from '@/lib/mockDb';
import { useToast } from '@/context/ToastContext';
import {
  Clock, FileText, Clipboard, History, Check, Stethoscope, Heart,
  Trash2, Plus, Eye, Download, Info, X, ChevronRight, Activity, Calendar
} from 'lucide-react';
import dynamic from 'next/dynamic';

const PrescriptionPdfViewer = dynamic(
  () => import('./PrescriptionPdfViewer').then(mod => mod.PrescriptionPdfViewer),
  { ssr: false }
);

export const DoctorView: React.FC = () => {
  const { toast } = useToast();

  // Doctor currently using this workspace (no login — pick from staff roster)
  const [doctors, setDoctors] = useState<Staff[]>([]);
  const [activeDoctor, setActiveDoctor] = useState<Staff | null>(null);

  // Lists
  const [myQueue, setMyQueue] = useState<QueueEntry[]>([]);
  const [activeConsultation, setActiveConsultation] = useState<QueueEntry | null>(null);
  const [patientRecord, setPatientRecord] = useState<Patient | null>(null);
  const [patientHistory, setPatientHistory] = useState<Consultation[]>([]);
  
  // Consultation Form inputs
  const [bp, setBp] = useState('');
  const [temp, setTemp] = useState('');
  const [pulse, setPulse] = useState('');
  const [weight, setWeight] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [meds, setMeds] = useState<Medication[]>([]);

  // Med builder state
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [freq, setFreq] = useState('1-0-1');
  const [duration, setDuration] = useState('5 days');
  const [instructions, setInstructions] = useState('');

  // Medicine catalog autocomplete
  const [medicines, setMedicines] = useState<MedicineCatalogEntry[]>([]);
  const [showMedSuggestions, setShowMedSuggestions] = useState(false);

  // Finished Consultation State (for PDF viewing)
  const [finishedConsultation, setFinishedConsultation] = useState<Consultation | null>(null);
  
  // Tabs in consultation
  const [activeTab, setActiveTab] = useState<'diagnose' | 'history'>('diagnose');

  useEffect(() => {
    const docList = mockDb.getDoctors();
    setDoctors(docList);
    setActiveDoctor(prev => prev ?? docList[0] ?? null);
    setMedicines(mockDb.getMedicines(true));
  }, []);

  useEffect(() => {
    loadQueue();
  }, [activeDoctor]);

  const loadQueue = () => {
    if (!activeDoctor) return;
    const qList = mockDb.getQueue();
    // Filter queue assigned to this doctor and still active (waiting or in-consultation)
    const doctorQueue = qList.filter(
      q => q.doctorId === activeDoctor.id && (q.status === 'waiting' || q.status === 'in-consultation')
    );
    setMyQueue(doctorQueue);
  };

  // Select patient to consult
  const startConsultation = (entry: QueueEntry) => {
    setActiveConsultation(entry);
    
    // Set status to in-consultation if not already
    if (entry.status !== 'in-consultation') {
      mockDb.updateQueueStatus(entry.id, 'in-consultation');
      loadQueue();
    }

    // Load Patient Profile
    const patients = mockDb.getPatients();
    const profile = patients.find(p => p.id === entry.patientId) || null;
    setPatientRecord(profile);

    // Load Patient History
    const history = mockDb.getConsultations(entry.patientId);
    setPatientHistory(history);

    // Seed form with existing checked-in vitals & complaints
    setBp(entry.vitals?.bp || '');
    setTemp(entry.vitals?.temp || '');
    setPulse(entry.vitals?.pulse || '');
    setWeight(entry.vitals?.weight || '');
    setSymptoms(entry.symptoms || '');
    setDiagnosis('');
    setNotes('');
    setMeds([]);
    setActiveTab('diagnose');
    
    toast('Consultation Started', `Now consulting ${entry.patientName}`, 'info');
  };

  // Add medication to prescription list
  const addMedication = () => {
    if (!medName || !dosage) {
      toast('Required Field', 'Medication name and dosage are required.', 'warning');
      return;
    }
    const newMed: Medication = {
      medicineName: medName,
      dosage,
      frequency: freq,
      duration,
      instructions: instructions || undefined
    };
    setMeds(prev => [...prev, newMed]);
    
    // Clear inputs
    setMedName('');
    setDosage('');
    setInstructions('');
    toast('Rx Added', `${newMed.medicineName} added to prescription list.`, 'success');
  };

  // Remove medication
  const removeMedication = (idx: number) => {
    setMeds(prev => prev.filter((_, i) => i !== idx));
  };

  // Submit Consultation
  const handleSubmitConsultation = () => {
    if (!activeConsultation || !patientRecord) return;
    if (!diagnosis) {
      toast('Required Input', 'Please record a diagnosis before submitting.', 'warning');
      return;
    }

    try {
      const newConsult: Consultation = mockDb.addConsultation({
        patientId: patientRecord.id,
        patientName: patientRecord.name,
        doctorId: activeDoctor?.id || 'doc-3',
        doctorName: activeDoctor?.name || 'Doctor',
        symptoms,
        diagnosis,
        vitals: { bp, temp, pulse, weight },
        notes: notes || undefined,
        prescription: meds
      });

      // Update queue item to completed
      mockDb.updateQueueStatus(activeConsultation.id, 'completed');
      
      toast('Consultation Submitted', 'Patient records saved successfully.', 'success');
      
      // Load PDF viewer with generated prescription
      setFinishedConsultation(newConsult);
      
      // Reset view
      setActiveConsultation(null);
      setPatientRecord(null);
      loadQueue();
    } catch (err) {
      toast('Error', 'Failed to save consultation details.', 'error');
    }
  };

  // Medicine name autocomplete suggestions
  const medSuggestions = medName.trim()
    ? medicines.filter(m =>
        m.name.toLowerCase().includes(medName.toLowerCase()) ||
        (m.genericName ?? '').toLowerCase().includes(medName.toLowerCase())
      ).slice(0, 6)
    : [];

  const selectMedSuggestion = (med: MedicineCatalogEntry) => {
    setMedName(med.name);
    setShowMedSuggestions(false);
  };

  return (
    <div className="grid lg:grid-cols-4 gap-6">
      
      {/* 1. Doctor's Assigned Queue (Left Sidebar) */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <label className="block text-[10px] text-slate-500 font-semibold mb-1.5">Viewing as Doctor</label>
          <select
            value={activeDoctor?.id ?? ''}
            onChange={(e) => setActiveDoctor(doctors.find(d => d.id === e.target.value) ?? null)}
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none mb-3"
          >
            {doctors.length === 0 && <option value="">No doctors on staff</option>}
            {doctors.map(d => (
              <option key={d.id} value={d.id}>{d.name}{d.specialty ? ` · ${d.specialty}` : ''}</option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <h3 className="font-bold text-slate-800 text-sm border-b pb-2 mb-3 border-slate-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            My Patients Queue ({myQueue.length})
          </h3>

          {myQueue.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Check className="w-8 h-8 mx-auto text-emerald-400 mb-2" />
              <p className="text-xs">Your queue is currently empty!</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {myQueue.map((item) => {
                const isCurrent = activeConsultation?.id === item.id;
                const statusColor = item.status === 'in-consultation' ? 'border-blue-500 bg-blue-50/20' : 'border-slate-100 bg-slate-50/50';
                
                const priorityBorders = {
                  regular: 'border-l-4 border-l-slate-300',
                  urgent: 'border-l-4 border-l-orange-500',
                  emergency: 'border-l-4 border-l-rose-500 animate-pulse'
                }[item.priority];

                return (
                  <button
                    key={item.id}
                    onClick={() => startConsultation(item)}
                    className={`w-full text-left p-3 rounded-xl border flex flex-col gap-1 transition-all hover:border-slate-300 ${statusColor} ${priorityBorders} ${isCurrent ? 'ring-2 ring-blue-600 border-transparent bg-white shadow-sm' : ''}`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="font-bold text-xs text-slate-800 line-clamp-1">{item.patientName}</span>
                      <span className="text-[9px] uppercase px-1.5 rounded-full bg-slate-100 text-slate-500">
                        {item.priority}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-500">
                      <span>Age: {item.patientAge} yrs</span>
                      <span>Checked-in: {new Date(item.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 2. Clinical consultation Workspace */}
      <div className="lg:col-span-3 space-y-6">
        {activeConsultation && patientRecord ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* Header profile block */}
            <div className="bg-slate-900 text-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-600 rounded-xl">
                  <Stethoscope className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base tracking-tight">{patientRecord.name}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300 mt-1">
                    <span>DOB: <strong>{patientRecord.dob}</strong></span>
                    <span>Gender: <strong className="capitalize">{patientRecord.gender}</strong></span>
                    {patientRecord.allergies && patientRecord.allergies.length > 0 && (
                      <span className="text-rose-300 font-bold">
                        Allergies: {patientRecord.allergies.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('diagnose')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === 'diagnose' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
                >
                  Consultation
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:text-white'}`}
                >
                  History ({patientHistory.length})
                </button>
              </div>
            </div>

            {/* Sub-tab: Consultation Builder */}
            {activeTab === 'diagnose' && (
              <div className="p-6 space-y-6">
                
                {/* Section 1: Patient Vitals */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-500" />
                    Clinical Vitals
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-semibold mb-1">Blood Pressure</label>
                      <input
                        type="text"
                        value={bp}
                        onChange={(e) => setBp(e.target.value)}
                        placeholder="120/80"
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-semibold mb-1">Temperature (°F)</label>
                      <input
                        type="text"
                        value={temp}
                        onChange={(e) => setTemp(e.target.value)}
                        placeholder="98.6"
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-semibold mb-1">Pulse Rate (bpm)</label>
                      <input
                        type="text"
                        value={pulse}
                        onChange={(e) => setPulse(e.target.value)}
                        placeholder="72"
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-semibold mb-1">Weight (kg)</label>
                      <input
                        type="text"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="70"
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Clinical Summary */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Symptoms & Chief Complaints</label>
                    <textarea
                      rows={4}
                      value={symptoms}
                      onChange={(e) => setSymptoms(e.target.value)}
                      placeholder="Describe symptoms..."
                      className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Diagnosis *</label>
                    <textarea
                      rows={4}
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="Record clinical diagnosis..."
                      className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none font-semibold text-slate-800"
                    />
                  </div>
                </div>

                {/* Section 3: Medication Builder (Rx) */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">
                    Prescribe Medication (Rx)
                  </h4>
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    {/* builder table inputs */}
                    <div className="bg-slate-50/50 p-4 border-b border-slate-100 grid md:grid-cols-5 gap-3 items-end">
                      <div className="md:col-span-2 relative">
                        <label className="block text-[10px] text-slate-500 font-semibold mb-1">Medication Name</label>
                        <input
                          type="text"
                          value={medName}
                          onChange={(e) => { setMedName(e.target.value); setShowMedSuggestions(true); }}
                          onFocus={() => setShowMedSuggestions(true)}
                          onBlur={() => setTimeout(() => setShowMedSuggestions(false), 150)}
                          placeholder="e.g. Paracetamol 500mg"
                          autoComplete="off"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        {showMedSuggestions && medSuggestions.length > 0 && (
                          <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                            {medSuggestions.map(med => (
                              <button
                                type="button"
                                key={med.id}
                                onMouseDown={() => selectMedSuggestion(med)}
                                className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 flex items-center justify-between gap-2"
                              >
                                <div>
                                  <p className="font-semibold text-xs text-slate-800">{med.name}</p>
                                  {med.genericName && <p className="text-[10px] text-slate-400">{med.genericName}</p>}
                                </div>
                                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                  {med.manufacturers.length > 1 ? 'from ' : ''}
                                  ₹{Math.min(...med.manufacturers.map(m => m.pricePerUnit)).toFixed(2)}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 font-semibold mb-1">Dosage</label>
                        <input
                          type="text"
                          value={dosage}
                          onChange={(e) => setDosage(e.target.value)}
                          placeholder="e.g. 1 capsule"
                          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 font-semibold mb-1">Frequency</label>
                        <select
                          value={freq}
                          onChange={(e) => setFreq(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                          <option value="1-0-0">1-0-0 (Morning)</option>
                          <option value="0-1-0">0-1-0 (Afternoon)</option>
                          <option value="0-0-1">0-0-1 (Night)</option>
                          <option value="1-0-1">1-0-1 (Morning & Night)</option>
                          <option value="1-1-1">1-1-1 (Thrice daily)</option>
                          <option value="As Needed">PRN (As Needed)</option>
                        </select>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={addMedication}
                          className="w-full py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg text-xs transition-colors flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> Add Rx
                        </button>
                      </div>
                    </div>

                    <div className="p-3">
                      <input
                        type="text"
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Medication instructions (e.g., Take after food with lukewarm water)"
                        className="w-full bg-white border border-slate-100 rounded-lg px-3 py-1.5 text-[11px] placeholder:text-slate-400 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>

                    {/* medication list */}
                    <table className="w-full text-left border-collapse border-t border-slate-100">
                      <thead className="bg-slate-50/30 text-[9px] font-bold text-slate-500 uppercase">
                        <tr>
                          <th className="p-3">Medication</th>
                          <th className="p-3">Dosage</th>
                          <th className="p-3">Frequency</th>
                          <th className="p-3">Duration</th>
                          <th className="p-3 text-right">Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {meds.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="p-6 text-center text-slate-400 italic">
                              No medications added to prescription yet.
                            </td>
                          </tr>
                        ) : (
                          meds.map((med, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="p-3">
                                <span className="font-bold text-slate-900">{med.medicineName}</span>
                                {med.instructions && (
                                  <span className="block text-[10px] text-slate-400 mt-0.5">Inst: {med.instructions}</span>
                                )}
                              </td>
                              <td className="p-3">{med.dosage}</td>
                              <td className="p-3">{med.frequency}</td>
                              <td className="p-3">{med.duration}</td>
                              <td className="p-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => removeMedication(idx)}
                                  className="text-slate-400 hover:text-rose-600 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Section 4: Clinical Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Additional Clinical Notes / Instructions</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter private observations or generic patient advice..."
                    className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                  />
                </div>

                {/* Submit Actions */}
                <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveConsultation(null);
                      setPatientRecord(null);
                    }}
                    className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Hold Session
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitConsultation}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    Complete & Signoff Prescription
                  </button>
                </div>
              </div>
            )}

            {/* Sub-tab: Patient History */}
            {activeTab === 'history' && (
              <div className="p-6 space-y-4">
                <h4 className="text-sm font-bold text-slate-800">Past Consultations Record</h4>
                {patientHistory.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
                    <History className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="text-xs">No previous consultation logs found for this patient.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {patientHistory.map((historyItem) => (
                      <div key={historyItem.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/40">
                        <div className="flex justify-between items-center border-b pb-2 mb-3 border-slate-100 text-xs">
                          <span className="font-bold text-slate-700">Visited: {new Date(historyItem.date).toLocaleDateString()}</span>
                          <span className="text-[10px] font-mono text-slate-400">Consultant: {historyItem.doctorName}</span>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Diagnosis</span>
                            <p className="font-bold text-slate-800">{historyItem.diagnosis}</p>
                          </div>
                          <div>
                            <span className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Prescribed Medicines</span>
                            <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                              {historyItem.prescription.map((m, i) => (
                                <li key={i}>
                                  <strong>{m.medicineName}</strong> - {m.dosage} ({m.frequency} for {m.duration})
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-slate-500 shadow-sm h-64 flex flex-col justify-center items-center">
            <Stethoscope className="w-12 h-12 text-slate-300 mb-3" />
            <h4 className="font-bold text-slate-700">Consultation Dashboard</h4>
            <p className="text-xs text-slate-400 max-w-sm mt-1">
              Select a patient from your assigned queue on the left side menu to commence clinical consultation.
            </p>
          </div>
        )}
      </div>

      {/* Finished Consultation Prescription PDF Modal */}
      {finishedConsultation && patientRecord === null && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden w-full max-w-5xl h-[85vh] animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-800 text-base">Digital Prescription Generated</h4>
                <p className="text-xs text-slate-500">Patient Name: {finishedConsultation.patientName}</p>
              </div>
              <button 
                onClick={() => setFinishedConsultation(null)}
                className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-[calc(100%-140px)] w-full flex flex-col md:flex-row bg-slate-100">
              <div className="flex-1 h-full">
                {/* We load the PDF Document using mock patient to construct the file */}
                {(() => {
                  const targetPatient = mockDb.getPatients().find(p => p.id === finishedConsultation.patientId);
                  if (!targetPatient) return <p className="p-4 text-xs">Patient details not resolved.</p>;
                  return (
                    <PrescriptionPdfViewer
                      consultation={finishedConsultation}
                      patient={targetPatient}
                    />
                  );
                })()}
              </div>
              <div className="w-full md:w-64 bg-white border-t md:border-t-0 md:border-l border-slate-200 p-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <h5 className="font-bold text-slate-800 text-sm">Print / Download</h5>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    The patient prescription record has been successfully serialized. Send the print command or save to your local drive.
                  </p>
                  <div className="text-[10px] bg-blue-50 border border-blue-100 p-3 rounded-lg text-blue-800 flex gap-2">
                    <Info className="w-4 h-4 shrink-0" />
                    <span>Pharmacy desk can access this digital copy inside their PMS workspace instantly.</span>
                  </div>
                </div>
                <button
                  onClick={() => setFinishedConsultation(null)}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  Return to Patient Queue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
