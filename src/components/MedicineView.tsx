'use client';

import React, { useState, useEffect } from 'react';
import { mockDb, MedicineCatalogEntry } from '@/lib/mockDb';
import { useToast } from '@/context/ToastContext';
import {
  Plus, Search, Pill, Edit2, Trash2, Check, X,
  Package, IndianRupee, Tag, ToggleLeft, ToggleRight,
  ChevronDown, AlertCircle, Factory,
} from 'lucide-react';

const CATEGORIES = [
  'Analgesic', 'Antibiotic', 'Antihistamine', 'Antidiabetic',
  'Cardiac', 'GI', 'IV Fluids', 'NSAID', 'Opioid Analgesic',
  'Respiratory', 'Vitamin / Supplement', 'Other',
];

const UNITS = ['tablet', 'capsule', 'vial', 'bottle', 'inhaler', 'sachet', 'injection', 'syrup (ml)', 'cream (g)', 'drop'];

const CATEGORY_COLORS: Record<string, string> = {
  Analgesic: 'bg-orange-50 text-orange-700 border-orange-200',
  Antibiotic: 'bg-blue-50 text-blue-700 border-blue-200',
  Antihistamine: 'bg-purple-50 text-purple-700 border-purple-200',
  Antidiabetic: 'bg-teal-50 text-teal-700 border-teal-200',
  Cardiac: 'bg-rose-50 text-rose-700 border-rose-200',
  GI: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  'IV Fluids': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  NSAID: 'bg-amber-50 text-amber-700 border-amber-200',
  'Opioid Analgesic': 'bg-red-50 text-red-700 border-red-200',
  Respiratory: 'bg-sky-50 text-sky-700 border-sky-200',
  'Vitamin / Supplement': 'bg-lime-50 text-lime-700 border-lime-200',
};

const categoryColor = (cat: string) =>
  CATEGORY_COLORS[cat] ?? 'bg-slate-100 text-slate-600 border-slate-200';

