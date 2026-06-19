'use client';

import React, { useState, useEffect } from 'react';
import { mockDb, Patient, Invoice, InvoiceItem, MedicineCatalogEntry, Consultation, Medication, PrescriptionUpload } from '@/lib/mockDb';
import { useToast } from '@/context/ToastContext';
import dynamic from 'next/dynamic';
import {
  Plus, Search, IndianRupee, FileText, X, CreditCard,
  CheckCircle2, Clock, AlertCircle, Eye, Trash2, ArrowLeft,
  Receipt, BadgeCheck, Wallet, Ban, Pill, Upload, Stethoscope,
  ExternalLink, Paperclip,
} from 'lucide-react';

const InvoicePdfViewer = dynamic(
  () => import('./InvoicePdfViewer').then(m => m.InvoicePdfViewer),
  { ssr: false, loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-100">
      <div className="text-center space-y-2">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500">Loading PDF viewer…</p>
      </div>
    </div>
  )}
);

interface BillingViewProps {
  preselectedPatientId?: string | null;
  onPatientConsumed?: () => void;
}

const STATUS_CONFIG = {
  paid: {
    label: 'Paid',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
    iconColor: 'text-emerald-500',
  },
  pending: {
    label: 'Pending',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
    iconColor: 'text-amber-500',
  },
  unpaid: {
    label: 'Unpaid',
    bg: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: AlertCircle,
    iconColor: 'text-rose-500',
  },
};

const METHOD_ICONS: Record<string, React.ReactNode> = {
  cash: <Wallet className="w-3.5 h-3.5" />,
  card: <CreditCard className="w-3.5 h-3.5" />,
  insurance: <BadgeCheck className="w-3.5 h-3.5" />,
};

const QUICK_CHARGES = [
  { description: 'Consultation Fee', amount: 500 },
  { description: 'Lab Test - CBC', amount: 300 },
  { description: 'Lab Test - Urine Routine', amount: 150 },
  { description: 'X-Ray Chest', amount: 600 },
  { description: 'ECG Screening', amount: 400 },
  { description: 'Pharmacy Dispensing Fee', amount: 50 },
  { description: 'Hospital Admin Fee', amount: 100 },
  { description: 'Dressing / Wound Care', amount: 150 },
];

