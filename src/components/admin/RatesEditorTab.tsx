import React, { useState } from 'react';
import { Button, Card, Input, Chip, Table, Modal, Pagination } from '@heroui/react';
import {
  Calculator,
  Edit3,
  RotateCcw,
  Plus,
  Save,
  CheckCircle2,
  FileSpreadsheet,
  AlertCircle,
  FlaskConical,
  Scale,
  Sparkles,
  MapPin,
  Layers,
  Phone,
  ExternalLink,
} from 'lucide-react';
import {
  getRatesMatrix,
  saveRatesMatrix,
  resetRatesMatrix,
  getFlyerRates,
  saveFlyerRates,
  resetFlyerRates,
  type RatesMatrix,
  type HalalRateConfig,
  type FlyerRatesConfig,
} from '@/services/ratesService';
import { formatRupiah } from '@/services/api';
import { exportToExcel } from '@/lib/excelExport';

interface RatesEditorTabProps {
  onLogAudit?: (action: string, target: string) => void;
}

export const RatesEditorTab: React.FC<RatesEditorTabProps> = ({ onLogAudit }) => {
  const [rates, setRates] = useState<RatesMatrix>(getRatesMatrix());
  const [flyerRates, setFlyerRates] = useState<FlyerRatesConfig>(getFlyerRates());
  const [isEditingFlyer, setIsEditingFlyer] = useState<boolean>(false);
  const [flyerForm, setFlyerForm] = useState<FlyerRatesConfig>(getFlyerRates());

  const [isEditingScale, setIsEditingScale] = useState<string | null>(null);
  const [scaleForm, setScaleForm] = useState({
    bpjph: 0,
    lph: 0,
    label: '',
  });

  const [isEditingCustom, setIsEditingCustom] = useState<HalalRateConfig | null>(null);
  const [customForm, setCustomForm] = useState<HalalRateConfig>({
    id: '',
    category: 'Pemeriksaan Lapangan',
    label: '',
    description: '',
    bpjphPrice: 0,
    lphPrice: 0,
    regulation: 'KMA 784/2026',
    isActive: true,
  });

  const [showAddCustomModal, setShowAddCustomModal] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Pagination for Base Rates Scale
  const [scalePage, setScalePage] = useState<number>(1);
  const scalePerPage = 4;
  const scaleEntries = Object.entries(rates.baseRates);
  const scaleTotalPages = Math.max(1, Math.ceil(scaleEntries.length / scalePerPage));
  const paginatedScales = scaleEntries.slice(
    (scalePage - 1) * scalePerPage,
    scalePage * scalePerPage
  );

  // Open Edit Base Scale Modal
  const handleOpenEditScale = (scaleKey: string) => {
    const scale = rates.baseRates[scaleKey as keyof typeof rates.baseRates];
    if (!scale) return;
    setIsEditingScale(scaleKey);
    setScaleForm({
      bpjph: scale.bpjph,
      lph: scale.lph,
      label: scale.label,
    });
  };

  // Save Base Scale
  const handleSaveScale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingScale) return;

    const updated: RatesMatrix = {
      ...rates,
      baseRates: {
        ...rates.baseRates,
        [isEditingScale]: {
          ...rates.baseRates[isEditingScale as keyof typeof rates.baseRates],
          bpjph: Number(scaleForm.bpjph),
          lph: Number(scaleForm.lph),
          label: scaleForm.label,
        },
      },
    };

    setRates(updated);
    saveRatesMatrix(updated);
    setIsEditingScale(null);
    setSaveSuccessMsg(`Tarif skala ${isEditingScale} berhasil disimpan & disinkronkan ke kalkulator publik.`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);

    if (onLogAudit) {
      onLogAudit('Memperbarui tarif dasar KMA 784', `Skala ${isEditingScale}`);
    }
  };

  // Open Edit Flyer Modal
  const handleOpenEditFlyer = () => {
    setFlyerForm(JSON.parse(JSON.stringify(flyerRates)));
    setIsEditingFlyer(true);
  };

  // Save Flyer Rates
  const handleSaveFlyerRates = (e: React.FormEvent) => {
    e.preventDefault();
    saveFlyerRates(flyerForm);
    setFlyerRates(flyerForm);
    setIsEditingFlyer(false);
    setSaveSuccessMsg('Konfigurasi Tarif Flyer Resmi LPH berhasil disimpan & disinkronkan ke halaman /layanan/kalkulator.');
    setTimeout(() => setSaveSuccessMsg(null), 4000);
    if (onLogAudit) {
      onLogAudit('Memperbarui tarif skema flyer kalkulator', 'Kota Bandung, Jabar, Luar Jabar & Luar RI');
    }
  };

  // Reset Flyer Rates
  const handleResetFlyer = () => {
    if (window.confirm('Reset seluruh konfigurasi tarif flyer resmi ke default standar flyer LPH?')) {
      const def = resetFlyerRates();
      setFlyerRates(def);
      setSaveSuccessMsg('Tarif flyer berhasil dikembalikan ke standar awal.');
      setTimeout(() => setSaveSuccessMsg(null), 4000);
      if (onLogAudit) {
        onLogAudit('Reset tarif flyer ke default', 'Seluruh Wilayah');
      }
    }
  };

  // Update Addon / Lab Values
  const handleUpdateAddon = (field: 'product' | 'ingredient' | 'qpcr' | 'gcfid', subfield: string, val: number) => {
    let updated: RatesMatrix = { ...rates };
    if (field === 'product') {
      updated.productAddonPerItem = {
        ...updated.productAddonPerItem,
        [subfield]: val,
      };
    } else if (field === 'ingredient') {
      updated.ingredientAddonPerItem = {
        ...updated.ingredientAddonPerItem,
        [subfield]: val,
      };
    } else if (field === 'qpcr') {
      updated.labTesting.qpcrDna.price = val;
    } else if (field === 'gcfid') {
      updated.labTesting.gcFidEtanol.price = val;
    }

    setRates(updated);
    saveRatesMatrix(updated);
    setSaveSuccessMsg('Parameter biaya kalkulator berhasil diperbarui.');
    setTimeout(() => setSaveSuccessMsg(null), 3000);

    if (onLogAudit) {
      onLogAudit('Memperbarui parameter addon tarif', field);
    }
  };

  // Reset to default
  const handleResetToDefault = () => {
    if (window.confirm('Reset seluruh konfigurasi tarif ke ketetapan standar resmi KMA 784?')) {
      const def = resetRatesMatrix();
      setRates(def);
      setSaveSuccessMsg('Tarif berhasil dikembalikan ke standar regulasi resmi.');
      setTimeout(() => setSaveSuccessMsg(null), 4000);
      if (onLogAudit) {
        onLogAudit('Reset tarif ke default KMA 784', 'Semua Skala');
      }
    }
  };

  // Export Rates to Excel
  const handleExportRatesExcel = () => {
    const excelRows = [
      // Flyer Rates Section
      {
        'Komponen Biaya': 'Flyer LPH - Kota Bandung (Mikro / Kecil)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.bandung.mikroKecil,
        'Total Biaya': flyerRates.bandung.mikroKecil,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Kota Bandung (Menengah / Besar)',
        'Skala Usaha': 'Menengah / Besar',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.bandung.menengahBesar,
        'Total Biaya': flyerRates.bandung.menengahBesar,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Jawa Barat (Mikro/Kecil 0-50 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.jabar.mikroKecil.p0_50,
        'Total Biaya': flyerRates.jabar.mikroKecil.p0_50,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Jawa Barat (Mikro/Kecil 50-100 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.jabar.mikroKecil.p50_100,
        'Total Biaya': flyerRates.jabar.mikroKecil.p50_100,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Jawa Barat (Mikro/Kecil 100-200 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.jabar.mikroKecil.p100_200,
        'Total Biaya': flyerRates.jabar.mikroKecil.p100_200,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Jawa Barat (Mikro/Kecil >200 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.jabar.mikroKecil.pOver200,
        'Total Biaya': flyerRates.jabar.mikroKecil.pOver200,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Jawa Barat (Menengah)',
        'Skala Usaha': 'Menengah',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.jabar.menengah,
        'Total Biaya': flyerRates.jabar.menengah,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Jawa Barat (Besar)',
        'Skala Usaha': 'Besar',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.jabar.besar,
        'Total Biaya': flyerRates.jabar.besar,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Kalkulator LPH - Luar Jawa Barat (Mikro/Kecil 0-50 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.luarJabar.mikroKecil.p0_50,
        'Total Biaya': flyerRates.luarJabar.mikroKecil.p0_50,
        'Dasar Regulasi': 'Tarif Estimasi Luar Jawa Barat',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Kalkulator LPH - Luar Jawa Barat (Mikro/Kecil 50-100 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.luarJabar.mikroKecil.p50_100,
        'Total Biaya': flyerRates.luarJabar.mikroKecil.p50_100,
        'Dasar Regulasi': 'Tarif Estimasi Luar Jawa Barat',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Kalkulator LPH - Luar Jawa Barat (Mikro/Kecil 100-200 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.luarJabar.mikroKecil.p100_200,
        'Total Biaya': flyerRates.luarJabar.mikroKecil.p100_200,
        'Dasar Regulasi': 'Tarif Estimasi Luar Jawa Barat',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Kalkulator LPH - Luar Jawa Barat (Mikro/Kecil >200 Produk)',
        'Skala Usaha': 'Mikro / Kecil',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.luarJabar.mikroKecil.pOver200,
        'Total Biaya': flyerRates.luarJabar.mikroKecil.pOver200,
        'Dasar Regulasi': 'Tarif Estimasi Luar Jawa Barat',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Kalkulator LPH - Luar Jawa Barat (Menengah)',
        'Skala Usaha': 'Menengah',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.luarJabar.menengah,
        'Total Biaya': flyerRates.luarJabar.menengah,
        'Dasar Regulasi': 'Tarif Estimasi Luar Jawa Barat',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Kalkulator LPH - Luar Jawa Barat (Besar)',
        'Skala Usaha': 'Besar',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.luarJabar.besar,
        'Total Biaya': flyerRates.luarJabar.besar,
        'Dasar Regulasi': 'Tarif Estimasi Luar Jawa Barat',
        Status: 'Aktif (Live Sync)',
      },
      {
        'Komponen Biaya': 'Flyer LPH - Luar Indonesia (Mulai Dari)',
        'Skala Usaha': 'Internasional',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': flyerRates.international.minPrice,
        'Total Biaya': flyerRates.international.minPrice,
        'Dasar Regulasi': 'Flyer Skema Reguler LPH UIN SGD',
        Status: 'Aktif (Live Sync)',
      },
      // KMA 784 Base Scale Section
      ...Object.entries(rates.baseRates).map(([scaleKey, data]) => ({
        'Komponen Biaya': `Tarif Dasar - ${data.label}`,
        'Skala Usaha': scaleKey,
        'Tarif BPJPH (Kas Negara)': data.bpjph,
        'Tarif Pemeriksaan LPH': data.lph,
        'Total Biaya': data.bpjph + data.lph,
        'Dasar Regulasi': 'KMA No. 784 Tahun 2021',
        Status: 'Aktif',
      })),
      {
        'Komponen Biaya': 'Tambahan per Varian Produk',
        'Skala Usaha': 'Semua Skala',
        'Tarif BPJPH (Kas Negara)': rates.productAddonPerItem.bpjph,
        'Tarif Pemeriksaan LPH': rates.productAddonPerItem.lph,
        'Total Biaya': rates.productAddonPerItem.bpjph + rates.productAddonPerItem.lph,
        'Dasar Regulasi': 'Standar SLA LPH',
        Status: 'Aktif',
      },
      {
        'Komponen Biaya': 'Tambahan per Bahan Tambahan (> 10 Bahan)',
        'Skala Usaha': 'Semua Skala',
        'Tarif BPJPH (Kas Negara)': rates.ingredientAddonPerItem.bpjph,
        'Tarif Pemeriksaan LPH': rates.ingredientAddonPerItem.lph,
        'Total Biaya': rates.ingredientAddonPerItem.bpjph + rates.ingredientAddonPerItem.lph,
        'Dasar Regulasi': 'Standar SLA LPH',
        Status: 'Aktif',
      },
      {
        'Komponen Biaya': rates.labTesting.qpcrDna.name,
        'Skala Usaha': 'Semua Skala',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': rates.labTesting.qpcrDna.price,
        'Total Biaya': rates.labTesting.qpcrDna.price,
        'Dasar Regulasi': 'ISO/IEC 17025:2017',
        Status: 'Aktif',
      },
      {
        'Komponen Biaya': rates.labTesting.gcFidEtanol.name,
        'Skala Usaha': 'Semua Skala',
        'Tarif BPJPH (Kas Negara)': 0,
        'Tarif Pemeriksaan LPH': rates.labTesting.gcFidEtanol.price,
        'Total Biaya': rates.labTesting.gcFidEtanol.price,
        'Dasar Regulasi': 'ISO/IEC 17025:2017',
        Status: 'Aktif',
      },
    ];

    exportToExcel(excelRows, 'Matriks_Tarif_Halal_KMA_784_LPH_UIN_SGD', 'Tarif KMA 784');
    if (onLogAudit) {
      onLogAudit('Export matriks tarif ke Excel', 'Format XLSX');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Action Card */}
      <Card className="bg-white rounded-3xl border border-[#C9A5E8]/30 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#292333] flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#6B18A8]" />
              <span>Kelola &amp; Edit Matriks Tarif Sertifikasi Halal KMA 784</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">
              Setiap perubahan tarif di panel ini secara instan terhubung dan mempengaruhi perhitungan pada <strong>Kalkulator Biaya Publik</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              onPress={handleExportRatesExcel}
              className="border-emerald-300 text-emerald-800 bg-emerald-50/50 hover:bg-emerald-100 text-xs font-bold rounded-xl px-3.5 py-2 flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Export ke Excel (.xlsx)</span>
            </Button>

            <Button
              variant="outline"
              onPress={handleResetToDefault}
              className="border-neutral-300 text-neutral-600 hover:bg-neutral-50 text-xs font-bold rounded-xl px-3.5 py-2 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Standar KMA</span>
            </Button>
          </div>
        </div>

        {saveSuccessMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
        )}
      </Card>

      {/* 0. Dedicated Flyer Rates Card (Live Sync with /layanan/kalkulator) */}
      <Card className="bg-white rounded-3xl border-2 border-[#6B18A8]/30 shadow-md p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h4 className="text-base font-extrabold text-[#292333]">
                Tarif Skema Flyer Resmi LPH (Kalkulator Estimasi Publik)
              </h4>
              <Chip size="sm" className="bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] font-black text-[10px]">
                Sinkron Otomatis
              </Chip>
            </div>
            <p className="text-xs text-neutral-500">
              Konfigurasi tarif resmi yang tampil di halaman{' '}
              <a href="/layanan/kalkulator" target="_blank" rel="noopener noreferrer" className="font-bold text-[#6B18A8] underline inline-flex items-center gap-0.5">
                /layanan/kalkulator <ExternalLink className="w-3 h-3" />
              </a>
              . Perubahan tarif di sini akan langsung mengubah nominal perhitungan bagi pelaku usaha.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              variant="outline"
              onPress={handleResetFlyer}
              className="border-neutral-300 text-neutral-600 hover:bg-neutral-50 text-xs font-bold rounded-xl px-3 py-1.5 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default Flyer</span>
            </Button>
            <Button
              variant="primary"
              onPress={handleOpenEditFlyer}
              className="bg-[#6B18A8] hover:bg-[#58138c] text-white text-xs font-bold rounded-xl px-4 py-2 flex items-center gap-1.5 cursor-pointer shadow-md shadow-purple-950/20"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#F5D32F]" />
              <span>Edit Tarif Flyer</span>
            </Button>
          </div>
        </div>

        {/* 4 Columns Preview of Flyer & Regional Rates */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Kota Bandung */}
          <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#6B18A8]" />
                <span className="font-extrabold text-xs text-neutral-800">Kota Bandung</span>
              </div>
              <Chip size="sm" className="bg-purple-100 text-[#6B18A8] text-[9px] font-bold">
                2 Skala
              </Chip>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <div>
                  <span className="font-bold text-neutral-700 block">Mikro / Kecil</span>
                  <span className="text-[10px] text-neutral-400">Estimasi awal</span>
                </div>
                <span className="font-mono font-black text-[#6B18A8]">
                  {formatRupiah(flyerRates.bandung.mikroKecil)}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <div>
                  <span className="font-bold text-neutral-700 block">Menengah / Besar</span>
                  <span className="text-[10px] text-neutral-400">Estimasi awal</span>
                </div>
                <span className="font-mono font-black text-[#6B18A8]">
                  {formatRupiah(flyerRates.bandung.menengahBesar)}
                </span>
              </div>
            </div>
          </div>

          {/* Jawa Barat */}
          <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#6B18A8]" />
                <span className="font-extrabold text-xs text-neutral-800">Jawa Barat (Mikro/Kecil)</span>
              </div>
              <Chip size="sm" className="bg-purple-100 text-[#6B18A8] text-[9px] font-bold">
                4 Varian
              </Chip>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="p-2 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">0 - 50 Produk</span>
                <span className="font-mono font-black text-[#6B18A8] text-[11px]">
                  {formatRupiah(flyerRates.jabar.mikroKecil.p0_50)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">50 - 100 Produk</span>
                <span className="font-mono font-black text-[#6B18A8] text-[11px]">
                  {formatRupiah(flyerRates.jabar.mikroKecil.p50_100)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">100 - 200 Produk</span>
                <span className="font-mono font-black text-[#6B18A8] text-[11px]">
                  {formatRupiah(flyerRates.jabar.mikroKecil.p100_200)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">&gt; 200 Produk</span>
                <span className="font-mono font-black text-[#6B18A8] text-[11px]">
                  {formatRupiah(flyerRates.jabar.mikroKecil.pOver200)}
                </span>
              </div>
            </div>
          </div>

          {/* Luar Jawa Barat */}
          <div className="p-4 rounded-2xl bg-[#FFFDF2] border border-[#F5D32F]/70 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#b45309]" />
                <span className="font-extrabold text-xs text-neutral-800">Luar Jawa Barat</span>
              </div>
              <Chip size="sm" className="bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] text-[9px] font-bold">
                Dapat Diedit
              </Chip>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="p-2 rounded-xl bg-white border border-[#F5D32F]/50 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">UMK 0 - 50 Produk</span>
                <span className="font-mono font-black text-[#713f12] text-[11px]">
                  {formatRupiah(flyerRates.luarJabar.mikroKecil.p0_50)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#F5D32F]/50 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">UMK &gt; 200 Produk</span>
                <span className="font-mono font-black text-[#713f12] text-[11px]">
                  {formatRupiah(flyerRates.luarJabar.mikroKecil.pOver200)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#F5D32F]/50 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">Skala Menengah</span>
                <span className="font-mono font-black text-[#713f12] text-[11px]">
                  {formatRupiah(flyerRates.luarJabar.menengah)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#F5D32F]/50 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">Skala Besar</span>
                <span className="font-mono font-black text-[#713f12] text-[11px]">
                  {formatRupiah(flyerRates.luarJabar.besar)}
                </span>
              </div>
            </div>
          </div>

          {/* Menengah, Besar & Luar Indonesia */}
          <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-[#6B18A8]" />
                <span className="font-extrabold text-xs text-neutral-800">Menengah, Besar &amp; Luar RI</span>
              </div>
              <Chip size="sm" className="bg-amber-100 text-amber-900 text-[9px] font-bold">
                Khusus
              </Chip>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">Jabar - Menengah</span>
                <span className="font-mono font-black text-[#6B18A8] text-[11px]">
                  {formatRupiah(flyerRates.jabar.menengah)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <span className="font-bold text-neutral-700 text-[11px]">Jabar - Besar</span>
                <span className="font-mono font-black text-[#6B18A8] text-[11px]">
                  {formatRupiah(flyerRates.jabar.besar)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#C9A5E8]/30 flex items-center justify-between">
                <div>
                  <span className="font-bold text-neutral-700 text-[11px] block">Luar Indonesia</span>
                  <span className="text-[10px] text-neutral-400 font-mono">+{flyerRates.international.contactWa}</span>
                </div>
                <span className="font-mono font-black text-[#6B18A8] text-[11px]">
                  {formatRupiah(flyerRates.international.minPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 1. Base Rates Table with Direct Edit Buttons */}
      <Card className="bg-white rounded-3xl border border-[#C9A5E8]/30 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#6B18A8]" />
            <h4 className="text-sm font-bold text-neutral-800">
              Tarif Dasar Pemeriksaan Berdasarkan Skala Usaha (Reguler / Pabrik)
            </h4>
          </div>
          <Chip size="sm" className="bg-[#FAF7FD] text-[#6B18A8] border border-[#C9A5E8]/40 font-bold text-[10px]">
            Live Sync ke Kalkulator
          </Chip>
        </div>

        <Table variant="secondary" className="w-full">
          <Table.ScrollContainer className="w-full overflow-x-auto">
            <Table.Content aria-label="Tabel Tarif Dasar KMA 784">
              <Table.Header>
                <Table.Column isRowHeader>Skala Usaha</Table.Column>
                <Table.Column>Tarif BPJPH (Kas Negara)</Table.Column>
                <Table.Column>Tarif Pemeriksaan LPH</Table.Column>
                <Table.Column>Total Biaya</Table.Column>
                <Table.Column>Status Regulasi</Table.Column>
                <Table.Column className="text-right">Aksi</Table.Column>
              </Table.Header>
              <Table.Body>
                {paginatedScales.map(([scaleKey, item]) => {
                  const total = item.bpjph + item.lph;
                  return (
                    <Table.Row key={scaleKey} className="border-b border-neutral-100 hover:bg-[#FAF7FD]/50">
                      <Table.Cell>
                        <div className="font-bold text-xs text-neutral-800">{scaleKey}</div>
                        <div className="text-[11px] text-neutral-500">{item.label}</div>
                      </Table.Cell>
                      <Table.Cell className="text-xs font-mono font-semibold text-neutral-700">
                        {formatRupiah(item.bpjph)}
                      </Table.Cell>
                      <Table.Cell className="text-xs font-mono font-black text-[#6B18A8]">
                        {formatRupiah(item.lph)}
                      </Table.Cell>
                      <Table.Cell className="text-xs font-mono font-black text-emerald-700">
                        {formatRupiah(total)}
                      </Table.Cell>
                      <Table.Cell>
                        <Chip size="sm" className="bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] font-bold text-[10px]">
                          KMA 784/2021
                        </Chip>
                      </Table.Cell>
                      <Table.Cell className="text-right">
                        <Button
                          variant="outline"
                          onPress={() => handleOpenEditScale(scaleKey)}
                          className="px-3 py-1 text-xs font-bold rounded-xl border-[#C9A5E8] text-[#6B18A8] hover:bg-[#FAF7FD] cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3 mr-1" />
                          Edit Tarif
                        </Button>
                      </Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>

        {/* HeroUI Pagination */}
        <div className="pt-4 border-t border-neutral-100">
          <Pagination className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 p-3 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30">
            <Pagination.Summary className="text-xs text-neutral-600 font-semibold">
              Halaman {scalePage} dari {scaleTotalPages} ({scaleEntries.length} skala usaha KMA 784/2021)
            </Pagination.Summary>
            <Pagination.Content className="flex items-center gap-1.5 flex-wrap justify-center">
              <Pagination.Item>
                <Pagination.Previous
                  onPress={() => setScalePage(Math.max(1, scalePage - 1))}
                  isDisabled={scalePage <= 1}
                  className="cursor-pointer px-3 py-1.5 text-xs font-bold rounded-xl border border-neutral-200 bg-white hover:bg-[#FAF7FD] hover:text-[#6B18A8] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Sebelumnya
                </Pagination.Previous>
              </Pagination.Item>
              {Array.from({ length: scaleTotalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <Pagination.Item key={pageNum}>
                    <Pagination.Link
                      isActive={scalePage === pageNum}
                      onPress={() => setScalePage(pageNum)}
                      className={`cursor-pointer w-8 h-8 flex items-center justify-center text-xs font-bold rounded-xl transition-all ${
                        scalePage === pageNum
                          ? 'bg-[#6B18A8] text-white font-black shadow-xs'
                          : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-[#FAF7FD]'
                      }`}
                    >
                      {pageNum}
                    </Pagination.Link>
                  </Pagination.Item>
                );
              })}
              <Pagination.Item>
                <Pagination.Next
                  onPress={() => setScalePage(Math.min(scaleTotalPages, scalePage + 1))}
                  isDisabled={scalePage >= scaleTotalPages}
                  className="cursor-pointer px-3 py-1.5 text-xs font-bold rounded-xl border border-neutral-200 bg-white hover:bg-[#FAF7FD] hover:text-[#6B18A8] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Selanjutnya
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
        </div>
      </Card>

      {/* 2. Add-ons & Laboratory Testing Cost Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add-on Variants & Ingredients */}
        <Card className="bg-white rounded-3xl border border-[#C9A5E8]/30 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#6B18A8]" />
            <h4 className="text-sm font-bold text-neutral-800">
              Biaya Tambahan Varian Produk &amp; Bahan Kritis
            </h4>
          </div>

          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30 space-y-3">
              <span className="text-xs font-bold text-neutral-700 block">
                Tambahan Biaya per Varian Produk (Mulai Produk ke-2)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block mb-1">
                    BPJPH (Rp)
                  </label>
                  <Input
                    type="number"
                    value={String(rates.productAddonPerItem.bpjph)}
                    onChange={(e) =>
                      handleUpdateAddon('product', 'bpjph', Number(e.target.value))
                    }
                    className="w-full text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#6B18A8] uppercase block mb-1">
                    LPH UIN SGD (Rp)
                  </label>
                  <Input
                    type="number"
                    value={String(rates.productAddonPerItem.lph)}
                    onChange={(e) =>
                      handleUpdateAddon('product', 'lph', Number(e.target.value))
                    }
                    className="w-full text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30 space-y-3">
              <span className="text-xs font-bold text-neutral-700 block">
                Tambahan Biaya per Bahan Baku Tambahan (Jika &gt; 10 Bahan)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block mb-1">
                    BPJPH (Rp)
                  </label>
                  <Input
                    type="number"
                    value={String(rates.ingredientAddonPerItem.bpjph)}
                    onChange={(e) =>
                      handleUpdateAddon('ingredient', 'bpjph', Number(e.target.value))
                    }
                    className="w-full text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#6B18A8] uppercase block mb-1">
                    LPH UIN SGD (Rp)
                  </label>
                  <Input
                    type="number"
                    value={String(rates.ingredientAddonPerItem.lph)}
                    onChange={(e) =>
                      handleUpdateAddon('ingredient', 'lph', Number(e.target.value))
                    }
                    className="w-full text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Laboratory Testing Rates */}
        <Card className="bg-white rounded-3xl border border-[#C9A5E8]/30 shadow-xs p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#6B18A8]" />
            <h4 className="text-sm font-bold text-neutral-800">
              Tarif Uji Laboratorium Halal Resmi
            </h4>
          </div>

          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-700">
                  Uji Laboratorium Deteksi Kandungan Babi (Per Sampel)
                </span>
                <Chip size="sm" className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                  Uji Bahan Kritis
                </Chip>
              </div>
              <p className="text-[11px] text-neutral-500">
                Pemeriksaan laboratorium deteksi cemaran babi pada daging, gelatin, dan kapsul obat.
              </p>
              <div>
                <label className="text-[10px] font-bold text-neutral-500 uppercase block mb-1">
                  Biaya Uji Laboratorium (Rp)
                </label>
                <Input
                  type="number"
                  value={String(rates.labTesting.qpcrDna.price)}
                  onChange={(e) => handleUpdateAddon('qpcr', 'price', Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-700">
                  Uji Laboratorium Kadar Alkohol / Etanol (Per Sampel)
                </span>
                <Chip size="sm" className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                  Uji Alkohol
                </Chip>
              </div>
              <p className="text-[11px] text-neutral-500">
                Penetapan kadar alkohol &amp; etanol pada produk minuman fermentasi dan perisa konsentrat.
              </p>
              <div>
                <label className="text-[10px] font-bold text-neutral-500 uppercase block mb-1">
                  Biaya Uji Laboratorium (Rp)
                </label>
                <Input
                  type="number"
                  value={String(rates.labTesting.gcFidEtanol.price)}
                  onChange={(e) => handleUpdateAddon('gcfid', 'price', Number(e.target.value))}
                  className="w-full text-xs font-mono font-bold"
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* MODAL: EDIT BASE SCALE RATE */}
      <Modal.Backdrop isOpen={!!isEditingScale} onOpenChange={(open) => !open && setIsEditingScale(null)}>
        <Modal.Container placement="center">
          <Modal.Dialog className="w-[95vw] sm:max-w-lg max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-3xl bg-white border border-[#C9A5E8]/40 shadow-2xl">
            <Modal.CloseTrigger />
            {isEditingScale && (
              <form onSubmit={handleSaveScale} className="flex flex-col max-h-[90vh]">
                <Modal.Header className="p-4 sm:p-6 bg-gradient-to-r from-[#FAF7FD] to-white border-b border-[#C9A5E8]/30 shrink-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Chip size="sm" className="bg-[#FAF7FD] text-[#6B18A8] font-bold text-[10px]">
                      {isEditingScale}
                    </Chip>
                  </div>
                  <Modal.Heading className="text-base sm:text-lg font-black text-[#292333]">
                    Edit Komponen Tarif: {scaleForm.label}
                  </Modal.Heading>
                </Modal.Header>
                <Modal.Body className="p-4 sm:p-6 space-y-4 overflow-y-auto">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase mb-1">
                      Deskripsi Skala Usaha
                    </label>
                    <Input
                      value={scaleForm.label}
                      onChange={(e) => setScaleForm({ ...scaleForm, label: e.target.value })}
                      required
                      className="w-full text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase mb-1">
                      Tarif BPJPH (Kas Negara) - Rp
                    </label>
                    <Input
                      type="number"
                      value={String(scaleForm.bpjph)}
                      onChange={(e) => setScaleForm({ ...scaleForm, bpjph: Number(e.target.value) })}
                      required
                      className="w-full text-xs font-mono"
                    />
                    <span className="text-[11px] text-neutral-400 mt-1 block">
                      Disetor ke Kas Negara melalui kode billing SIHALAL.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase mb-1">
                      Tarif Pemeriksaan LPH UIN SGD - Rp
                    </label>
                    <Input
                      type="number"
                      value={String(scaleForm.lph)}
                      onChange={(e) => setScaleForm({ ...scaleForm, lph: Number(e.target.value) })}
                      required
                      className="w-full text-xs font-mono font-bold text-[#6B18A8]"
                    />
                    <span className="text-[11px] text-neutral-400 mt-1 block">
                      Biaya audit lapangan dan verifikasi dokumen halal.
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-neutral-700">Total Tarif Hasil Penyesuaian:</span>
                    <span className="font-mono font-black text-sm text-[#6B18A8]">
                      {formatRupiah(scaleForm.bpjph + scaleForm.lph)}
                    </span>
                  </div>
                </Modal.Body>
                <Modal.Footer className="p-4 sm:p-6 bg-[#FAF7FD] border-t border-[#C9A5E8]/30 flex justify-end gap-2">
                  <Button variant="secondary" slot="close" className="text-xs font-bold rounded-xl px-4 py-2">
                    Batal
                  </Button>
                  <Button type="submit" variant="primary" className="bg-[#6B18A8] text-white text-xs font-bold rounded-xl px-5 py-2">
                    Simpan Perubahan Tarif
                  </Button>
                </Modal.Footer>
              </form>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>

      {/* MODAL: EDIT FLYER ESTIMATION RATES */}
      <Modal.Backdrop isOpen={isEditingFlyer} onOpenChange={(open) => !open && setIsEditingFlyer(false)}>
        <Modal.Container placement="center">
          <Modal.Dialog className="w-[95vw] sm:max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-3xl bg-white border border-[#C9A5E8]/40 shadow-2xl">
            <Modal.CloseTrigger />
            {isEditingFlyer && (
              <form onSubmit={handleSaveFlyerRates} className="flex flex-col max-h-[90vh]">
                <Modal.Header className="p-4 sm:p-6 bg-gradient-to-r from-[#FAF7FD] to-white border-b border-[#C9A5E8]/30 shrink-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Chip size="sm" className="bg-[#FFF7D1] text-[#713f12] font-black text-[10px]">
                      Flyer Resmi LPH
                    </Chip>
                  </div>
                  <Modal.Heading className="text-base sm:text-lg font-black text-[#292333]">
                    Edit Tarif Skema Flyer (Sinkronisasi Kalkulator Publik)
                  </Modal.Heading>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Ubah nominal di bawah ini untuk memperbarui tarif estimasi pada halaman /layanan/kalkulator secara langsung.
                  </p>
                </Modal.Header>
                <Modal.Body className="p-4 sm:p-6 space-y-5 overflow-y-auto">
                  {/* Wilayah Kota Bandung */}
                  <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/35 space-y-3">
                    <h5 className="text-xs font-black text-[#6B18A8] uppercase tracking-wide flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>1. Wilayah Kota Bandung</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Skala Usaha Mikro / Kecil (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.bandung.mikroKecil)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              bandung: { ...flyerForm.bandung, mikroKecil: Number(e.target.value) },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Skala Usaha Menengah / Besar (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.bandung.menengahBesar)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              bandung: { ...flyerForm.bandung, menengahBesar: Number(e.target.value) },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Wilayah Jawa Barat - Mikro/Kecil Per Varian Produk */}
                  <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/35 space-y-3">
                    <h5 className="text-xs font-black text-[#6B18A8] uppercase tracking-wide flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>2. Wilayah Jawa Barat (Skala Mikro / Kecil per Varian Produk)</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Jumlah Produk 0 - 50 (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.jabar.mikroKecil.p0_50)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              jabar: {
                                ...flyerForm.jabar,
                                mikroKecil: { ...flyerForm.jabar.mikroKecil, p0_50: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Jumlah Produk 50 - 100 (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.jabar.mikroKecil.p50_100)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              jabar: {
                                ...flyerForm.jabar,
                                mikroKecil: { ...flyerForm.jabar.mikroKecil, p50_100: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Jumlah Produk 100 - 200 (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.jabar.mikroKecil.p100_200)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              jabar: {
                                ...flyerForm.jabar,
                                mikroKecil: { ...flyerForm.jabar.mikroKecil, p100_200: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Jumlah Produk &gt; 200 (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.jabar.mikroKecil.pOver200)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              jabar: {
                                ...flyerForm.jabar,
                                mikroKecil: { ...flyerForm.jabar.mikroKecil, pOver200: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Wilayah Jawa Barat - Menengah & Besar */}
                  <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/35 space-y-3">
                    <h5 className="text-xs font-black text-[#6B18A8] uppercase tracking-wide flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5" />
                      <span>3. Wilayah Jawa Barat (Skala Menengah &amp; Besar)</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Skala Usaha Menengah (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.jabar.menengah)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              jabar: { ...flyerForm.jabar, menengah: Number(e.target.value) },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Skala Usaha Besar (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.jabar.besar)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              jabar: { ...flyerForm.jabar, besar: Number(e.target.value) },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Wilayah Luar Jawa Barat (Mikro/Kecil + Menengah & Besar) */}
                  <div className="p-4 rounded-2xl bg-[#FFFDF2] border border-[#F5D32F]/70 space-y-3">
                    <h5 className="text-xs font-black text-[#713f12] uppercase tracking-wide flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#b45309]" />
                      <span>4. Wilayah Luar Jawa Barat</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Mikro/Kecil 0 - 50 Produk (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.luarJabar.mikroKecil.p0_50)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              luarJabar: {
                                ...flyerForm.luarJabar,
                                mikroKecil: { ...flyerForm.luarJabar.mikroKecil, p0_50: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Mikro/Kecil 50 - 100 Produk (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.luarJabar.mikroKecil.p50_100)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              luarJabar: {
                                ...flyerForm.luarJabar,
                                mikroKecil: { ...flyerForm.luarJabar.mikroKecil, p50_100: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Mikro/Kecil 100 - 200 Produk (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.luarJabar.mikroKecil.p100_200)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              luarJabar: {
                                ...flyerForm.luarJabar,
                                mikroKecil: { ...flyerForm.luarJabar.mikroKecil, p100_200: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Mikro/Kecil &gt; 200 Produk (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.luarJabar.mikroKecil.pOver200)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              luarJabar: {
                                ...flyerForm.luarJabar,
                                mikroKecil: { ...flyerForm.luarJabar.mikroKecil, pOver200: Number(e.target.value) },
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Skala Usaha Menengah (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.luarJabar.menengah)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              luarJabar: { ...flyerForm.luarJabar, menengah: Number(e.target.value) },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Skala Usaha Besar (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.luarJabar.besar)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              luarJabar: { ...flyerForm.luarJabar, besar: Number(e.target.value) },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Luar Indonesia & Kontak WhatsApp */}
                  <div className="p-4 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/35 space-y-3">
                    <h5 className="text-xs font-black text-[#6B18A8] uppercase tracking-wide flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      <span>5. Luar Indonesia &amp; Kontak WhatsApp</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Tarif Luar Indonesia - Mulai Dari (Rp)
                        </label>
                        <Input
                          type="number"
                          value={String(flyerForm.international.minPrice)}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              international: {
                                ...flyerForm.international,
                                minPrice: Number(e.target.value),
                              },
                            })
                          }
                          required
                          className="w-full text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-neutral-700 mb-1">
                          Nomor WhatsApp Konsultasi (Contoh: 6282126493700)
                        </label>
                        <Input
                          value={flyerForm.international.contactWa}
                          onChange={(e) =>
                            setFlyerForm({
                              ...flyerForm,
                              international: {
                                ...flyerForm.international,
                                contactWa: e.target.value.replace(/[^0-9]/g, ''),
                              },
                            })
                          }
                          required
                          placeholder="6282126493700"
                          className="w-full text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </Modal.Body>
                <Modal.Footer className="p-4 sm:p-6 bg-[#FAF7FD] border-t border-[#C9A5E8]/30 flex justify-end gap-2">
                  <Button
                    variant="secondary"
                    slot="close"
                    className="text-xs font-bold rounded-xl px-4 py-2 cursor-pointer"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="bg-[#6B18A8] hover:bg-[#58138c] text-white text-xs font-bold rounded-xl px-5 py-2 cursor-pointer shadow-md shadow-purple-950/20"
                  >
                    Simpan &amp; Sinkronkan ke Publik
                  </Button>
                </Modal.Footer>
              </form>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
};

export default RatesEditorTab;

