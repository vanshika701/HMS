'use client';

import React, { useState, useEffect } from 'react';
import { mockDb, MedicineBatch } from '@/lib/mockDb';
import {
  Search, Package, AlertTriangle, CalendarClock, Boxes,
  IndianRupee,
} from 'lucide-react';

type FilterMode = 'all' | 'low' | 'expiring' | 'expired';

export const InventoryView: React.FC = () => {
  const [batches, setBatches] = useState<MedicineBatch[]>([]);
  const [lowStock, setLowStock] = useState<ReturnType<typeof mockDb.getLowStockMedicines>>([]);
  const [expiring, setExpiring] = useState<MedicineBatch[]>([]);
  const [expired, setExpired] = useState<MedicineBatch[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const load = () => {
    setBatches(mockDb.getBatches());
    setLowStock(mockDb.getLowStockMedicines());
    setExpiring(mockDb.getExpiringBatches(30));
    setExpired(mockDb.getExpiredBatches());
  };

  useEffect(() => { load(); }, []);

  const totalUnits = batches.reduce((s, b) => s + b.quantity, 0);
  const totalCostValue = batches.reduce((s, b) => s + b.quantity * b.costPerUnit, 0);
  const expiringIds = new Set(expiring.map(b => b.id));
  const expiredIds = new Set(expired.map(b => b.id));

  const daysUntil = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const filtered = batches
    .filter(b => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        b.medicineName.toLowerCase().includes(q) ||
        b.manufacturer.toLowerCase().includes(q) ||
        b.batchNo.toLowerCase().includes(q);
      const matchMode =
        filterMode === 'all' ? true :
        filterMode === 'low' ? lowStock.some(l => l.medicine.id === b.medicineId) :
        filterMode === 'expiring' ? expiringIds.has(b.id) :
        expiredIds.has(b.id);
      return matchSearch && matchMode && b.quantity > 0;
    })
    .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Units in Stock</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{totalUnits.toLocaleString()}</p>
            <p className="text-[10px] text-slate-400">across {batches.filter(b => b.quantity > 0).length} batches</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Boxes className="w-5 h-5" /></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Inventory Value (cost)</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">₹{totalCostValue.toFixed(0)}</p>
            <p className="text-[10px] text-slate-400">at purchase price</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><IndianRupee className="w-5 h-5" /></div>
        </div>

        <div className={`bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between ${lowStock.length > 0 ? 'border-amber-200' : 'border-slate-200'}`}>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Low Stock Medicines</p>
            <p className={`text-2xl font-black mt-0.5 ${lowStock.length > 0 ? 'text-amber-600' : 'text-slate-800'}`}>{lowStock.length}</p>
            <p className="text-[10px] text-slate-400">at/below reorder level</p>
          </div>
          <div className={`p-3 rounded-xl ${lowStock.length > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className={`bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between ${expired.length > 0 ? 'border-rose-200' : expiring.length > 0 ? 'border-amber-200' : 'border-slate-200'}`}>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Expiry Watch</p>
            <p className={`text-2xl font-black mt-0.5 ${expired.length > 0 ? 'text-rose-600' : expiring.length > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
              {expired.length + expiring.length}
            </p>
            <p className="text-[10px] text-slate-400">{expired.length} expired · {expiring.length} within 30 days</p>
          </div>
          <div className={`p-3 rounded-xl ${expired.length > 0 ? 'bg-rose-50 text-rose-600' : expiring.length > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
            <CalendarClock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Alert panels */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> Low Stock Alerts
          </h4>
          {lowStock.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">All medicines are above their reorder level.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {lowStock.map(({ medicine, totalStock }) => (
                <div key={medicine.id} className="flex items-center justify-between px-3 py-2 bg-amber-50/60 border border-amber-100 rounded-xl text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">{medicine.name}</p>
                    <p className="text-[10px] text-slate-400">Reorder level: {medicine.reorderLevel} {medicine.unit}s</p>
                  </div>
                  <span className="font-mono font-bold text-amber-700">{totalStock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 mb-3">
            <CalendarClock className="w-4 h-4 text-rose-500" /> Expiry Alerts
          </h4>
          {expired.length === 0 && expiring.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No batches expiring within 30 days.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {[...expired, ...expiring].map(b => {
                const days = daysUntil(b.expiryDate);
                const isExpired = days < 0;
                return (
                  <div key={b.id} className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs border ${isExpired ? 'bg-rose-50/60 border-rose-100' : 'bg-amber-50/60 border-amber-100'}`}>
                    <div>
                      <p className="font-semibold text-slate-800">{b.medicineName} <span className="text-[10px] text-slate-400">({b.manufacturer})</span></p>
                      <p className="text-[10px] text-slate-400">Batch {b.batchNo} · {b.quantity} units</p>
                    </div>
                    <span className={`font-mono font-bold ${isExpired ? 'text-rose-700' : 'text-amber-700'}`}>
                      {isExpired ? `Expired ${Math.abs(days)}d ago` : `${days}d left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Batch table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search medicine, manufacturer, or batch no..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs w-72 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex gap-1">
            {(['all', 'low', 'expiring', 'expired'] as const).map(m => (
              <button
                key={m}
                onClick={() => setFilterMode(m)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize border transition-all ${
                  filterMode === m
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {m === 'low' ? 'Low Stock' : m === 'expiring' ? 'Expiring Soon' : m}
              </button>
            ))}
          </div>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-wider">
              <th className="p-4">Medicine</th>
              <th className="p-4">Manufacturer</th>
              <th className="p-4">Batch No</th>
              <th className="p-4">Expiry</th>
              <th className="p-4">Quantity</th>
              <th className="p-4">Cost / Unit</th>
              <th className="p-4">Received</th>
              <th className="p-4">Purchase Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-slate-400">
                  <Boxes className="w-8 h-8 mx-auto text-slate-200 mb-2" />
                  <p>No batches found.</p>
                </td>
              </tr>
            ) : (
              filtered.map(b => {
                const days = daysUntil(b.expiryDate);
                const isExpired = days < 0;
                const isExpiringSoon = !isExpired && days <= 30;
                return (
                  <tr key={b.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="p-4 font-bold text-slate-800">{b.medicineName}</td>
                    <td className="p-4 text-slate-600">{b.manufacturer}</td>
                    <td className="p-4 font-mono text-slate-500">{b.batchNo}</td>
                    <td className="p-4">
                      <span className={`font-mono ${isExpired ? 'text-rose-600 font-bold' : isExpiringSoon ? 'text-amber-600 font-bold' : 'text-slate-600'}`}>
                        {new Date(b.expiryDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-slate-700">{b.quantity}</td>
                    <td className="p-4 font-mono text-slate-600">₹{b.costPerUnit.toFixed(2)}</td>
                    <td className="p-4 text-slate-500">{new Date(b.receivedAt).toLocaleDateString()}</td>
                    <td className="p-4 font-mono text-slate-500">{b.purchaseInvoiceId ?? '—'}</td>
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
