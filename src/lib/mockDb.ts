// LocalStorage Mock Database for Settlement Sense PMS
// Used when Firebase environment variables are not configured

export interface Patient {
  id: string;
  name: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  phone: string;
  email?: string;
  address?: string;
  insuranceProvider?: string;
  insurancePolicyNo?: string;
  allergies?: string[];
  createdAt: string;
}

export interface QueueEntry {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  doctorName: string;
  doctorId: string;
  checkInTime: string;
  status: 'waiting' | 'in-consultation' | 'completed' | 'cancelled';
  priority: 'regular' | 'urgent' | 'emergency';
  symptoms?: string;
  vitals?: {
    bp: string;
    temp: string;
    pulse: string;
    weight: string;
  };
}

export interface Medication {
  medicineName: string;
  dosage: string;
  frequency: string; // e.g. "1-0-1"
  duration: string; // e.g. "5 days"
  instructions?: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  symptoms: string;
  diagnosis: string;
  vitals: {
    bp: string;
    temp: string;
    pulse: string;
    weight: string;
  };
  notes?: string;
  prescription: Medication[];
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'frontdesk' | 'doctor' | 'admin';
  specialty?: string;
  status: 'active' | 'inactive';
}

export interface ManufacturerOption {
  manufacturer: string;
  pricePerUnit: number; // selling price in INR
}

export interface MedicineCatalogEntry {
  id: string;
  name: string;
  genericName?: string;
  category: string;
  unit: string;
  manufacturers: ManufacturerOption[];
  reorderLevel: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface MedicineBatch {
  id: string;
  medicineId: string;
  medicineName: string;
  manufacturer: string;
  batchNo: string;
  expiryDate: string; // ISO date
  quantity: number;
  costPerUnit: number; // purchase price paid, INR
  receivedAt: string;
  purchaseInvoiceId?: string;
}

export interface PurchaseInvoiceItem {
  medicineId: string;
  medicineName: string;
  manufacturer: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  costPerUnit: number;
  total: number;
}

export interface PurchaseInvoice {
  id: string;
  supplier: string;
  items: PurchaseInvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentStatus: 'paid' | 'pending' | 'unpaid';
  receivedBy: string;
  createdAt: string;
  paidAt?: string;
  notes?: string;
}

export interface InvoiceItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  patientId: string;
  patientName: string;
  doctorName?: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'insurance';
  paymentStatus: 'paid' | 'pending' | 'unpaid';
  issuedBy: string;
  createdAt: string;
  paidAt?: string;
  notes?: string;
  consultationId?: string;
  prescriptionUploadId?: string;
}

export interface PrescriptionUpload {
  id: string;
  patientId: string;
  fileName: string;
  fileType: string;
  dataUrl: string;
  uploadedBy: string;
  uploadedAt: string;
}

const SEED_DOCTORS: Staff[] = [
  { id: 'doc-1', name: 'Dr. Sarah Jenkins', email: 'sarah.j@hospital.com', role: 'doctor', specialty: 'Cardiology', status: 'active' },
  { id: 'doc-2', name: 'Dr. Robert Chen', email: 'robert.c@hospital.com', role: 'doctor', specialty: 'Pediatrics', status: 'active' },
  { id: 'doc-3', name: 'Dr. Amanda Vance', email: 'amanda.v@hospital.com', role: 'doctor', specialty: 'General Medicine', status: 'active' },
];