export const MedicineView: React.FC = () => {
  const { toast } = useToast();

  const [medicines, setMedicines] = useState<MedicineCatalogEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Manufacturer dropdown selection per medicine row
  const [selectedManufacturer, setSelectedManufacturer] = useState<Record<string, string>>({});

  // Inline price edit (scoped to medicineId + manufacturer)
  const [editingPrice, setEditingPrice] = useState<{ medicineId: string; manufacturer: string } | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState('');

  // Add manufacturer inline form
  const [addingManufacturerFor, setAddingManufacturerFor] = useState<string | null>(null);
  const [newManufacturerName, setNewManufacturerName] = useState('');
  const [newManufacturerPrice, setNewManufacturerPrice] = useState('');

  // Add medicine form
  const [showAddForm, setShowAddForm] = useState(false);
  const [formName, setFormName] = useState('');
  const [formGeneric, setFormGeneric] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formUnit, setFormUnit] = useState(UNITS[0]);
  const [formManufacturer, setFormManufacturer] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formReorderLevel, setFormReorderLevel] = useState('50');

  const load = () => setMedicines(mockDb.getMedicines());

  useEffect(() => { load(); }, []);

  const manufacturerFor = (med: MedicineCatalogEntry): string =>
    selectedManufacturer[med.id] ?? med.manufacturers[0]?.manufacturer ?? '';

  // Stats
  const activeMeds = medicines.filter(m => m.isActive);
  const categories = [...new Set(medicines.map(m => m.category))].sort();
  const allActivePrices = activeMeds.flatMap(m => m.manufacturers.map(opt => opt.pricePerUnit));
  const avgPrice = allActivePrices.length
    ? allActivePrices.reduce((s, p) => s + p, 0) / allActivePrices.length
    : 0;
  const lowStockCount = mockDb.getLowStockMedicines().length;

  const filtered = medicines.filter(m => {
    const matchSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.genericName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.manufacturers.some(opt => opt.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchCat = categoryFilter === 'all' || m.category === categoryFilter;
    const matchStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? m.isActive : !m.isActive);
    return matchSearch && matchCat && matchStatus;
  });

  // Price edit (per manufacturer)
  const startPriceEdit = (med: MedicineCatalogEntry, manufacturer: string, currentPrice: number) => {
    setEditingPrice({ medicineId: med.id, manufacturer });
    setEditingPriceValue(currentPrice.toFixed(2));
  };
  const savePriceEdit = () => {
    if (!editingPrice) return;
    const val = parseFloat(editingPriceValue);
    if (isNaN(val) || val < 0) {
      toast('Invalid Price', 'Enter a valid positive number.', 'error');
      return;
    }
    mockDb.updateManufacturerOption(editingPrice.medicineId, editingPrice.manufacturer, { pricePerUnit: val });
    load();
    setEditingPrice(null);
    toast('Price Updated', 'Manufacturer price saved.', 'success');
  };

  // Add manufacturer option
  const startAddManufacturer = (med: MedicineCatalogEntry) => {
    setAddingManufacturerFor(med.id);
    setNewManufacturerName('');
    setNewManufacturerPrice('');
  };
  const saveAddManufacturer = (med: MedicineCatalogEntry) => {
    const price = parseFloat(newManufacturerPrice);
    if (!newManufacturerName.trim()) { toast('Required', 'Manufacturer name is required.', 'error'); return; }
    if (isNaN(price) || price < 0) { toast('Invalid Price', 'Enter a valid price.', 'error'); return; }
    try {
      mockDb.addManufacturerOption(med.id, { manufacturer: newManufacturerName.trim(), pricePerUnit: price });
      setSelectedManufacturer(prev => ({ ...prev, [med.id]: newManufacturerName.trim() }));
      load();
      toast('Manufacturer Added', `${newManufacturerName} option added for ${med.name}.`, 'success');
      setAddingManufacturerFor(null);
    } catch (err) {
      toast('Error', err instanceof Error ? err.message : 'Failed to add manufacturer.', 'error');
    }
  };

  const removeManufacturer = (med: MedicineCatalogEntry, manufacturer: string) => {
    if (med.manufacturers.length === 1) {
      toast('Cannot Remove', 'A medicine needs at least one manufacturer option. Add another before removing this one.', 'warning');
      return;
    }
    mockDb.removeManufacturerOption(med.id, manufacturer);
    setSelectedManufacturer(prev => ({ ...prev, [med.id]: med.manufacturers.find(m => m.manufacturer !== manufacturer)?.manufacturer ?? '' }));
    load();
    toast('Removed', `${manufacturer} option removed from ${med.name}.`, 'warning');
  };

  // Toggle active
  const toggleActive = (med: MedicineCatalogEntry) => {
    mockDb.updateMedicine(med.id, { isActive: !med.isActive });
    load();
    toast(
      med.isActive ? 'Deactivated' : 'Activated',
      `${med.name} is now ${med.isActive ? 'inactive' : 'active'}.`,
      med.isActive ? 'warning' : 'success'
    );
  };

  // Delete
  const handleDelete = (med: MedicineCatalogEntry) => {
    mockDb.deleteMedicine(med.id);
    load();
    toast('Removed', `${med.name} deleted from catalog.`, 'warning');
  };

  // Add form submit
  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(formPrice);
    const reorderLevel = parseInt(formReorderLevel, 10);
    if (!formName.trim()) { toast('Required', 'Medicine name is required.', 'error'); return; }
    if (!formManufacturer.trim()) { toast('Required', 'At least one manufacturer is required.', 'error'); return; }
    if (isNaN(price) || price < 0) { toast('Invalid Price', 'Enter a valid price.', 'error'); return; }
    if (isNaN(reorderLevel) || reorderLevel < 0) { toast('Invalid Reorder Level', 'Enter a valid non-negative number.', 'error'); return; }

    mockDb.addMedicine({
      name: formName.trim(),
      genericName: formGeneric.trim() || undefined,
      category: formCategory,
      unit: formUnit,
      manufacturers: [{ manufacturer: formManufacturer.trim(), pricePerUnit: price }],
      reorderLevel,
      isActive: true,
    });

    load();
    toast('Medicine Added', `${formName} added to catalog. Use Purchases to receive opening stock.`, 'success');
    setShowAddForm(false);
    setFormName(''); setFormGeneric(''); setFormCategory(CATEGORIES[0]);
    setFormUnit(UNITS[0]); setFormManufacturer(''); setFormPrice(''); setFormReorderLevel('50');
  };

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Medicines</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{medicines.length}</p>
            <p className="text-[10px] text-slate-400">{activeMeds.length} active</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Pill className="w-5 h-5" /></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Categories</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{categories.length}</p>
            <p className="text-[10px] text-slate-400">drug categories</p>
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><Tag className="w-5 h-5" /></div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Avg Price</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">₹{avgPrice.toFixed(2)}</p>
            <p className="text-[10px] text-slate-400">per unit, across manufacturers</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><IndianRupee className="w-5 h-5" /></div>
        </div>

        <div className={`bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between ${lowStockCount > 0 ? 'border-amber-200' : 'border-slate-200'}`}>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Low Stock</p>
            <p className={`text-2xl font-black mt-0.5 ${lowStockCount > 0 ? 'text-amber-600' : 'text-slate-800'}`}>{lowStockCount}</p>
            <p className="text-[10px] text-slate-400">at/below reorder level</p>
          </div>
          <div className={`p-3 rounded-xl ${lowStockCount > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
            <Package className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search medicine, generic, or manufacturer..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Category filter */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-700"
            >
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          </div>

          {/* Status filter */}
          <div className="flex gap-1">
            {(['all', 'active', 'inactive'] as const).map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize border transition-all ${
                  statusFilter === s
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Add Medicine
        </button>
      </div>

      {/* Medicine Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-wider">
              <th className="p-4">Medicine / Generic</th>
              <th className="p-4">Category</th>
              <th className="p-4">Unit</th>
              <th className="p-4">Manufacturer</th>
              <th className="p-4">Price / Unit</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-slate-400">
                  <Pill className="w-8 h-8 mx-auto text-slate-200 mb-2" />
                  <p>No medicines found{searchQuery ? ` matching "${searchQuery}"` : ''}.</p>
                </td>
              </tr>
            ) : (
              filtered.map(med => {
                const activeManufacturer = manufacturerFor(med);
                const activeOption = med.manufacturers.find(m => m.manufacturer === activeManufacturer);
                const stockForManufacturer = activeManufacturer ? mockDb.getStockFor(med.id, activeManufacturer) : 0;
                const totalStock = mockDb.getStockFor(med.id);
                const isLowStock = totalStock <= med.reorderLevel;
                const isEditingThis = editingPrice?.medicineId === med.id && editingPrice.manufacturer === activeManufacturer;
                const isAddingManufacturer = addingManufacturerFor === med.id;

                return (
                  <tr key={med.id} className={`hover:bg-slate-50/40 transition-colors align-top ${!med.isActive ? 'opacity-60' : ''}`}>
                    <td className="p-4">
                      <p className="font-bold text-slate-800">{med.name}</p>
                      {med.genericName && (
                        <p className="text-[10px] text-slate-400 mt-0.5 italic">{med.genericName}</p>
                      )}
                    </td>

                    <td className="p-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${categoryColor(med.category)}`}>
                        {med.category}
                      </span>
                    </td>

                    <td className="p-4 text-slate-500 capitalize">{med.unit}</td>

                    {/* Manufacturer dropdown */}
                    <td className="p-4 min-w-[160px]">
                      {isAddingManufacturer ? (
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            autoFocus
                            placeholder="Manufacturer name"
                            value={newManufacturerName}
                            onChange={e => setNewManufacturerName(e.target.value)}
                            className="w-full px-2 py-1 border border-blue-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              placeholder="Price"
                              value={newManufacturerPrice}
                              onChange={e => setNewManufacturerPrice(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && saveAddManufacturer(med)}
                              className="w-20 px-2 py-1 border border-blue-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button onClick={() => saveAddManufacturer(med)} className="p-1 text-emerald-500 hover:text-emerald-700">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setAddingManufacturerFor(null)} className="p-1 text-slate-400 hover:text-rose-500">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <div className="relative flex-1">
                            <select
                              value={activeManufacturer}
                              onChange={e => setSelectedManufacturer(prev => ({ ...prev, [med.id]: e.target.value }))}
                              className="w-full appearance-none pl-2 pr-6 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-700"
                            >
                              {med.manufacturers.length === 0 && <option value="">No manufacturers</option>}
                              {med.manufacturers.map(opt => (
                                <option key={opt.manufacturer} value={opt.manufacturer}>{opt.manufacturer}</option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-1.5 top-2 w-3 h-3 text-slate-400 pointer-events-none" />
                          </div>
                          {med.manufacturers.length > 0 && (
                            <button
                              onClick={() => removeManufacturer(med, activeManufacturer)}
                              title="Remove this manufacturer option"
                              className="p-1 text-slate-300 hover:text-rose-500 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => startAddManufacturer(med)}
                            title="Add another manufacturer"
                            className="p-1 text-slate-300 hover:text-blue-600 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Editable price (scoped to selected manufacturer) */}
                    <td className="p-4">
                      {!activeOption ? (
                        <span className="text-slate-400">—</span>
                      ) : isEditingThis ? (
                        <div className="flex items-center gap-1">
                          <span className="text-slate-400 text-xs">₹</span>
                          <input
                            type="number"
                            value={editingPriceValue}
                            onChange={e => setEditingPriceValue(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') savePriceEdit(); if (e.key === 'Escape') setEditingPrice(null); }}
                            className="w-20 px-2 py-1 border border-blue-400 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                            autoFocus
                          />
                          <button onClick={savePriceEdit} className="p-1 text-emerald-500 hover:text-emerald-700">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setEditingPrice(null)} className="p-1 text-slate-400 hover:text-rose-500">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => startPriceEdit(med, activeManufacturer, activeOption.pricePerUnit)}
                          className="flex items-center gap-1.5 font-mono font-bold text-slate-800 hover:text-blue-600 group"
                          title="Click to edit price for this manufacturer"
                        >
                          ₹{activeOption.pricePerUnit.toFixed(2)}
                          <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500" />
                        </button>
                      )}
                    </td>

                    <td className="p-4">
                      <div className={`flex items-center gap-1.5 font-mono font-bold ${isLowStock ? 'text-amber-600' : 'text-slate-700'}`}>
                        {isLowStock && <AlertCircle className="w-3 h-3" />}
                        {stockForManufacturer}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{totalStock} total · reorder @ {med.reorderLevel}</p>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => toggleActive(med)}
                        className={`flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full border transition-colors ${
                          med.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {med.isActive
                          ? <><ToggleRight className="w-3.5 h-3.5" /> Active</>
                          : <><ToggleLeft className="w-3.5 h-3.5" /> Inactive</>}
                      </button>
                    </td>

                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(med)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {filtered.length > 0 && (
          <div className="px-4 py-2.5 bg-slate-50/50 border-t text-[10px] text-slate-400 flex justify-between">
            <span>Showing {filtered.length} of {medicines.length} medicines</span>
            <span>
              Stock value (selling price):{' '}
              <strong className="text-slate-600">
                ₹{filtered.filter(m => m.isActive).reduce((s, m) =>
                  s + m.manufacturers.reduce((ms, opt) => ms + opt.pricePerUnit * mockDb.getStockFor(m.id, opt.manufacturer), 0), 0
                ).toFixed(2)}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* Add Medicine Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-800">Add New Medicine</h4>
              <button onClick={() => setShowAddForm(false)} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">Brand / Trade Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Paracetamol 500mg"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">Generic / INN Name</label>
                  <input
                    type="text"
                    value={formGeneric}
                    onChange={e => setFormGeneric(e.target.value)}
                    placeholder="e.g. Acetaminophen"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">Category *</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">Dispensing Unit *</label>
                  <select
                    value={formUnit}
                    onChange={e => setFormUnit(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">Reorder Level *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    value={formReorderLevel}
                    onChange={e => setFormReorderLevel(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div className="col-span-2 border-t border-slate-100 pt-3">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <Factory className="w-3.5 h-3.5" /> First Manufacturer (more can be added later)
                  </p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">Manufacturer *</label>
                  <input
                    type="text"
                    required
                    value={formManufacturer}
                    onChange={e => setFormManufacturer(e.target.value)}
                    placeholder="e.g. Cipla"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wide mb-1">Price per Unit (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formPrice}
                    onChange={e => setFormPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <p className="text-[10px] text-slate-400 bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                Opening stock isn&apos;t set here — record a Purchase Invoice from this manufacturer in the Purchases tab to receive stock into inventory.
              </p>

              <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow transition-colors"
                >
                  Add to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
