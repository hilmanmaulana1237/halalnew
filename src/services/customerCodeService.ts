export interface CustomerCodeRecord {
  id: string;
  code: string;
  companyName: string;
  picName: string;
  contact: string;
  scheme: string;
  isActive: boolean;
  createdAt: string;
  notes?: string;
}

export const DEFAULT_CUSTOMER_CODES: CustomerCodeRecord[] = [
  {
    id: 'cust-1',
    code: 'PLG-2026-001',
    companyName: 'PT Berkah Pangan Nusantara',
    picName: 'Ahmad Hidayat',
    contact: '081298412001',
    scheme: 'Audit Reguler Pabrik',
    isActive: true,
    createdAt: '2026-10-12T08:00:00Z',
    notes: 'Pelaku usaha pangan olahan Jawa Barat',
  },
  {
    id: 'cust-2',
    code: 'PLG-2026-002',
    companyName: 'PT Cahaya Rasa Nusantara',
    picName: 'Rina Kusuma',
    contact: 'quality@cahayarasa.co.id',
    scheme: 'Audit & Uji Laboratorium',
    isActive: true,
    createdAt: '2026-10-25T10:30:00Z',
    notes: 'Industri minuman dan perisa',
  },
  {
    id: 'cust-3',
    code: 'PLG-2026-003',
    companyName: 'Koperasi UMK Priangan Halal',
    picName: 'Dedi Setiawan',
    contact: 'koperasi.priangan@gmail.com',
    scheme: 'Sertifikasi UMK Kota Bandung',
    isActive: true,
    createdAt: '2026-11-01T09:15:00Z',
    notes: 'Kelompok binaan UMKM Kota Bandung',
  },
];

const STORAGE_KEY = 'lph_customer_codes';
export const CUSTOMER_CODES_UPDATED_EVENT = 'lph-customer-codes-updated';

export const normalizeCustomerCode = (rawCode: string): string => {
  return rawCode.trim().toUpperCase();
};

export const getCustomerCodes = (): CustomerCodeRecord[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMER_CODES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error('Failed to read customer codes:', err);
  }
  return DEFAULT_CUSTOMER_CODES;
};

export const saveCustomerCodes = (records: CustomerCodeRecord[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new CustomEvent(CUSTOMER_CODES_UPDATED_EVENT, { detail: records }));
  } catch (err) {
    console.error('Failed to save customer codes:', err);
  }
};

export const validateCustomerCode = (
  rawCode: string
): { valid: boolean; record?: CustomerCodeRecord; reason?: 'NOT_FOUND' | 'INACTIVE' } => {
  const normalized = normalizeCustomerCode(rawCode);
  if (!normalized) {
    return { valid: false, reason: 'NOT_FOUND' };
  }
  const records = getCustomerCodes();
  const match = records.find((r) => normalizeCustomerCode(r.code) === normalized);
  if (!match) {
    return { valid: false, reason: 'NOT_FOUND' };
  }
  if (!match.isActive) {
    return { valid: false, record: match, reason: 'INACTIVE' };
  }
  return { valid: true, record: match };
};

export const generateNextCustomerCode = (existing: CustomerCodeRecord[]): string => {
  const year = new Date().getFullYear();
  let maxSeq = existing.length;
  existing.forEach((item) => {
    const m = item.code.match(/(\d+)$/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  });
  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `PLG-${year}-${nextSeq}`;
};