export const BillingView: React.FC<BillingViewProps> = ({
  preselectedPatientId,
  onPatientConsumed,
}) => {
  const { toast } = useToast();

  // Main view state
  const [view, setView] = useState<'list' | 'create' | 'viewInvoice'>('list');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);

  // List view filters
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending' | 'unpaid'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Invoice being viewed
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [viewingPatient, setViewingPatient] = useState<Patient | null>(null);

  // Create invoice form
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patientSearch, setPatientSearch] = useState('');
  const [patientDropdownOpen, setPatientDropdownOpen] = useState(false);
  const [billingItems, setBillingItems] = useState<InvoiceItem[]>([
    { description: 'Consultation Fee', amount: 500.00 },
  ]);
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemAmount, setNewItemAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'insurance'>('cash');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending' | 'unpaid'>('paid');
  const [invoiceNotes, setInvoiceNotes] = useState('');

  // Medicine catalog picker
  const [showMedicinePicker, setShowMedicinePicker] = useState(false);
  const [medicineSearch, setMedicineSearch] = useState('');
  const [medicineCategoryFilter, setMedicineCategoryFilter] = useState('all');
  const [medicineQty, setMedicineQty] = useState<Record<string, string>>({});
  const [medicineManufacturer, setMedicineManufacturer] = useState<Record<string, string>>({});

  // Prescription attachment (doctor's digital Rx + uploaded files)
  const [patientConsultations, setPatientConsultations] = useState<Consultation[]>([]);
  const [patientUploads, setPatientUploads] = useState<PrescriptionUpload[]>([]);
  const [selectedConsultationId, setSelectedConsultationId] = useState<string | null>(null);
  const [selectedUploadId, setSelectedUploadId] = useState<string | null>(null);
  const [viewingRx, setViewingRx] = useState<Consultation | null>(null);
  const [uploadingRx, setUploadingRx] = useState(false);

  // Post-save PDF state
  const [savedInvoice, setSavedInvoice] = useState<Invoice | null>(null);
  const [showSavedPdf, setShowSavedPdf] = useState(false);

  // Viewing existing invoice — linked prescription info
  const [viewingConsultation, setViewingConsultation] = useState<Consultation | null>(null);
  const [viewingUpload, setViewingUpload] = useState<PrescriptionUpload | null>(null);

  const loadData = () => {
    setInvoices(mockDb.getInvoices());
    setPatients(mockDb.getPatients());
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle preselected patient from directory
  useEffect(() => {
    if (preselectedPatientId && patients.length > 0) {
      const patient = patients.find(p => p.id === preselectedPatientId);
      if (patient) {
        resetCreateForm();
        setSelectedPatient(patient);
        setPatientSearch(patient.name);
        setView('create');
        onPatientConsumed?.();
      }
    }
  }, [preselectedPatientId, patients]);

  // Load doctor's prescriptions & uploaded files for the selected patient
  useEffect(() => {
    if (selectedPatient) {
      setPatientConsultations(mockDb.getConsultations(selectedPatient.id));
      setPatientUploads(mockDb.getPrescriptionUploads(selectedPatient.id));
    } else {
      setPatientConsultations([]);
      setPatientUploads([]);
    }
  }, [selectedPatient]);

  // Computed stats
  const totalRevenue = invoices
    .filter(i => i.paymentStatus === 'paid')
    .reduce((s, i) => s + i.total, 0);
  const pendingRevenue = invoices
    .filter(i => i.paymentStatus === 'pending')
    .reduce((s, i) => s + i.total, 0);
  const paidCount = invoices.filter(i => i.paymentStatus === 'paid').length;
  const pendingCount = invoices.filter(i => i.paymentStatus === 'pending').length;
  const unpaidCount = invoices.filter(i => i.paymentStatus === 'unpaid').length;

  const filteredInvoices = invoices.filter(inv => {
    const matchStatus = filterStatus === 'all' || inv.paymentStatus === filterStatus;
    const matchSearch =
      inv.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Create invoice helpers
  const subtotal = billingItems.reduce((s, i) => s + i.amount, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const addItem = () => {
    if (!newItemDesc.trim() || !newItemAmount) {
      toast('Missing Details', 'Provide a description and amount.', 'warning');
      return;
    }
    const amt = parseFloat(newItemAmount);
    if (isNaN(amt) || amt <= 0) {
      toast('Invalid Amount', 'Enter a valid positive number.', 'error');
      return;
    }
    setBillingItems(prev => [...prev, { description: newItemDesc.trim(), amount: amt }]);
    setNewItemDesc('');
    setNewItemAmount('');
  };

  const addQuickCharge = (item: InvoiceItem) => {
    setBillingItems(prev => [...prev, item]);
  };

  const addBillingItem_fromCatalog = (med: MedicineCatalogEntry, manufacturer: string, qty: number) => {
    const option = med.manufacturers.find(m => m.manufacturer === manufacturer);
    if (!option) return;
    const amount = parseFloat((option.pricePerUnit * qty).toFixed(2));
    const desc = qty > 1
      ? `${med.name} x${qty} (${med.unit}, ${manufacturer})`
      : `${med.name} (${med.unit}, ${manufacturer})`;
    setBillingItems(prev => [...prev, { description: desc, amount }]);
    toast('Added', `${med.name} added to invoice.`, 'success');
  };

  // Add a medicine from a doctor's prescription, matching it to the catalog for pricing
  const addMedFromRx = (med: Medication) => {
    const catalog = mockDb.getMedicines(true);
    const target = med.medicineName.toLowerCase();
    const match =
      catalog.find(m => m.name.toLowerCase() === target) ??
      catalog.find(m => m.name.toLowerCase().includes(target) || target.includes(m.name.toLowerCase()));

    const cheapest = match?.manufacturers.slice().sort((a, b) => a.pricePerUnit - b.pricePerUnit)[0];

    if (match && cheapest) {
      addBillingItem_fromCatalog(match, cheapest.manufacturer, 1);
    } else {
      setBillingItems(prev => [...prev, { description: `${med.medicineName} (${med.dosage})`, amount: 0 }]);
      toast('Not in Catalog', `${med.medicineName} added with ₹0 — set the price manually.`, 'warning');
    }
  };

  // Upload a prescription file (image or PDF) for the selected patient
  const handlePrescriptionUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedPatient) return;

    if (file.size > 5 * 1024 * 1024) {
      toast('File Too Large', 'Please upload a file smaller than 5MB.', 'error');
      return;
    }
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'application/pdf'].includes(file.type)) {
      toast('Unsupported File', 'Please upload an image (PNG/JPG) or PDF file.', 'error');
      return;
    }

    setUploadingRx(true);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const upload = mockDb.addPrescriptionUpload({
          patientId: selectedPatient.id,
          fileName: file.name,
          fileType: file.type,
          dataUrl: reader.result as string,
          uploadedBy: 'Reception',
        });
        setPatientUploads(prev => [upload, ...prev]);
        setSelectedUploadId(upload.id);
        toast('Prescription Uploaded', `${file.name} attached to this invoice.`, 'success');
      } catch {
        toast('Error', 'Failed to save the prescription file.', 'error');
      } finally {
        setUploadingRx(false);
      }
    };
    reader.onerror = () => {
      setUploadingRx(false);
      toast('Error', 'Failed to read the selected file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const removeUpload = (id: string) => {
    mockDb.deletePrescriptionUpload(id);
    setPatientUploads(prev => prev.filter(u => u.id !== id));
    if (selectedUploadId === id) setSelectedUploadId(null);
  };

  const removeItem = (idx: number) => {
    setBillingItems(prev => prev.filter((_, i) => i !== idx));
  };

  const resetCreateForm = () => {
    setSelectedPatient(null);
    setPatientSearch('');
    setPatientDropdownOpen(false);
    setBillingItems([{ description: 'Consultation Fee', amount: 500.00 }]);
    setNewItemDesc('');
    setNewItemAmount('');
    setPaymentMethod('cash');
    setPaymentStatus('paid');
    setInvoiceNotes('');
    setSavedInvoice(null);
    setShowSavedPdf(false);
    setSelectedConsultationId(null);
    setSelectedUploadId(null);
    setPatientConsultations([]);
    setPatientUploads([]);
  };

  const saveInvoice = () => {
    if (!selectedPatient) {
      toast('No Patient Selected', 'Please select a patient to bill.', 'error');
      return;
    }
    if (billingItems.length === 0) {
      toast('No Charges', 'Add at least one charge item.', 'error');
      return;
    }

    try {
      const invoice = mockDb.addInvoice({
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        items: billingItems,
        subtotal,
        tax,
        total,
        paymentMethod,
        paymentStatus,
        issuedBy: 'Reception',
        notes: invoiceNotes.trim() || undefined,
        ...(paymentStatus === 'paid' ? { paidAt: new Date().toISOString() } : {}),
        ...(selectedConsultationId ? { consultationId: selectedConsultationId } : {}),
        ...(selectedUploadId ? { prescriptionUploadId: selectedUploadId } : {}),
      });

      setSavedInvoice(invoice);
      setShowSavedPdf(true);
      loadData();
      toast('Invoice Saved', `${invoice.id} created and saved.`, 'success');
    } catch {
      toast('Error', 'Failed to save invoice.', 'error');
    }
  };

  const markPaid = (invoiceId: string) => {
    try {
      mockDb.updateInvoiceStatus(invoiceId, 'paid', new Date().toISOString());
      loadData();
      if (viewingInvoice?.id === invoiceId) {
        setViewingInvoice(prev => prev ? { ...prev, paymentStatus: 'paid', paidAt: new Date().toISOString() } : null);
      }
      toast('Payment Recorded', 'Invoice marked as paid.', 'success');
    } catch {
      toast('Error', 'Failed to update invoice.', 'error');
    }
  };

  const markPending = (invoiceId: string) => {
    try {
      mockDb.updateInvoiceStatus(invoiceId, 'pending');
      loadData();
      toast('Status Updated', 'Invoice moved to pending.', 'info');
    } catch {
      toast('Error', 'Failed to update invoice.', 'error');
    }
  };

  const handleDelete = (invoiceId: string) => {
    try {
      mockDb.deleteInvoice(invoiceId);
      loadData();
      toast('Invoice Deleted', `${invoiceId} removed.`, 'warning');
    } catch {
      toast('Error', 'Failed to delete invoice.', 'error');
    }
  };

  const openInvoice = (invoice: Invoice) => {
    const patient = patients.find(p => p.id === invoice.patientId) ?? {
      id: invoice.patientId,
      name: invoice.patientName,
      dob: '',
      gender: 'other' as const,
      phone: '',
      createdAt: invoice.createdAt,
    };
    setViewingInvoice(invoice);
    setViewingPatient(patient);
    setViewingConsultation(
      invoice.consultationId
        ? mockDb.getConsultations(invoice.patientId).find(c => c.id === invoice.consultationId) ?? null
        : null
    );
    setViewingUpload(
      invoice.prescriptionUploadId
        ? mockDb.getPrescriptionUploads(invoice.patientId).find(u => u.id === invoice.prescriptionUploadId) ?? null
        : null
    );
    setView('viewInvoice');
  };

  const filteredPatientDropdown = patients.filter(p =>
    p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    p.phone.includes(patientSearch)
  );

  // ─── VIEWS ──────────────────────────────────────────────────────────────────

  if (view === 'viewInvoice' && viewingInvoice && viewingPatient) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => { setView('list'); setViewingInvoice(null); }}
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Invoice List
        </button>

        <div className="flex flex-col lg:flex-row gap-4">
          {/* PDF Viewer */}
          <div className="flex-1 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200" style={{ height: '75vh' }}>
            <InvoicePdfViewer
              invoiceId={viewingInvoice.id}
              patient={viewingPatient}
              items={viewingInvoice.items}
              paymentMethod={viewingInvoice.paymentMethod}
              paymentStatus={viewingInvoice.paymentStatus}
              issuedBy={viewingInvoice.issuedBy}
            />
          </div>

          {/* Invoice Actions Panel */}
          <div className="w-full lg:w-72 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-800 text-sm border-b pb-2 border-slate-100">Invoice Details</h4>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Invoice ID</span>
                  <strong className="font-mono text-slate-800">{viewingInvoice.id}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Patient</span>
                  <strong className="text-slate-800">{viewingInvoice.patientName}</strong>
                </div>
                {viewingInvoice.doctorName && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Doctor</span>
                    <strong className="text-slate-800">{viewingInvoice.doctorName}</strong>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Date</span>
                  <strong className="text-slate-800">
                    {new Date(viewingInvoice.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Method</span>
                  <strong className="text-slate-800 capitalize">{viewingInvoice.paymentMethod}</strong>
                </div>
                <div className="flex justify-between items-center border-t pt-2.5 mt-1">
                  <span className="text-slate-500">Status</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_CONFIG[viewingInvoice.paymentStatus].bg}`}>
                    {STATUS_CONFIG[viewingInvoice.paymentStatus].label}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2.5 mt-1">
                  <span className="text-slate-500">Total</span>
                  <strong className="text-blue-600 text-sm">₹{viewingInvoice.total.toFixed(2)}</strong>
                </div>
              </div>
            </div>

            {/* Prescription */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-slate-400" /> Prescription
              </h4>
              {!viewingConsultation && !viewingUpload ? (
                <p className="text-xs text-slate-400">No prescription attached to this invoice.</p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {viewingConsultation && (
                    <div className="border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                      <p className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5 text-blue-500" />
                        Dr. {viewingConsultation.doctorName} · {new Date(viewingConsultation.date).toLocaleDateString()}
                      </p>
                      {viewingConsultation.prescription.length === 0 ? (
                        <p className="text-[10px] text-slate-400 mt-1">No medications were prescribed.</p>
                      ) : (
                        <ul className="mt-1.5 space-y-1 text-[10px] text-slate-600 list-disc pl-4">
                          {viewingConsultation.prescription.map((med, i) => (
                            <li key={i}>
                              <strong>{med.medicineName}</strong> — {med.dosage} ({med.frequency}, {med.duration})
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                  {viewingUpload && (
                    <a
                      href={viewingUpload.dataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 border border-slate-100 rounded-xl p-3 bg-slate-50/50 hover:bg-slate-100 transition-colors"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-slate-700 truncate">{viewingUpload.fileName}</span>
                        <span className="block text-[10px] text-slate-400">
                          Uploaded {new Date(viewingUpload.uploadedAt).toLocaleDateString()} by {viewingUpload.uploadedBy}
                        </span>
                      </span>
                      <ExternalLink className="w-4 h-4 text-blue-500 shrink-0" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Payment Actions */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-bold text-slate-800 text-sm">Payment Actions</h4>
              {viewingInvoice.paymentStatus !== 'paid' && (
                <button
                  onClick={() => markPaid(viewingInvoice.id)}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Paid
                </button>
              )}
              {viewingInvoice.paymentStatus === 'unpaid' && (
                <button
                  onClick={() => markPending(viewingInvoice.id)}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5" /> Move to Pending
                </button>
              )}
              {viewingInvoice.paymentStatus === 'paid' && (
                <div className="text-center py-2 text-xs text-emerald-600 font-semibold bg-emerald-50 rounded-lg border border-emerald-200">
                  Payment confirmed on {viewingInvoice.paidAt
                    ? new Date(viewingInvoice.paidAt).toLocaleDateString()
                    : 'record'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'create') {
    if (showSavedPdf && savedInvoice && selectedPatient) {
      return (
        <div className="space-y-4">
          <button
            onClick={() => { resetCreateForm(); setView('list'); }}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Invoice List
          </button>

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200" style={{ height: '75vh' }}>
              <InvoicePdfViewer
                invoiceId={savedInvoice.id}
                patient={selectedPatient}
                items={savedInvoice.items}
                paymentMethod={savedInvoice.paymentMethod}
                paymentStatus={savedInvoice.paymentStatus}
                issuedBy={savedInvoice.issuedBy}
              />
            </div>

            <div className="w-full lg:w-64 space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" />
                  <h4 className="font-bold text-sm">Invoice Created</h4>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Invoice ID</span>
                    <strong className="font-mono">{savedInvoice.id}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total</span>
                    <strong className="text-blue-600">₹{savedInvoice.total.toFixed(2)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Status</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_CONFIG[savedInvoice.paymentStatus].bg}`}>
                      {STATUS_CONFIG[savedInvoice.paymentStatus].label}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => { resetCreateForm(); setView('create'); }}
                className="w-full py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors"
              >
                + New Invoice
              </button>
              <button
                onClick={() => { resetCreateForm(); setView('list'); }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-colors"
              >
                Go to Invoice List
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <>
      <div className="space-y-4 max-w-4xl">
        <div className="flex items-center justify-between">
          <button
            onClick={() => { resetCreateForm(); setView('list'); }}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Invoice List
          </button>
          <h3 className="text-lg font-bold text-slate-800">Create New Invoice</h3>
        </div>

        <div className="grid lg:grid-cols-5 gap-5">
          {/* Left: Form */}
          <div className="lg:col-span-3 space-y-5">
            {/* Patient Picker */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center">1</span>
                Select Patient
              </h4>

              {selectedPatient ? (
                <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl p-3">
                  <div>
                    <p className="font-bold text-blue-900 text-sm">{selectedPatient.name}</p>
                    <p className="text-[10px] text-blue-700 mt-0.5">{selectedPatient.phone}
                      {selectedPatient.insuranceProvider && ` · ${selectedPatient.insuranceProvider}`}
                    </p>
                  </div>
                  <button
                    onClick={() => { setSelectedPatient(null); setPatientSearch(''); }}
                    className="p-1 text-blue-400 hover:text-blue-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search patient by name or phone..."
                    value={patientSearch}
                    onChange={e => { setPatientSearch(e.target.value); setPatientDropdownOpen(true); }}
                    onFocus={() => setPatientDropdownOpen(true)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  {patientDropdownOpen && patientSearch && (
                    <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                      {filteredPatientDropdown.length === 0 ? (
                        <p className="p-3 text-xs text-slate-400 text-center">No patients found</p>
                      ) : (
                        filteredPatientDropdown.slice(0, 8).map(p => (
                          <button
                            key={p.id}
                            onClick={() => {
                              setSelectedPatient(p);
                              setPatientSearch(p.name);
                              setPatientDropdownOpen(false);
                            }}
                            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                          >
                            <p className="font-semibold text-xs text-slate-800">{p.name}</p>
                            <p className="text-[10px] text-slate-400">{p.phone} · DOB {p.dob}</p>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Prescription */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center">2</span>
                Prescription
                <span className="text-[10px] font-normal text-slate-400 normal-case">(optional)</span>
              </h4>

              {!selectedPatient ? (
                <p className="text-xs text-slate-400 text-center py-2">Select a patient to view or attach a prescription.</p>
              ) : (
                <div className="space-y-3">
                  {/* Doctor's digital prescriptions */}
                  <div>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide mb-1.5">Doctor&apos;s Prescriptions</p>
                    {patientConsultations.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No consultation records found for this patient.</p>
                    ) : (
                      <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-36 overflow-y-auto">
                        {patientConsultations.map(c => (
                          <div key={c.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-700">
                                {new Date(c.date).toLocaleDateString()} · Dr. {c.doctorName}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {c.diagnosis} · {c.prescription.length} medicine{c.prescription.length !== 1 ? 's' : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setViewingRx(c)}
                                className="px-2 py-1 text-[10px] font-bold text-blue-600 hover:bg-blue-50 rounded-lg border border-blue-200 transition-colors"
                              >
                                View Rx
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedConsultationId(prev => prev === c.id ? null : c.id)}
                                className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                                  selectedConsultationId === c.id
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'text-slate-500 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {selectedConsultationId === c.id ? 'Linked ✓' : 'Link'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Uploaded prescriptions */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Uploaded Prescriptions</p>
                      <label className="flex items-center gap-1 text-[10px] px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-full border border-blue-200 transition-colors font-bold cursor-pointer">
                        <Upload className="w-3 h-3" /> {uploadingRx ? 'Uploading…' : 'Upload File'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,application/pdf"
                          className="hidden"
                          onChange={handlePrescriptionUpload}
                          disabled={uploadingRx}
                        />
                      </label>
                    </div>
                    {patientUploads.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No prescription files uploaded for this patient.</p>
                    ) : (
                      <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-32 overflow-y-auto">
                        {patientUploads.map(u => (
                          <div key={u.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-700 truncate">{u.fileName}</p>
                              <p className="text-[10px] text-slate-400">
                                {new Date(u.uploadedAt).toLocaleDateString()} · {u.uploadedBy}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <a
                                href={u.dataUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="View file"
                                className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() => setSelectedUploadId(prev => prev === u.id ? null : u.id)}
                                className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-colors ${
                                  selectedUploadId === u.id
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'text-slate-500 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {selectedUploadId === u.id ? 'Linked ✓' : 'Link'}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeUpload(u.id)}
                                title="Delete file"
                                className="p-1 text-slate-300 hover:text-rose-500 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Charge Items */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center">3</span>
                Charge Items
              </h4>

              {/* Existing items */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-44 overflow-y-auto bg-slate-50/40">
                {billingItems.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">No charges added yet.</p>
                ) : (
                  billingItems.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center px-3 py-2.5 text-xs">
                      <span className="text-slate-700 font-medium">{item.description}</span>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-slate-600">₹{item.amount.toFixed(2)}</span>
                        <button onClick={() => removeItem(idx)} className="text-slate-300 hover:text-rose-500 transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add custom charge */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Charge description"
                  value={newItemDesc}
                  onChange={e => setNewItemDesc(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addItem()}
                  className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <input
                  type="number"
                  placeholder="₹"
                  value={newItemAmount}
                  onChange={e => setNewItemAmount(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addItem()}
                  className="w-20 px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-mono text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <button
                  onClick={addItem}
                  className="px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  Add
                </button>
              </div>

              {/* Quick charge pills */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Quick Add</p>
                  <button
                    type="button"
                    onClick={() => { setShowMedicinePicker(true); setMedicineSearch(''); setMedicineCategoryFilter('all'); setMedicineQty({}); }}
                    className="flex items-center gap-1 text-[10px] px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-full border border-blue-200 transition-colors font-bold"
                  >
                    <Pill className="w-3 h-3" /> From Medicine Catalog
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_CHARGES.map(qc => (
                    <button
                      key={qc.description}
                      onClick={() => addQuickCharge(qc)}
                      className="text-[10px] px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full border border-slate-200 transition-colors font-medium"
                    >
                      {qc.description} <span className="text-slate-400">₹{qc.amount}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center">4</span>
                Payment Details
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wide mb-1.5">Payment Method</label>
                  <div className="space-y-1.5">
                    {(['cash', 'card', 'insurance'] as const).map(m => (
                      <button
                        key={m}
                        onClick={() => setPaymentMethod(m)}
                        className={`w-full flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-semibold capitalize transition-all ${
                          paymentMethod === m
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        {METHOD_ICONS[m]} {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wide mb-1.5">Payment Status</label>
                  <div className="space-y-1.5">
                    {(['paid', 'pending', 'unpaid'] as const).map(s => {
                      const cfg = STATUS_CONFIG[s];
                      const Icon = cfg.icon;
                      return (
                        <button
                          key={s}
                          onClick={() => setPaymentStatus(s)}
                          className={`w-full flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-semibold transition-all ${
                            paymentStatus === s
                              ? `${cfg.bg} border-current`
                              : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" /> {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 font-bold uppercase tracking-wide mb-1.5">Notes (optional)</label>
                <textarea
                  rows={2}
                  value={invoiceNotes}
                  onChange={e => setInvoiceNotes(e.target.value)}
                  placeholder="Any additional billing notes..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 sticky top-4">
              <h4 className="font-bold text-slate-800 text-sm border-b pb-2 border-slate-100">Invoice Summary</h4>

              {selectedPatient ? (
                <div className="bg-slate-50 rounded-xl p-3 text-xs">
                  <p className="font-bold text-slate-800">{selectedPatient.name}</p>
                  <p className="text-slate-500 mt-0.5">{selectedPatient.phone}</p>
                  {selectedPatient.insuranceProvider && (
                    <p className="text-slate-500">{selectedPatient.insuranceProvider}</p>
                  )}
                </div>
              ) : (
                <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-400 text-center">
                  No patient selected
                </div>
              )}

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Items ({billingItems.length})</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Tax (5%)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-slate-800 border-t pt-2 mt-1">
                  <span>Total</span>
                  <span className="text-blue-600">₹{total.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs bg-slate-50 rounded-lg px-3 py-2">
                <span className="text-slate-500">Method</span>
                <strong className="capitalize text-slate-700">{paymentMethod}</strong>
              </div>
              <div className="flex justify-between items-center text-xs bg-slate-50 rounded-lg px-3 py-2">
                <span className="text-slate-500">Status</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_CONFIG[paymentStatus].bg}`}>
                  {STATUS_CONFIG[paymentStatus].label}
                </span>
              </div>
              {(selectedConsultationId || selectedUploadId) && (
                <div className="flex justify-between items-center text-xs bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2">
                  <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5" /> Prescription attached
                  </span>
                  <button
                    type="button"
                    onClick={() => { setSelectedConsultationId(null); setSelectedUploadId(null); }}
                    className="text-emerald-600 hover:text-emerald-800 transition-colors"
                    title="Remove attachment"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <button
                onClick={saveInvoice}
                disabled={!selectedPatient || billingItems.length === 0}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold transition-all shadow flex items-center justify-center gap-2"
              >
                <Receipt className="w-4 h-4" />
                Save & Generate Invoice
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Medicine Catalog Picker Modal */}
      {showMedicinePicker && (() => {
        const allMeds = mockDb.getMedicines(true);
        const cats = ['all', ...new Set(allMeds.map(m => m.category)).values()];
        const pickerFiltered = allMeds.filter(m => {
          const q = medicineSearch.toLowerCase();
          const matchSearch = !q || m.name.toLowerCase().includes(q) || (m.genericName ?? '').toLowerCase().includes(q);
          const matchCat = medicineCategoryFilter === 'all' || m.category === medicineCategoryFilter;
          return matchSearch && matchCat;
        });
        return (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl overflow-hidden max-h-[85vh] flex flex-col">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    <Pill className="w-4 h-4 text-blue-600" /> Medicine Catalog
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Set quantity then click Add to add to invoice</p>
                </div>
                <button onClick={() => setShowMedicinePicker(false)} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 border-b border-slate-100 flex gap-2 shrink-0">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search medicine..."
                    value={medicineSearch}
                    onChange={e => setMedicineSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <select
                  value={medicineCategoryFilter}
                  onChange={e => setMedicineCategoryFilter(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  {cats.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
                </select>
              </div>

              <div className="overflow-y-auto flex-1">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr className="text-[10px] font-black text-slate-500 uppercase tracking-wider border-b border-slate-100">
                      <th className="px-4 py-3">Medicine</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Manufacturer</th>
                      <th className="px-4 py-3">Unit Price</th>
                      <th className="px-4 py-3 w-24">Qty</th>
                      <th className="px-4 py-3 w-20"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {pickerFiltered.length === 0 ? (
                      <tr><td colSpan={6} className="p-8 text-center text-slate-400">No medicines found.</td></tr>
                    ) : (
                      pickerFiltered.map(med => {
                        const qty = parseInt(medicineQty[med.id] ?? '1', 10) || 1;
                        const manufacturer = medicineManufacturer[med.id] ?? med.manufacturers[0]?.manufacturer ?? '';
                        const option = med.manufacturers.find(m => m.manufacturer === manufacturer);
                        return (
                          <tr key={med.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-3">
                              <p className="font-semibold text-slate-800">{med.name}</p>
                              {med.genericName && <p className="text-[10px] text-slate-400 italic">{med.genericName}</p>}
                            </td>
                            <td className="px-4 py-3 text-slate-500">{med.category}</td>
                            <td className="px-4 py-3">
                              <select
                                value={manufacturer}
                                onChange={e => setMedicineManufacturer(prev => ({ ...prev, [med.id]: e.target.value }))}
                                className="px-2 py-1 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                              >
                                {med.manufacturers.map(m => (
                                  <option key={m.manufacturer} value={m.manufacturer}>{m.manufacturer}</option>
                                ))}
                              </select>
                            </td>
                            <td className="px-4 py-3 font-mono font-bold text-slate-700">₹{(option?.pricePerUnit ?? 0).toFixed(2)}</td>
                            <td className="px-4 py-3">
                              <input
                                type="number"
                                min="1"
                                value={medicineQty[med.id] ?? '1'}
                                onChange={e => setMedicineQty(prev => ({ ...prev, [med.id]: e.target.value }))}
                                className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-xs font-mono text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => {
                                  addBillingItem_fromCatalog(med, manufacturer, qty);
                                }}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold transition-colors"
                              >
                                Add
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="p-4 border-t border-slate-100 flex justify-end shrink-0">
                <button
                  onClick={() => setShowMedicinePicker(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Doctor's Prescription View Modal */}
      {viewingRx && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden max-h-[80vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div>
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-blue-600" /> Prescription — {new Date(viewingRx.date).toLocaleDateString()}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Dr. {viewingRx.doctorName} · {viewingRx.diagnosis}</p>
              </div>
              <button onClick={() => setViewingRx(null)} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              {viewingRx.prescription.length === 0 ? (
                <p className="p-6 text-xs text-slate-400 text-center">No medications were prescribed in this consultation.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {viewingRx.prescription.map((med, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800">{med.medicineName}</p>
                        <p className="text-[10px] text-slate-400">{med.dosage} · {med.frequency} · {med.duration}</p>
                        {med.instructions && <p className="text-[10px] text-slate-400 italic mt-0.5">{med.instructions}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => addMedFromRx(med)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold transition-colors shrink-0"
                      >
                        Add to Invoice
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex justify-end shrink-0">
              <button
                onClick={() => setViewingRx(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </>
    );
  }

  // ─── LIST VIEW ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Revenue</p>
            <p className="text-2xl font-black text-emerald-700 mt-0.5">₹{totalRevenue.toFixed(0)}</p>
            <p className="text-[10px] text-slate-400">{paidCount} paid invoice{paidCount !== 1 ? 's' : ''}</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pending</p>
            <p className="text-2xl font-black text-amber-600 mt-0.5">₹{pendingRevenue.toFixed(0)}</p>
            <p className="text-[10px] text-slate-400">{pendingCount} invoice{pendingCount !== 1 ? 's' : ''}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Unpaid</p>
            <p className="text-2xl font-black text-rose-600 mt-0.5">{unpaidCount}</p>
            <p className="text-[10px] text-slate-400">invoice{unpaidCount !== 1 ? 's' : ''} outstanding</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <Ban className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Invoices</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{invoices.length}</p>
            <p className="text-[10px] text-slate-400">all time</p>
          </div>
          <div className="p-3 bg-slate-100 text-slate-600 rounded-xl">
            <FileText className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {(['all', 'paid', 'pending', 'unpaid'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all border ${
                filterStatus === f
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f === 'all' ? 'All Invoices' : STATUS_CONFIG[f].label}
              {f !== 'all' && (
                <span className="ml-1.5 opacity-70">
                  ({f === 'paid' ? paidCount : f === 'pending' ? pendingCount : unpaidCount})
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search patient or invoice ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <button
            onClick={() => { resetCreateForm(); setView('create'); }}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> New Invoice
          </button>
        </div>
      </div>

      {/* Invoice Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-wider">
              <th className="p-4">Invoice</th>
              <th className="p-4">Patient</th>
              <th className="p-4">Date</th>
              <th className="p-4">Method</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-slate-400">
                  <FileText className="w-8 h-8 mx-auto text-slate-200 mb-2" />
                  <p>No invoices found{searchQuery ? ` for "${searchQuery}"` : ''}.</p>
                </td>
              </tr>
            ) : (
              filteredInvoices.map(inv => {
                const statusCfg = STATUS_CONFIG[inv.paymentStatus];
                const StatusIcon = statusCfg.icon;
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-800">{inv.id}</td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-800">{inv.patientName}</p>
                      {inv.doctorName && (
                        <p className="text-[10px] text-slate-400 mt-0.5">{inv.doctorName}</p>
                      )}
                    </td>
                    <td className="p-4 text-slate-500">
                      {new Date(inv.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </td>
                    <td className="p-4">
                      <span className="flex items-center gap-1 text-slate-600 capitalize">
                        {METHOD_ICONS[inv.paymentMethod]} {inv.paymentMethod}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-slate-800">₹{inv.total.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCfg.bg}`}>
                        <StatusIcon className="w-3 h-3" /> {statusCfg.label}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openInvoice(inv)}
                          title="View Invoice"
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {inv.paymentStatus !== 'paid' && (
                          <button
                            onClick={() => markPaid(inv.id)}
                            title="Mark as Paid"
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {inv.paymentStatus === 'unpaid' && (
                          <button
                            onClick={() => markPending(inv.id)}
                            title="Move to Pending"
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          >
                            <Clock className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(inv.id)}
                          title="Delete Invoice"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {filteredInvoices.length > 0 && (
          <div className="px-4 py-2.5 bg-slate-50/50 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between items-center">
            <span>Showing {filteredInvoices.length} of {invoices.length} invoices</span>
            <span>Total displayed: <strong className="text-slate-600">₹{filteredInvoices.reduce((s, i) => s + i.total, 0).toFixed(2)}</strong></span>
          </div>
        )}
      </div>
    </div>
  );
};