const SEED_MEDICINES: MedicineCatalogEntry[] = [
  { id: 'med-001', name: 'Paracetamol 500mg', genericName: 'Acetaminophen', category: 'Analgesic', unit: 'tablet', manufacturers: [{ manufacturer: 'Cipla', pricePerUnit: 2 }, { manufacturer: 'Sun Pharma', pricePerUnit: 2.5 }, { manufacturer: 'Generic Pharma', pricePerUnit: 1.5 }], reorderLevel: 100, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-002', name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', category: 'Antibiotic', unit: 'capsule', manufacturers: [{ manufacturer: 'Cipla', pricePerUnit: 12 }, { manufacturer: 'Mankind', pricePerUnit: 14 }], reorderLevel: 80, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-003', name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', category: 'NSAID', unit: 'tablet', manufacturers: [{ manufacturer: 'Sun Pharma', pricePerUnit: 3 }, { manufacturer: 'Generic Pharma', pricePerUnit: 2.5 }], reorderLevel: 100, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-004', name: 'Metformin 500mg', genericName: 'Metformin HCl', category: 'Antidiabetic', unit: 'tablet', manufacturers: [{ manufacturer: 'USV', pricePerUnit: 3 }, { manufacturer: 'Mankind', pricePerUnit: 3.5 }], reorderLevel: 100, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-005', name: 'Lisinopril 10mg', genericName: 'Lisinopril', category: 'Cardiac', unit: 'tablet', manufacturers: [{ manufacturer: 'CardioMed', pricePerUnit: 10 }], reorderLevel: 50, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-006', name: 'Cetirizine 10mg', genericName: 'Cetirizine HCl', category: 'Antihistamine', unit: 'tablet', manufacturers: [{ manufacturer: 'Cipla', pricePerUnit: 2 }, { manufacturer: 'Generic Pharma', pricePerUnit: 1.8 }], reorderLevel: 100, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-007', name: 'Omeprazole 20mg', genericName: 'Omeprazole', category: 'GI', unit: 'capsule', manufacturers: [{ manufacturer: 'Sun Pharma', pricePerUnit: 6 }], reorderLevel: 50, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-008', name: 'Aspirin 75mg', genericName: 'Acetylsalicylic Acid', category: 'Cardiac', unit: 'tablet', manufacturers: [{ manufacturer: 'Generic Pharma', pricePerUnit: 1 }], reorderLevel: 150, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-009', name: 'Azithromycin 250mg', genericName: 'Azithromycin', category: 'Antibiotic', unit: 'tablet', manufacturers: [{ manufacturer: 'Cipla', pricePerUnit: 18 }, { manufacturer: 'Mankind', pricePerUnit: 20 }], reorderLevel: 50, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-010', name: 'Dextrose 5% IV 500ml', genericName: 'Dextrose', category: 'IV Fluids', unit: 'bottle', manufacturers: [{ manufacturer: 'InfusaMed', pricePerUnit: 60 }], reorderLevel: 30, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-011', name: 'Normal Saline 0.9% IV 500ml', genericName: 'Sodium Chloride', category: 'IV Fluids', unit: 'bottle', manufacturers: [{ manufacturer: 'InfusaMed', pricePerUnit: 55 }], reorderLevel: 30, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-012', name: 'Atorvastatin 20mg', genericName: 'Atorvastatin Calcium', category: 'Cardiac', unit: 'tablet', manufacturers: [{ manufacturer: 'LipidCare', pricePerUnit: 8 }], reorderLevel: 60, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-013', name: 'Insulin Glargine 100U/ml', genericName: 'Insulin Glargine', category: 'Antidiabetic', unit: 'vial', manufacturers: [{ manufacturer: 'Sanofi', pricePerUnit: 650 }, { manufacturer: 'Biocon', pricePerUnit: 580 }], reorderLevel: 20, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-014', name: 'Salbutamol Inhaler 100mcg', genericName: 'Albuterol', category: 'Respiratory', unit: 'inhaler', manufacturers: [{ manufacturer: 'Cipla', pricePerUnit: 150 }], reorderLevel: 20, isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'med-015', name: 'Morphine Sulfate 10mg/ml', genericName: 'Morphine Sulfate', category: 'Opioid Analgesic', unit: 'vial', manufacturers: [{ manufacturer: 'PainCare Rx', pricePerUnit: 120 }], reorderLevel: 10, isActive: false, createdAt: '2026-01-01T00:00:00Z' },
];

const SEED_BATCHES: MedicineBatch[] = [
  // Cipla — PINV-001
  { id: 'batch-001', medicineId: 'med-001', medicineName: 'Paracetamol 500mg', manufacturer: 'Cipla', batchNo: 'PCT-CIP-001', expiryDate: '2027-03-01', quantity: 250, costPerUnit: 1.2, receivedAt: '2026-01-05T00:00:00Z', purchaseInvoiceId: 'PINV-001' },
  { id: 'batch-002', medicineId: 'med-006', medicineName: 'Cetirizine 10mg', manufacturer: 'Cipla', batchNo: 'CET-CIP-001', expiryDate: '2027-02-15', quantity: 200, costPerUnit: 1.3, receivedAt: '2026-01-05T00:00:00Z', purchaseInvoiceId: 'PINV-001' },
  { id: 'batch-003', medicineId: 'med-009', medicineName: 'Azithromycin 250mg', manufacturer: 'Cipla', batchNo: 'AZI-CIP-001', expiryDate: '2027-03-10', quantity: 60, costPerUnit: 14, receivedAt: '2026-01-05T00:00:00Z', purchaseInvoiceId: 'PINV-001' },
  { id: 'batch-004', medicineId: 'med-014', medicineName: 'Salbutamol Inhaler 100mcg', manufacturer: 'Cipla', batchNo: 'SAL-CIP-001', expiryDate: '2027-06-01', quantity: 60, costPerUnit: 110, receivedAt: '2026-01-05T00:00:00Z', purchaseInvoiceId: 'PINV-001' },
  // Sun Pharma — PINV-002
  { id: 'batch-005', medicineId: 'med-001', medicineName: 'Paracetamol 500mg', manufacturer: 'Sun Pharma', batchNo: 'PCT-SUN-001', expiryDate: '2027-05-01', quantity: 150, costPerUnit: 1.6, receivedAt: '2026-01-10T00:00:00Z', purchaseInvoiceId: 'PINV-002' },
  { id: 'batch-006', medicineId: 'med-003', medicineName: 'Ibuprofen 400mg', manufacturer: 'Sun Pharma', batchNo: 'IBU-SUN-001', expiryDate: '2027-06-01', quantity: 180, costPerUnit: 2, receivedAt: '2026-01-10T00:00:00Z', purchaseInvoiceId: 'PINV-002' },
  { id: 'batch-007', medicineId: 'med-007', medicineName: 'Omeprazole 20mg', manufacturer: 'Sun Pharma', batchNo: 'OME-SUN-001', expiryDate: '2027-01-20', quantity: 30, costPerUnit: 4.5, receivedAt: '2026-01-10T00:00:00Z', purchaseInvoiceId: 'PINV-002' },
  // Mankind — PINV-003 (pending payment)
  { id: 'batch-008', medicineId: 'med-002', medicineName: 'Amoxicillin 500mg', manufacturer: 'Mankind', batchNo: 'AMX-MAN-001', expiryDate: '2027-04-01', quantity: 80, costPerUnit: 10, receivedAt: '2026-06-10T00:00:00Z', purchaseInvoiceId: 'PINV-003' },
  { id: 'batch-009', medicineId: 'med-004', medicineName: 'Metformin 500mg', manufacturer: 'Mankind', batchNo: 'MET-MAN-001', expiryDate: '2027-03-01', quantity: 150, costPerUnit: 2.5, receivedAt: '2026-06-10T00:00:00Z', purchaseInvoiceId: 'PINV-003' },
  { id: 'batch-010', medicineId: 'med-009', medicineName: 'Azithromycin 250mg', manufacturer: 'Mankind', batchNo: 'AZI-MAN-001', expiryDate: '2027-05-10', quantity: 40, costPerUnit: 16, receivedAt: '2026-06-10T00:00:00Z', purchaseInvoiceId: 'PINV-003' },
  // Opening stock — no linked purchase invoice
  { id: 'batch-011', medicineId: 'med-001', medicineName: 'Paracetamol 500mg', manufacturer: 'Generic Pharma', batchNo: 'PCT-GEN-001', expiryDate: '2026-07-10', quantity: 100, costPerUnit: 1.0, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-012', medicineId: 'med-003', medicineName: 'Ibuprofen 400mg', manufacturer: 'Generic Pharma', batchNo: 'IBU-GEN-001', expiryDate: '2027-01-01', quantity: 120, costPerUnit: 1.8, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-013', medicineId: 'med-004', medicineName: 'Metformin 500mg', manufacturer: 'USV', batchNo: 'MET-USV-001', expiryDate: '2027-05-01', quantity: 250, costPerUnit: 2.0, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-014', medicineId: 'med-005', medicineName: 'Lisinopril 10mg', manufacturer: 'CardioMed', batchNo: 'LIS-CAR-001', expiryDate: '2027-04-01', quantity: 150, costPerUnit: 7.0, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-015', medicineId: 'med-006', medicineName: 'Cetirizine 10mg', manufacturer: 'Generic Pharma', batchNo: 'CET-GEN-001', expiryDate: '2027-06-15', quantity: 150, costPerUnit: 1.1, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-016', medicineId: 'med-008', medicineName: 'Aspirin 75mg', manufacturer: 'Generic Pharma', batchNo: 'ASP-GEN-001', expiryDate: '2027-07-01', quantity: 600, costPerUnit: 0.6, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-017', medicineId: 'med-010', medicineName: 'Dextrose 5% IV 500ml', manufacturer: 'InfusaMed', batchNo: 'DEX-INF-001', expiryDate: '2027-08-01', quantity: 80, costPerUnit: 42, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-018', medicineId: 'med-011', medicineName: 'Normal Saline 0.9% IV 500ml', manufacturer: 'InfusaMed', batchNo: 'SAL-INF-001', expiryDate: '2027-08-01', quantity: 100, costPerUnit: 38, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-019', medicineId: 'med-012', medicineName: 'Atorvastatin 20mg', manufacturer: 'LipidCare', batchNo: 'ATO-LIP-001', expiryDate: '2027-04-20', quantity: 180, costPerUnit: 5.5, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-020', medicineId: 'med-013', medicineName: 'Insulin Glargine 100U/ml', manufacturer: 'Sanofi', batchNo: 'INS-SAN-001', expiryDate: '2027-02-01', quantity: 15, costPerUnit: 480, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-021', medicineId: 'med-013', medicineName: 'Insulin Glargine 100U/ml', manufacturer: 'Biocon', batchNo: 'INS-BIO-001', expiryDate: '2027-03-01', quantity: 15, costPerUnit: 420, receivedAt: '2026-01-01T00:00:00Z' },
  { id: 'batch-022', medicineId: 'med-015', medicineName: 'Morphine Sulfate 10mg/ml', manufacturer: 'PainCare Rx', batchNo: 'MOR-PCR-001', expiryDate: '2026-12-01', quantity: 25, costPerUnit: 90, receivedAt: '2026-01-01T00:00:00Z' },
];

const SEED_PURCHASE_INVOICES: PurchaseInvoice[] = [
  {
    id: 'PINV-001',
    supplier: 'Cipla',
    items: [
      { medicineId: 'med-001', medicineName: 'Paracetamol 500mg', manufacturer: 'Cipla', batchNo: 'PCT-CIP-001', expiryDate: '2027-03-01', quantity: 250, costPerUnit: 1.2, total: 300 },
      { medicineId: 'med-006', medicineName: 'Cetirizine 10mg', manufacturer: 'Cipla', batchNo: 'CET-CIP-001', expiryDate: '2027-02-15', quantity: 200, costPerUnit: 1.3, total: 260 },
      { medicineId: 'med-009', medicineName: 'Azithromycin 250mg', manufacturer: 'Cipla', batchNo: 'AZI-CIP-001', expiryDate: '2027-03-10', quantity: 60, costPerUnit: 14, total: 840 },
      { medicineId: 'med-014', medicineName: 'Salbutamol Inhaler 100mcg', manufacturer: 'Cipla', batchNo: 'SAL-CIP-001', expiryDate: '2027-06-01', quantity: 60, costPerUnit: 110, total: 6600 },
    ],
    subtotal: 8000,
    tax: 400,
    total: 8400,
    paymentStatus: 'paid',
    receivedBy: 'Admin Manager',
    createdAt: '2026-01-05T00:00:00Z',
    paidAt: '2026-01-06T00:00:00Z',
  },
  {
    id: 'PINV-002',
    supplier: 'Sun Pharma',
    items: [
      { medicineId: 'med-001', medicineName: 'Paracetamol 500mg', manufacturer: 'Sun Pharma', batchNo: 'PCT-SUN-001', expiryDate: '2027-05-01', quantity: 150, costPerUnit: 1.6, total: 240 },
      { medicineId: 'med-003', medicineName: 'Ibuprofen 400mg', manufacturer: 'Sun Pharma', batchNo: 'IBU-SUN-001', expiryDate: '2027-06-01', quantity: 180, costPerUnit: 2, total: 360 },
      { medicineId: 'med-007', medicineName: 'Omeprazole 20mg', manufacturer: 'Sun Pharma', batchNo: 'OME-SUN-001', expiryDate: '2027-01-20', quantity: 30, costPerUnit: 4.5, total: 135 },
    ],
    subtotal: 735,
    tax: 36.75,
    total: 771.75,
    paymentStatus: 'paid',
    receivedBy: 'Admin Manager',
    createdAt: '2026-01-10T00:00:00Z',
    paidAt: '2026-01-11T00:00:00Z',
  },
  {
    id: 'PINV-003',
    supplier: 'Mankind',
    items: [
      { medicineId: 'med-002', medicineName: 'Amoxicillin 500mg', manufacturer: 'Mankind', batchNo: 'AMX-MAN-001', expiryDate: '2027-04-01', quantity: 80, costPerUnit: 10, total: 800 },
      { medicineId: 'med-004', medicineName: 'Metformin 500mg', manufacturer: 'Mankind', batchNo: 'MET-MAN-001', expiryDate: '2027-03-01', quantity: 150, costPerUnit: 2.5, total: 375 },
      { medicineId: 'med-009', medicineName: 'Azithromycin 250mg', manufacturer: 'Mankind', batchNo: 'AZI-MAN-001', expiryDate: '2027-05-10', quantity: 40, costPerUnit: 16, total: 640 },
    ],
    subtotal: 1815,
    tax: 90.75,
    total: 1905.75,
    paymentStatus: 'pending',
    receivedBy: 'Admin Manager',
    createdAt: '2026-06-10T00:00:00Z',
  },
];

const SEED_INVOICES: Invoice[] = [
  {
    id: 'inv-001',
    patientId: 'pat-3',
    patientName: 'Robert Johnson',
    doctorName: 'Dr. Amanda Vance',
    items: [
      { description: 'Consultation Fee', amount: 500 },
      { description: 'Hypertension Management Review', amount: 300 },
    ],
    subtotal: 800,
    tax: 40,
    total: 840,
    paymentMethod: 'insurance',
    paymentStatus: 'paid',
    issuedBy: 'Alice Smith',
    createdAt: '2026-05-18T09:45:00Z',
    paidAt: '2026-05-18T09:50:00Z',
  },
  {
    id: 'inv-002',
    patientId: 'pat-1',
    patientName: 'John Doe',
    doctorName: 'Dr. Amanda Vance',
    items: [
      { description: 'Consultation Fee', amount: 500 },
      { description: 'Lab Test - Complete Blood Count', amount: 300 },
      { description: 'Amoxicillin 500mg (10 tabs)', amount: 120 },
    ],
    subtotal: 920,
    tax: 46,
    total: 966,
    paymentMethod: 'card',
    paymentStatus: 'pending',
    issuedBy: 'Alice Smith',
    createdAt: '2026-05-15T10:30:00Z',
  },
  {
    id: 'inv-003',
    patientId: 'pat-2',
    patientName: 'Jane Smith',
    doctorName: 'Dr. Sarah Jenkins',
    items: [
      { description: 'Consultation Fee', amount: 500 },
      { description: 'ECG Screening', amount: 400 },
      { description: 'Hospital Admin Fee', amount: 100 },
    ],
    subtotal: 1000,
    tax: 50,
    total: 1050,
    paymentMethod: 'cash',
    paymentStatus: 'unpaid',
    issuedBy: 'Alice Smith',
    createdAt: '2026-06-01T14:00:00Z',
  },
];

const SEED_STAFF: Staff[] = [
  ...SEED_DOCTORS,
  { id: 'staff-1', name: 'Alice Smith', email: 'alice.s@hospital.com', role: 'frontdesk', status: 'active' },
  { id: 'admin-1', name: 'Admin Manager', email: 'admin@hospital.com', role: 'admin', status: 'active' }
];

const SEED_PATIENTS: Patient[] = [
  {
    id: 'pat-1',
    name: 'John Doe',
    dob: '1981-05-12',
    gender: 'male',
    phone: '+91 98765 43210',
    email: 'john.doe@gmail.com',
    address: '123 Pine St, Seattle, WA',
    insuranceProvider: 'Blue Cross',
    insurancePolicyNo: 'BC9988776',
    allergies: ['Penicillin'],
    createdAt: '2026-05-15T09:00:00Z',
  },
  {
    id: 'pat-2',
    name: 'Jane Smith',
    dob: '1998-09-23',
    gender: 'female',
    phone: '+91 98123 49821',
    email: 'jane.smith@yahoo.com',
    address: '456 Oak Ave, Bellevue, WA',
    insuranceProvider: 'Aetna',
    insurancePolicyNo: 'AE5544332',
    allergies: [],
    createdAt: '2026-05-16T11:30:00Z',
  },
  {
    id: 'pat-3',
    name: 'Robert Johnson',
    dob: '1959-11-02',
    gender: 'male',
    phone: '+91 98870 81122',
    email: 'rjohnson@outlook.com',
    address: '789 Maple Rd, Redmond, WA',
    insuranceProvider: 'Cigna',
    insurancePolicyNo: 'CG1122334',
    allergies: ['Sulfa Drugs', 'Aspirin'],
    createdAt: '2026-05-18T08:15:00Z',
  },
  {
    id: 'pat-4',
    name: 'Emily Davis',
    dob: '2018-03-14',
    gender: 'female',
    phone: '+91 98098 56543',
    email: 'parent.davis@gmail.com',
    address: '321 Elm Lane, Kirkland, WA',
    insuranceProvider: 'UnitedHealth',
    insurancePolicyNo: 'UH8877112',
    allergies: ['Peanuts'],
    createdAt: '2026-05-20T14:20:00Z',
  }
];

const SEED_QUEUE: QueueEntry[] = [
  {
    id: 'q-1',
    patientId: 'pat-1',
    patientName: 'John Doe',
    patientAge: 45,
    doctorId: 'doc-1',
    doctorName: 'Dr. Sarah Jenkins',
    checkInTime: '2026-05-21T11:45:00Z',
    status: 'waiting',
    priority: 'regular',
    symptoms: 'Mild chest pain and shortness of breath during light exercise.',
    vitals: { bp: '135/85', temp: '98.6', pulse: '78', weight: '82' }
  },
  {
    id: 'q-2',
    patientId: 'pat-2',
    patientName: 'Jane Smith',
    patientAge: 27,
    doctorId: 'doc-3',
    doctorName: 'Dr. Amanda Vance',
    checkInTime: '2026-05-21T12:30:00Z',
    status: 'in-consultation',
    priority: 'urgent',
    symptoms: 'Severe migraine headache since last night with nausea.',
    vitals: { bp: '110/70', temp: '99.1', pulse: '84', weight: '61' }
  }
];

const SEED_CONSULTATIONS: Consultation[] = [
  {
    id: 'c-1',
    patientId: 'pat-3',
    patientName: 'Robert Johnson',
    doctorId: 'doc-3',
    doctorName: 'Dr. Amanda Vance',
    date: '2026-05-18T09:30:00Z',
    symptoms: 'Routine hypertension follow-up.',
    diagnosis: 'Essential Hypertension - well controlled with current dosage.',
    vitals: { bp: '128/82', temp: '98.2', pulse: '72', weight: '88' },
    notes: 'Patient reports exercising 3 times a week. Continue low sodium diet.',
    prescription: [
      { medicineName: 'Lisinopril 10mg', dosage: '1 tablet', frequency: '1-0-0', duration: '30 days', instructions: 'Take in the morning with water' }
    ]
  },
  {
    id: 'c-2',
    patientId: 'pat-1',
    patientName: 'John Doe',
    doctorId: 'doc-3',
    doctorName: 'Dr. Amanda Vance',
    date: '2026-05-15T10:15:00Z',
    symptoms: 'Slight dry cough and throat irritation.',
    diagnosis: 'Acute Viral Pharyngitis',
    vitals: { bp: '120/80', temp: '99.4', pulse: '75', weight: '82' },
    notes: 'Warm water saline gargles 3-4 times a day. Rest and hydration recommended.',
    prescription: [
      { medicineName: 'Amoxicillin 500mg', dosage: '1 capsule', frequency: '1-1-1', duration: '5 days', instructions: 'Take after meals' },
      { medicineName: 'Cetirizine 10mg', dosage: '1 tablet', frequency: '0-0-1', duration: '5 days', instructions: 'Take at night if throat is itchy' }
    ]
  }
];

// Helper to check if client-side localStorage is available
const isClient = typeof window !== 'undefined';

const getLocalStorage = <T>(key: string, initialData: T): T => {
  if (!isClient) return initialData;
  const stored = localStorage.getItem(`pms_${key}`);
  if (!stored) {
    localStorage.setItem(`pms_${key}`, JSON.stringify(initialData));
    return initialData;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return initialData;
  }
};

const setLocalStorage = <T>(key: string, data: T) => {
  if (isClient) {
    localStorage.setItem(`pms_${key}`, JSON.stringify(data));
  }
};

export const mockDb = {
  getPatients: (): Patient[] => {
    return getLocalStorage('patients', SEED_PATIENTS);
  },

  addPatient: (patient: Omit<Patient, 'id' | 'createdAt'>): Patient => {
    const patients = mockDb.getPatients();
    const newPatient: Patient = {
      ...patient,
      id: `pat-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    patients.unshift(newPatient);
    setLocalStorage('patients', patients);
    return newPatient;
  },

  updatePatient: (id: string, updated: Partial<Patient>): Patient => {
    const patients = mockDb.getPatients();
    const idx = patients.findIndex(p => p.id === id);
    if (idx === -1) throw new Error('Patient not found');
    patients[idx] = { ...patients[idx], ...updated };
    setLocalStorage('patients', patients);
    return patients[idx];
  },

  getQueue: (): QueueEntry[] => {
    return getLocalStorage('queue', SEED_QUEUE);
  },

  addToQueue: (entry: Omit<QueueEntry, 'id' | 'checkInTime' | 'status'>): QueueEntry => {
    const queue = mockDb.getQueue();
    const newEntry: QueueEntry = {
      ...entry,
      id: `q-${Date.now()}`,
      checkInTime: new Date().toISOString(),
      status: 'waiting'
    };
    queue.push(newEntry);
    setLocalStorage('queue', queue);
    return newEntry;
  },

  updateQueueStatus: (id: string, status: QueueEntry['status']): QueueEntry => {
    const queue = mockDb.getQueue();
    const idx = queue.findIndex(q => q.id === id);
    if (idx === -1) throw new Error('Queue item not found');
    queue[idx].status = status;
    setLocalStorage('queue', queue);
    return queue[idx];
  },

  updateQueueVitals: (id: string, vitals: NonNullable<QueueEntry['vitals']>): QueueEntry => {
    const queue = mockDb.getQueue();
    const idx = queue.findIndex(q => q.id === id);
    if (idx === -1) throw new Error('Queue item not found');
    queue[idx].vitals = vitals;
    setLocalStorage('queue', queue);
    return queue[idx];
  },

  getConsultations: (patientId?: string): Consultation[] => {
    const consults = getLocalStorage('consultations', SEED_CONSULTATIONS);
    if (patientId) {
      return consults.filter(c => c.patientId === patientId);
    }
    return consults;
  },

  addConsultation: (consult: Omit<Consultation, 'id' | 'date'>): Consultation => {
    const consults = mockDb.getConsultations();
    const newConsult: Consultation = {
      ...consult,
      id: `c-${Date.now()}`,
      date: new Date().toISOString()
    };
    consults.unshift(newConsult);
    setLocalStorage('consultations', consults);
    return newConsult;
  },

  getStaff: (): Staff[] => {
    return getLocalStorage('staff', SEED_STAFF);
  },

  addStaff: (member: Omit<Staff, 'id'>): Staff => {
    const staff = mockDb.getStaff();
    const newMember: Staff = {
      ...member,
      id: member.role === 'doctor' ? `doc-${Date.now()}` : `staff-${Date.now()}`
    };
    staff.push(newMember);
    setLocalStorage('staff', staff);
    return newMember;
  },

  getDoctors: (): Staff[] => {
    return mockDb.getStaff().filter(s => s.role === 'doctor' && s.status === 'active');
  },

  getInvoices: (patientId?: string): Invoice[] => {
    const invoices = getLocalStorage('invoices', SEED_INVOICES);
    if (patientId) return invoices.filter(i => i.patientId === patientId);
    return invoices;
  },

  addInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt'>): Invoice => {
    const invoices = mockDb.getInvoices();
    const newInvoice: Invoice = {
      ...invoice,
      id: `INV-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };
    invoices.unshift(newInvoice);
    setLocalStorage('invoices', invoices);
    return newInvoice;
  },

  updateInvoiceStatus: (id: string, status: Invoice['paymentStatus'], paidAt?: string): Invoice => {
    const invoices = mockDb.getInvoices();
    const idx = invoices.findIndex(i => i.id === id);
    if (idx === -1) throw new Error('Invoice not found');
    invoices[idx].paymentStatus = status;
    if (paidAt) invoices[idx].paidAt = paidAt;
    setLocalStorage('invoices', invoices);
    return invoices[idx];
  },

  deleteInvoice: (id: string): void => {
    const invoices = mockDb.getInvoices().filter(i => i.id !== id);
    setLocalStorage('invoices', invoices);
  },

  getMedicines: (activeOnly = false): MedicineCatalogEntry[] => {
    const all = getLocalStorage('medicines_v2', SEED_MEDICINES);
    return activeOnly ? all.filter(m => m.isActive) : all;
  },

  addMedicine: (entry: Omit<MedicineCatalogEntry, 'id' | 'createdAt'>): MedicineCatalogEntry => {
    const all = mockDb.getMedicines();
    const newEntry: MedicineCatalogEntry = {
      ...entry,
      id: `med-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    all.unshift(newEntry);
    setLocalStorage('medicines_v2', all);
    return newEntry;
  },

  updateMedicine: (id: string, updates: Partial<Omit<MedicineCatalogEntry, 'id' | 'createdAt'>>): MedicineCatalogEntry => {
    const all = mockDb.getMedicines();
    const idx = all.findIndex(m => m.id === id);
    if (idx === -1) throw new Error('Medicine not found');
    all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() };
    setLocalStorage('medicines_v2', all);
    return all[idx];
  },

  deleteMedicine: (id: string): void => {
    const all = mockDb.getMedicines().filter(m => m.id !== id);
    setLocalStorage('medicines_v2', all);
  },

  addManufacturerOption: (medicineId: string, option: ManufacturerOption): MedicineCatalogEntry => {
    const all = mockDb.getMedicines();
    const idx = all.findIndex(m => m.id === medicineId);
    if (idx === -1) throw new Error('Medicine not found');
    if (all[idx].manufacturers.some(m => m.manufacturer.toLowerCase() === option.manufacturer.toLowerCase())) {
      throw new Error('This manufacturer is already listed for this medicine.');
    }
    all[idx] = { ...all[idx], manufacturers: [...all[idx].manufacturers, option], updatedAt: new Date().toISOString() };
    setLocalStorage('medicines_v2', all);
    return all[idx];
  },

  updateManufacturerOption: (medicineId: string, manufacturer: string, updates: Partial<ManufacturerOption>): MedicineCatalogEntry => {
    const all = mockDb.getMedicines();
    const idx = all.findIndex(m => m.id === medicineId);
    if (idx === -1) throw new Error('Medicine not found');
    const manufacturers = all[idx].manufacturers.map(m =>
      m.manufacturer === manufacturer ? { ...m, ...updates } : m
    );
    all[idx] = { ...all[idx], manufacturers, updatedAt: new Date().toISOString() };
    setLocalStorage('medicines_v2', all);
    return all[idx];
  },

  removeManufacturerOption: (medicineId: string, manufacturer: string): MedicineCatalogEntry => {
    const all = mockDb.getMedicines();
    const idx = all.findIndex(m => m.id === medicineId);
    if (idx === -1) throw new Error('Medicine not found');
    all[idx] = {
      ...all[idx],
      manufacturers: all[idx].manufacturers.filter(m => m.manufacturer !== manufacturer),
      updatedAt: new Date().toISOString(),
    };
    setLocalStorage('medicines_v2', all);
    return all[idx];
  },

  getPrescriptionUploads: (patientId?: string): PrescriptionUpload[] => {
    const all = getLocalStorage('prescriptionUploads', [] as PrescriptionUpload[]);
    return patientId ? all.filter(p => p.patientId === patientId) : all;
  },

  addPrescriptionUpload: (entry: Omit<PrescriptionUpload, 'id' | 'uploadedAt'>): PrescriptionUpload => {
    const all = mockDb.getPrescriptionUploads();
    const newEntry: PrescriptionUpload = {
      ...entry,
      id: `rx-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    all.unshift(newEntry);
    setLocalStorage('prescriptionUploads', all);
    return newEntry;
  },

  deletePrescriptionUpload: (id: string): void => {
    const all = mockDb.getPrescriptionUploads().filter(p => p.id !== id);
    setLocalStorage('prescriptionUploads', all);
  },

  // ─── Inventory (batch-level stock) ─────────────────────────────────────────

  getBatches: (filter?: { medicineId?: string; manufacturer?: string }): MedicineBatch[] => {
    const all = getLocalStorage('medicineBatches', SEED_BATCHES);
    return all.filter(b =>
      (!filter?.medicineId || b.medicineId === filter.medicineId) &&
      (!filter?.manufacturer || b.manufacturer === filter.manufacturer)
    );
  },

  addBatch: (batch: Omit<MedicineBatch, 'id'>): MedicineBatch => {
    const all = mockDb.getBatches();
    const newBatch: MedicineBatch = { ...batch, id: `batch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
    all.push(newBatch);
    setLocalStorage('medicineBatches', all);
    return newBatch;
  },

  deleteBatch: (id: string): void => {
    const all = mockDb.getBatches().filter(b => b.id !== id);
    setLocalStorage('medicineBatches', all);
  },

  getStockFor: (medicineId: string, manufacturer?: string): number => {
    return mockDb
      .getBatches({ medicineId, manufacturer })
      .reduce((sum, b) => sum + b.quantity, 0);
  },

  getLowStockMedicines: (): { medicine: MedicineCatalogEntry; totalStock: number }[] => {
    return mockDb
      .getMedicines(true)
      .map(medicine => ({ medicine, totalStock: mockDb.getStockFor(medicine.id) }))
      .filter(({ medicine, totalStock }) => totalStock <= medicine.reorderLevel);
  },

  getExpiringBatches: (daysAhead = 30): MedicineBatch[] => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + daysAhead);
    const now = new Date();
    return mockDb
      .getBatches()
      .filter(b => b.quantity > 0 && new Date(b.expiryDate) >= now && new Date(b.expiryDate) <= cutoff)
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  },

  getExpiredBatches: (): MedicineBatch[] => {
    const now = new Date();
    return mockDb.getBatches().filter(b => b.quantity > 0 && new Date(b.expiryDate) < now);
  },

  // ─── Purchase Invoices (manufacturer → pharmacy) ───────────────────────────

  getPurchaseInvoices: (): PurchaseInvoice[] => {
    return getLocalStorage('purchaseInvoices', SEED_PURCHASE_INVOICES);
  },

  addPurchaseInvoice: (invoice: Omit<PurchaseInvoice, 'id' | 'createdAt'>): PurchaseInvoice => {
    const invoices = mockDb.getPurchaseInvoices();
    const newInvoice: PurchaseInvoice = {
      ...invoice,
      id: `PINV-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };
    invoices.unshift(newInvoice);
    setLocalStorage('purchaseInvoices', invoices);

    // Receiving a purchase invoice creates inventory batches for each line item
    const batches = mockDb.getBatches();
    for (const item of newInvoice.items) {
      batches.push({
        id: `batch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        medicineId: item.medicineId,
        medicineName: item.medicineName,
        manufacturer: item.manufacturer,
        batchNo: item.batchNo,
        expiryDate: item.expiryDate,
        quantity: item.quantity,
        costPerUnit: item.costPerUnit,
        receivedAt: newInvoice.createdAt,
        purchaseInvoiceId: newInvoice.id,
      });
    }
    setLocalStorage('medicineBatches', batches);

    return newInvoice;
  },

  updatePurchaseInvoiceStatus: (id: string, status: PurchaseInvoice['paymentStatus'], paidAt?: string): PurchaseInvoice => {
    const invoices = mockDb.getPurchaseInvoices();
    const idx = invoices.findIndex(i => i.id === id);
    if (idx === -1) throw new Error('Purchase invoice not found');
    invoices[idx].paymentStatus = status;
    if (paidAt) invoices[idx].paidAt = paidAt;
    setLocalStorage('purchaseInvoices', invoices);
    return invoices[idx];
  },

  deletePurchaseInvoice: (id: string): void => {
    const invoices = mockDb.getPurchaseInvoices().filter(i => i.id !== id);
    setLocalStorage('purchaseInvoices', invoices);
    // Remove the batches this purchase invoice created, since they no longer have a paper trail
    const batches = mockDb.getBatches().filter(b => b.purchaseInvoiceId !== id);
    setLocalStorage('medicineBatches', batches);
  },
};
