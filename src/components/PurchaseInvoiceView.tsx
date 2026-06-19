'use client';

import React, { useState, useEffect } from 'react';
import { mockDb, MedicineCatalogEntry, PurchaseInvoice, PurchaseInvoiceItem } from '@/lib/mockDb';
import { useToast } from '@/context/ToastContext';
import dynamic from 'next/dynamic';
import {
  Plus, Search, X, ArrowLeft, Eye, Trash2, CheckCircle2,
  Clock, AlertCircle, IndianRupee, Truck, Receipt, Ban,
} from 'lucide-react';

const PurchaseInvoicePdfViewer = dynamic(
  () => import('./PurchaseInvoicePdfViewer').then(m => m.PurchaseInvoicePdfViewer),
  { ssr: false, loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-100">
      <div className="text-center space-y-2">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500">Loading PDF viewer…</p>
      </div>
    </div>
  )}
);

const STATUS_CONFIG = {
  paid: { label: 'Paid', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  pending: { label: 'Pending', bg: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
  unpaid: { label: 'Unpaid', bg: 'bg-rose-50 text-rose-700 border-rose-200', icon: AlertCircle },
};

interface DraftItem {
  medicineId: string;
  medicineName: string;
  manufacturer: string;
  batchNo: string;
  expiryDate: string;
  quantity: string;
  costPerUnit: string;
}

const emptyDraft = (): DraftItem => ({
  medicineId: '', medicineName: '', manufacturer: '', batchNo: '', expiryDate: '', quantity: '', costPerUnit: '',
});

export const PurchaseInvoiceView: React.FC = () => {
  const { toast } = useToast();

  const [view, setView] = useState<'list' | 'create' | 'viewInvoice'>('list');
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
  const [medicines, setMedicines] = useState<MedicineCatalogEntry[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending' | 'unpaid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingInvoice, setViewingInvoice] = useState<PurchaseInvoice | null>(null);

  // Create form
  const [supplier, setSupplier] = useState('');
  const [items, setItems] = useState<PurchaseInvoiceItem[]>([]);
  const [draft, setDraft] = useState<DraftItem>(emptyDraft());
  const [notes, setNotes] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'pending' | 'unpaid'>('pending');

  // Post-save PDF state
  const [savedInvoice, setSavedInvoice] = useState<PurchaseInvoice | null>(null);
  const [showSavedPdf, setShowSavedPdf] = useState(false);

  const loadData = () => {
    setInvoices(mockDb.getPurchaseInvoices());
    setMedicines(mockDb.getMedicines());
  };

  useEffect(() => { loadData(); }, []);

  const totalSpend = invoices.filter(i => i.paymentStatus === 'paid').reduce((s, i) => s + i.total, 0);
  const pendingSpend = invoices.filter(i => i.paymentStatus !== 'paid').reduce((s, i) => s + i.total, 0);

  const filteredInvoices = invoices.filter(inv => {
    const matchStatus = filterStatus === 'all' || inv.paymentStatus === filterStatus;
    const matchSearch =
      inv.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const resetCreateForm = () => {
    setSupplier('');
    setItems([]);
    setDraft(emptyDraft());
    setNotes('');
    setPaymentStatus('pending');
    setSavedInvoice(null);
    setShowSavedPdf(false);
  };

  const knownManufacturersFor = (medicineId: string) =>
    medicines.find(m => m.id === medicineId)?.manufacturers.map(m => m.manufacturer) ?? [];

  const addItem = () => {
    const qty = parseInt(draft.quantity, 10);
    const cost = parseFloat(draft.costPerUnit);
    if (!draft.medicineId) { toast('Missing Medicine', 'Select a medicine.', 'warning'); return; }
    if (!draft.manufacturer.trim()) { toast('Missing Manufacturer', 'Enter the manufacturer name.', 'warning'); return; }
    if (!draft.batchNo.trim()) { toast('Missing Batch No', 'Enter a batch number.', 'warning'); return; }
    if (!draft.expiryDate) { toast('Missing Expiry', 'Select an expiry date.', 'warning'); return; }
    if (isNaN(qty) || qty <= 0) { toast('Invalid Quantity', 'Enter a positive quantity.', 'error'); return; }
    if (isNaN(cost) || cost < 0) { toast('Invalid Cost', 'Enter a valid cost per unit.', 'error'); return; }

    setItems(prev => [...prev, {
      medicineId: draft.medicineId,
      medicineName: draft.medicineName,
      manufacturer: draft.manufacturer.trim(),
      batchNo: draft.batchNo.trim(),
      expiryDate: draft.expiryDate,
      quantity: qty,
      costPerUnit: cost,
      total: parseFloat((qty * cost).toFixed(2)),
    }]);
    setDraft(emptyDraft());
  };

  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx));

  const saveInvoice = () => {
    if (!supplier.trim()) { toast('No Supplier', 'Enter a supplier/manufacturer name.', 'error'); return; }
    if (items.length === 0) { toast('No Items', 'Add at least one line item.', 'error'); return; }

    try {
      const invoice = mockDb.addPurchaseInvoice({
        supplier: supplier.trim(),
        items,
        subtotal,
        tax,
        total,
        paymentStatus,
        receivedBy: 'Admin Manager',
        notes: notes.trim() || undefined,
        ...(paymentStatus === 'paid' ? { paidAt: new Date().toISOString() } : {}),
      });
      loadData();
      toast('Purchase Invoice Saved', `${invoice.id} recorded — stock updated.`, 'success');
      setSavedInvoice(invoice);
      setShowSavedPdf(true);
    } catch {
      toast('Error', 'Failed to save purchase invoice.', 'error');
    }
  };

  const markPaid = (id: string) => {
    mockDb.updatePurchaseInvoiceStatus(id, 'paid', new Date().toISOString());
    loadData();
    if (viewingInvoice?.id === id) setViewingInvoice(prev => prev ? { ...prev, paymentStatus: 'paid', paidAt: new Date().toISOString() } : null);
    if (savedInvoice?.id === id) setSavedInvoice(prev => prev ? { ...prev, paymentStatus: 'paid', paidAt: new Date().toISOString() } : null);
    toast('Marked Paid', 'Purchase invoice payment recorded.', 'success');
  };

  const handleDelete = (id: string) => {
    mockDb.deletePurchaseInvoice(id);
    loadData();
    toast('Deleted', `${id} and its inventory batches were removed.`, 'warning');
  };

  const openInvoice = (inv: PurchaseInvoice) => {
    setViewingInvoice(inv);
    setView('viewInvoice');
  };

  // ─── VIEW INVOICE ───────────────────────────────────────────────────────────
  if (view === 'viewInvoice' && viewingInvoice) {
    const cfg = STATUS_CONFIG[viewingInvoice.paymentStatus];
    const StatusIcon = cfg.icon;
    return (
      <div className="space-y-4">
        <button onClick={() => setView('list')} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 font-semibold transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Purchase Invoices
        </button>

        <div className="flex flex-col lg:flex-row gap-4">
          {/* PDF Viewer */}
          <div className="flex-1 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200" style={{ height: '75vh' }}>
            <PurchaseInvoicePdfViewer invoice={viewingInvoice} />
          </div>

          {/* Details Panel */}
          <div className="w-full lg:w-72 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 text-sm border-b pb-2 border-slate-100">Purchase Invoice</h4>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${cfg.bg}`}>
                  <StatusIcon className="w-3 h-3" /> {cfg.label}
                </span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Invoice ID</span>
                  <strong className="font-mono text-slate-800">{viewingInvoice.id}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Supplier</span>
                  <strong className="text-slate-800">{viewingInvoice.supplier}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date</span>
                  <strong className="text-slate-800">
                    {new Date(viewingInvoice.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Items</span>
                  <strong className="text-slate-800">{viewingInvoice.items.length}</strong>
                </div>
                <div className="flex justify-between border-t pt-2.5 mt-1">
                  <span className="text-slate-500">Total</span>
                  <strong className="text-blue-600 text-sm">₹{viewingInvoice.total.toFixed(2)}</strong>
                </div>
              </div>
              {viewingInvoice.notes && (
                <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-100 rounded-lg p-2.5">{viewingInvoice.notes}</p>
              )}
            </div>

            {viewingInvoice.paymentStatus !== 'paid' && (
              <button
                onClick={() => markPaid(viewingInvoice.id)}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Paid
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── CREATE INVOICE ─────────────────────────────────────────────────────────
  if (view === 'create') {
    if (showSavedPdf && savedInvoice) {
      const cfg = STATUS_CONFIG[savedInvoice.paymentStatus];
      const StatusIcon = cfg.icon;
      return (
        <div className="space-y-4">
          <button
            onClick={() => { resetCreateForm(); setView('list'); }}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Purchase Invoices
          </button>

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200" style={{ height: '75vh' }}>
              <PurchaseInvoicePdfViewer invoice={savedInvoice} />
            </div>

            <div className="w-full lg:w-64 space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" />
                  <h4 className="font-bold text-sm">Purchase Invoice Saved</h4>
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
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${cfg.bg}`}>
                      <StatusIcon className="w-3 h-3" /> {cfg.label}
                    </span>
                  </div>
                </div>
                {savedInvoice.paymentStatus !== 'paid' && (
                  <button
                    onClick={() => markPaid(savedInvoice.id)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark as Paid
                  </button>
                )}
              </div>

              <button
                onClick={() => { resetCreateForm(); setView('create'); }}
                className="w-full py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-50 transition-colors"
              >
                + New Purchase Invoice
              </button>
              <button
                onClick={() => { resetCreateForm(); setView('list'); }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-colors"
              >
                Go to Purchase Invoice List
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4 max-w-4xl">
        <div className="flex items-center justify-between">
          <button onClick={() => { resetCreateForm(); setView('list'); }} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 font-semibold transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Purchase Invoices
          </button>
          <h3 className="text-lg font-bold text-slate-800">Record Purchase Invoice</h3>
        </div>

        <div className="grid lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600" /> Supplier / Manufacturer
              </h4>
              <input
                type="text"
                value={supplier}
                onChange={e => setSupplier(e.target.value)}
                placeholder="e.g. Cipla"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-semibold text-slate-800 text-sm">Line Items</h4>

              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-44 overflow-y-auto bg-slate-50/40">
                {items.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">No items added yet.</p>
                ) : (
                  items.map((it, idx) => (
                    <div key={idx} className="flex justify-between items-center px-3 py-2.5 text-xs">
                      <div>
                        <span className="text-slate-700 font-medium">{it.medicineName}</span>
                        <span className="text-slate-400"> · {it.manufacturer} · Batch {it.batchNo} · Qty {it.quantity}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-slate-600">₹{it.total.toFixed(2)}</span>
                        <button onClick={() => removeItem(idx)} className="text-slate-300 hover:text-rose-500 transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={draft.medicineId}
                  onChange={e => {
                    const med = medicines.find(m => m.id === e.target.value);
                    setDraft(prev => ({ ...prev, medicineId: e.target.value, medicineName: med?.name ?? '' }));
                  }}
                  className="col-span-2 px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value="">Select medicine…</option>
                  {medicines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>

                <input
                  type="text"
                  list="known-manufacturers"
                  placeholder="Manufacturer"
                  value={draft.manufacturer}
                  onChange={e => setDraft(prev => ({ ...prev, manufacturer: e.target.value }))}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <datalist id="known-manufacturers">
                  {knownManufacturersFor(draft.medicineId).map(m => <option key={m} value={m} />)}
                </datalist>

                <input
                  type="text"
                  placeholder="Batch No"
                  value={draft.batchNo}
                  onChange={e => setDraft(prev => ({ ...prev, batchNo: e.target.value }))}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />

                <div>
                  <label className="block text-[9px] text-slate-400 font-semibold mb-0.5">Expiry Date</label>
                  <input
                    type="date"
                    value={draft.expiryDate}
                    onChange={e => setDraft(prev => ({ ...prev, expiryDate: e.target.value }))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 font-semibold mb-0.5">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={draft.quantity}
                    onChange={e => setDraft(prev => ({ ...prev, quantity: e.target.value }))}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Cost per unit (₹)"
                  value={draft.costPerUnit}
                  onChange={e => setDraft(prev => ({ ...prev, costPerUnit: e.target.value }))}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <button
                  onClick={addItem}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  + Add Line Item
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
              <h4 className="font-semibold text-slate-800 text-sm">Payment Status</h4>
              <div className="flex gap-2">
                {(['paid', 'pending', 'unpaid'] as const).map(s => {
                  const cfg = STATUS_CONFIG[s];
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={s}
                      onClick={() => setPaymentStatus(s)}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border rounded-lg text-xs font-semibold transition-all ${
                        paymentStatus === s ? `${cfg.bg} border-current` : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {cfg.label}
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Notes (optional)..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
              />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 sticky top-4">
              <h4 className="font-bold text-slate-800 text-sm border-b pb-2 border-slate-100">Purchase Summary</h4>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600"><span>Items ({items.length})</span><span>₹{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-slate-600"><span>Tax (5%)</span><span>₹{tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm font-black text-slate-800 border-t pt-2 mt-1"><span>Total</span><span className="text-blue-600">₹{total.toFixed(2)}</span></div>
              </div>
              <button
                onClick={saveInvoice}
                disabled={!supplier.trim() || items.length === 0}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold transition-all shadow flex items-center justify-center gap-2"
              >
                <Receipt className="w-4 h-4" /> Save & Receive Stock
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── LIST VIEW ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Spend (Paid)</p>
            <p className="text-2xl font-black text-emerald-700 mt-0.5">₹{totalSpend.toFixed(0)}</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><IndianRupee className="w-5 h-5" /></div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Outstanding</p>
            <p className="text-2xl font-black text-amber-600 mt-0.5">₹{pendingSpend.toFixed(0)}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Clock className="w-5 h-5" /></div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Purchase Invoices</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{invoices.length}</p>
          </div>
          <div className="p-3 bg-slate-100 text-slate-600 rounded-xl"><Receipt className="w-5 h-5" /></div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Unpaid Invoices</p>
            <p className="text-2xl font-black text-rose-600 mt-0.5">{invoices.filter(i => i.paymentStatus === 'unpaid').length}</p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl"><Ban className="w-5 h-5" /></div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search supplier or invoice ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex gap-1">
            {(['all', 'paid', 'pending', 'unpaid'] as const).map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize border transition-all ${
                  filterStatus === s ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => { resetCreateForm(); setView('create'); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Record Purchase
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-wider">
              <th className="p-4">Invoice ID</th>
              <th className="p-4">Supplier</th>
              <th className="p-4">Items</th>
              <th className="p-4">Date</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {filteredInvoices.length === 0 ? (
              <tr><td colSpan={7} className="p-10 text-center text-slate-400">No purchase invoices found.</td></tr>
            ) : (
              filteredInvoices.map(inv => {
                const cfg = STATUS_CONFIG[inv.paymentStatus];
                const StatusIcon = cfg.icon;
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-800">{inv.id}</td>
                    <td className="p-4 font-semibold text-slate-700">{inv.supplier}</td>
                    <td className="p-4 text-slate-500">{inv.items.length} item{inv.items.length !== 1 ? 's' : ''}</td>
                    <td className="p-4 text-slate-500">{new Date(inv.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 font-mono font-bold text-slate-800">₹{inv.total.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${cfg.bg}`}>
                        <StatusIcon className="w-3 h-3" /> {cfg.label}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openInvoice(inv)} title="View" className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        {inv.paymentStatus !== 'paid' && (
                          <button onClick={() => markPaid(inv.id)} title="Mark as Paid" className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button onClick={() => handleDelete(inv.id)} title="Delete" className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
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
      </div>
    </div>
  );
};
