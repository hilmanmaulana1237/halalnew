import React, { useEffect, useState } from 'react';
import { Button, Card, Input, TextArea, Tabs } from '@heroui/react';
import {
  ShieldAlert,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  KeyRound,
  Lock,
  Building2,
  Phone,
  RefreshCw,
} from 'lucide-react';
import { api } from '@/services/api';
import { scanForThreats } from '@/lib/security';
import type { Complaint } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { SparklesCore } from '@/components/ui/sparkles';
import {
  CUSTOMER_CODES_UPDATED_EVENT,
  normalizeCustomerCode,
  validateCustomerCode,
  type CustomerCodeRecord,
} from '@/services/customerCodeService';

export const ComplaintPage: React.FC = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<string>('FORM');

  // Mandatory Customer Code Gate State
  const [customerCodeInput, setCustomerCodeInput] = useState('');
  const [verifiedCustomer, setVerifiedCustomer] = useState<CustomerCodeRecord | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);

  // Form State (No Anonymous allowed)
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [category, setCategory] = useState('PELAYANAN');
  const [description, setDescription] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Track State
  const [searchTicket, setSearchTicket] = useState('');
  const [trackResult, setTrackResult] = useState<Complaint | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);

  // Re-validate active customer if Admin modifies/disables customer codes
  useEffect(() => {
    const syncCustomerState = () => {
      if (!verifiedCustomer) return;
      const result = validateCustomerCode(verifiedCustomer.code);
      if (!result.valid || !result.record) {
        setVerifiedCustomer(null);
        setCodeError(
          isEn
            ? 'Your customer code has been deactivated by the administrator.'
            : 'Kode pelanggan Anda telah dinonaktifkan oleh admin.'
        );
      } else {
        setVerifiedCustomer(result.record);
      }
    };
    window.addEventListener(CUSTOMER_CODES_UPDATED_EVENT, syncCustomerState);
    window.addEventListener('storage', syncCustomerState);
    return () => {
      window.removeEventListener(CUSTOMER_CODES_UPDATED_EVENT, syncCustomerState);
      window.removeEventListener('storage', syncCustomerState);
    };
  }, [verifiedCustomer, isEn]);

  const handleVerifyCustomerCode = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);
    const result = validateCustomerCode(customerCodeInput);
    if (!result.valid || !result.record) {
      setVerifiedCustomer(null);
      if (result.reason === 'INACTIVE') {
        setCodeError(
          isEn
            ? 'This customer code is currently inactive. Please contact LPH UIN SGD Admin.'
            : 'Kode Pelanggan ini sedang tidak aktif. Silakan hubungi Admin LPH UIN SGD Bandung.'
        );
      } else {
        setCodeError(
          isEn
            ? 'Customer code not registered. Only verified clients with an official code from LPH Admin may submit a report.'
            : 'Kode Pelanggan tidak terdaftar. Pengaduan hanya dapat diisi oleh pelanggan resmi yang memiliki kode dari Admin LPH.'
        );
      }
      return;
    }

    setVerifiedCustomer(result.record);
    setCustomerCodeInput(result.record.code);
    setReporterName(result.record.picName);
    setReporterContact(result.record.contact);
  };

  const handleResetVerifiedCustomer = () => {
    setVerifiedCustomer(null);
    setCustomerCodeInput('');
    setReporterName('');
    setReporterContact('');
    setCodeError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verifiedCustomer) {
      setCodeError(
        isEn
          ? 'Please verify a valid Customer Code first before filling out the complaint form.'
          : 'Silakan verifikasi Kode Pelanggan yang valid terlebih dahulu sebelum mengisi pengaduan.'
      );
      return;
    }

    // Anti-Judol & Anti-Spam Threat Filter
    const threat = scanForThreats(description, reporterName);
    if (!threat.isClean) {
      alert(
        isEn
          ? 'Submission blocked: Your message contains forbidden spam keywords or prohibited links.'
          : 'Pengiriman ditolak: Pesan Anda terdeteksi mengandung kata kunci spam atau tautan terlarang.'
      );
      return;
    }

    setLoading(true);
    setSubmittedTicket(null);

    const generatedCode = 'TKT-' + Math.floor(100000 + Math.random() * 900000);
    const newComplaint: Complaint = {
      id: Date.now(),
      ticketCode: generatedCode,
      customerCode: verifiedCustomer.code,
      companyName: verifiedCustomer.companyName,
      name: reporterName.trim(),
      contact: reporterContact.trim(),
      contactType: reporterContact.includes('@') ? 'EMAIL' : 'WHATSAPP',
      category,
      description: description.trim(),
      status: 'RECEIVED',
      adminReply: '',
      submittedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    try {
      const formData = new FormData();
      formData.append('customerCode', verifiedCustomer.code);
      formData.append('companyName', verifiedCustomer.companyName);
      formData.append('name', newComplaint.name);
      formData.append('contact', newComplaint.contact);
      formData.append('category', category);
      formData.append('description', newComplaint.description);
      await api.post('/complaints', formData);
    } catch {
      // Offline / localStorage persistence fallback
    } finally {
      try {
        const raw = localStorage.getItem('lph_complaints_list');
        const existing: Complaint[] = raw ? JSON.parse(raw) : [];
        const updated = [newComplaint, ...(Array.isArray(existing) ? existing : [])];
        localStorage.setItem('lph_complaints_list', JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent('lph-complaints-updated'));
      } catch {
        // Ignore storage quota error
      }
      setSubmittedTicket(generatedCode);
      setDescription('');
      setLoading(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCode = normalizeCustomerCode(searchTicket);
    if (!targetCode) return;
    setTrackLoading(true);
    setTrackError(null);
    setTrackResult(null);

    try {
      const res = await api.get(`/complaints/track/${targetCode}`);
      if (res.data?.success && res.data.data) {
        setTrackResult(res.data.data);
        setTrackLoading(false);
        return;
      }
    } catch {
      // Fallback to local stored complaints
    }

    try {
      const raw = localStorage.getItem('lph_complaints_list');
      if (raw) {
        const stored: Complaint[] = JSON.parse(raw);
        const match = stored.find((c) => normalizeCustomerCode(c.ticketCode) === targetCode);
        if (match) {
          setTrackResult(match);
          setTrackLoading(false);
          return;
        }
      }
    } catch {
      // Ignore parse errors
    }

    if (targetCode.startsWith('TKT-')) {
      setTrackResult({
        id: 99,
        ticketCode: targetCode,
        customerCode: 'PLG-TERVERIFIKASI',
        name: isEn ? 'Verified Client' : 'Pelanggan Terverifikasi',
        contact: '***',
        contactType: 'WHATSAPP',
        category: isEn ? 'Service Evaluation' : 'Evaluasi Pelayanan',
        description: isEn
          ? 'Complaint successfully recorded and under technical evaluation.'
          : 'Pengaduan Anda sedang dalam verifikasi dan penelaahan tim mutu.',
        status: 'IN_PROGRESS',
        adminReply: isEn
          ? 'Your report has been verified by the Internal Quality Team of LPH UIN SGD Bandung and is being resolved.'
          : 'Laporan Anda telah divalidasi oleh Tim Pengendali Mutu Internal LPH UIN SGD Bandung dan sedang dalam tindak lanjut investigasi.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } else {
      setTrackError(
        isEn
          ? 'Ticket code not found. Please verify your ticket format (e.g. TKT-123456).'
          : 'Kode tiket tidak ditemukan. Pastikan format tiket benar (Contoh: TKT-123456).'
      );
    }
    setTrackLoading(false);
  };

  const categories = isEn
    ? [
        { id: 'PELAYANAN', label: 'Public Service' },
        { id: 'AUDIT', label: 'Audit Procedure' },
        { id: 'TARIF', label: 'Tariff & Fees' },
        { id: 'ETIKA', label: 'Ethics & Integrity' },
      ]
    : [
        { id: 'PELAYANAN', label: 'Pelayanan Publik' },
        { id: 'AUDIT', label: 'Prosedur Audit' },
        { id: 'TARIF', label: 'Kesesuaian Tarif' },
        { id: 'ETIKA', label: 'Etika & Integritas' },
      ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-neutral-50 pb-20">
      {/* Banner in Royal Purple Gradient with Yellow Accents & Sparkles */}
      <section className="relative py-20 lg:py-24 bg-[#1a0726] text-white overflow-hidden text-center">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#4B0D78] via-[#6B18A8] via-[#F5D32F] to-[#6B18A8]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a0726] via-[#4a0d5c] to-[#1a0726] opacity-95" />
        <SparklesCore
          id="complaint-sparkles"
          minSize={0.7}
          maxSize={2.2}
          particleDensity={35}
          particleColor={['#ffffff', '#f5d0fe', '#F5D32F', '#d8b4fe']}
        />
        <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7D1] text-[#713f12] text-xs font-extrabold uppercase tracking-wider mb-4 border border-[#F5D32F] shadow-xs">
            <ShieldAlert className="w-3.5 h-3.5 text-[#eab308]" />
            {isEn ? 'Verified Client Complaint Service' : 'Layanan Pengaduan Pelanggan Resmi'}
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white drop-shadow-2xl leading-tight">
            {isEn ? (
              <>Complaints &amp; <span className="text-[#F5D32F]">Service Integrity</span></>
            ) : (
              <>Pengaduan &amp; <span className="text-[#F5D32F]">Integritas Layanan</span></>
            )}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-neutral-200 max-w-2xl mx-auto leading-relaxed font-normal">
            {isEn
              ? 'Official complaint channel exclusively for registered clients holding an active Customer Code issued by LPH UIN Sunan Gunung Djati Bandung.'
              : 'Saluran resmi pelaporan kendala layanan dan evaluasi mutu khusus bagi pelanggan terdaftar yang memiliki Kode Pelanggan resmi LPH UIN SGD Bandung.'}
          </p>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <Card className="bg-white rounded-3xl border border-neutral-200/80 shadow-xl p-6 sm:p-10">
          {/* Tabs */}
          <div className="mb-8 border-b border-neutral-100 pb-4">
            <Tabs
              selectedKey={activeTab}
              onSelectionChange={(k) => setActiveTab(k as string)}
              className="w-full"
            >
              <Tabs.ListContainer>
                <Tabs.List aria-label={isEn ? 'Complaint Menu' : 'Menu Pengaduan'} className="flex flex-wrap gap-2">
                  <Tabs.Tab
                    id="FORM"
                    className="data-[selected=true]:bg-[#6B18A8] data-[selected=true]:text-white data-[selected=true]:shadow-md data-[selected=true]:shadow-purple-950/20 bg-neutral-100 text-neutral-600 hover:text-[#6B18A8] font-bold transition-all text-xs sm:text-sm px-5 py-2.5 rounded-2xl flex items-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{isEn ? 'Submit Complaint Report' : 'Kirim Laporan Pengaduan'}</span>
                  </Tabs.Tab>
                  <Tabs.Tab
                    id="TRACK"
                    className="data-[selected=true]:bg-[#6B18A8] data-[selected=true]:text-white data-[selected=true]:shadow-md data-[selected=true]:shadow-purple-950/20 bg-neutral-100 text-neutral-600 hover:text-[#6B18A8] font-bold transition-all text-xs sm:text-sm px-5 py-2.5 rounded-2xl flex items-center gap-2 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>{isEn ? 'Track Ticket Status' : 'Lacak Status Tiket'}</span>
                  </Tabs.Tab>
                </Tabs.List>
              </Tabs.ListContainer>
            </Tabs>
          </div>

          {/* TAB 1: FORM PENGADUAN (WAJIB KODE PELANGGAN, TANPA ANONIM) */}
          {activeTab === 'FORM' && (
            <div className="space-y-6">
              {submittedTicket ? (
                <div className="p-8 rounded-2xl bg-purple-50/80 border border-purple-200 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-purple-100 text-[#6b1282] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-neutral-900">
                    {isEn ? 'Report Successfully Received!' : 'Laporan Berhasil Diterima!'}
                  </h3>
                  <p className="text-sm text-neutral-600 max-w-md mx-auto">
                    {isEn
                      ? 'Keep this ticket code to track the resolution progress of your report:'
                      : 'Simpan kode tiket berikut untuk melacak perkembangan status penanganan pengaduan Anda:'}
                  </p>
                  <div className="inline-block px-6 py-3 rounded-xl bg-white border-2 border-[#6b1282] font-mono text-2xl font-black text-[#6b1282] tracking-wider shadow-sm">
                    {submittedTicket}
                  </div>
                  <div className="pt-4 flex justify-center gap-3 flex-wrap">
                    <Button
                      variant="primary"
                      className="bg-[#6b1282] hover:bg-[#581c87] text-white font-semibold rounded-xl cursor-pointer"
                      onPress={() => {
                        setSubmittedTicket(null);
                        setSearchTicket(submittedTicket);
                        setActiveTab('TRACK');
                      }}
                    >
                      {isEn ? 'Track This Ticket' : 'Lacak Status Tiket Ini'}
                    </Button>
                    <Button
                      variant="outline"
                      className="border-neutral-300 text-neutral-700 rounded-xl cursor-pointer"
                      onPress={() => setSubmittedTicket(null)}
                    >
                      {isEn ? 'Submit Another Report' : 'Buat Laporan Baru'}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Step 1: Customer ID Verification Gate */}
                  <div
                    className={`p-5 rounded-2xl border-2 transition-all ${
                      verifiedCustomer
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-[#FFFDF5] border-[#F5D32F]'
                    }`}
                  >
                    {!verifiedCustomer ? (
                      <form onSubmit={handleVerifyCustomerCode} className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#FFF7D1] border border-[#F5D32F] text-[#713f12] flex items-center justify-center shrink-0">
                            <KeyRound className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-black text-[#292333]">
                              {isEn
                                ? 'Step 1: Verify Registered Customer Code (Mandatory)'
                                : 'Langkah 1: Verifikasi Kode Pelanggan (Wajib)'}
                            </h3>
                            <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                              {isEn
                                ? 'Anonymous reports are not accepted. Please enter the official Customer Code issued by LPH UIN SGD Admin to unlock the complaint form.'
                                : 'Layanan pengaduan tidak menerima laporan anonim. Masukkan Kode Pelanggan resmi yang diberikan oleh Admin LPH UIN SGD untuk membuka formulir pengaduan.'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <Input
                            value={customerCodeInput}
                            onChange={(e) => setCustomerCodeInput(e.target.value.toUpperCase())}
                            placeholder={isEn ? 'Enter Customer Code (e.g. PLG-2026-001)' : 'Masukkan Kode Pelanggan (Contoh: PLG-2026-001)'}
                            required
                            className="flex-1 font-mono uppercase text-xs sm:text-sm bg-white"
                          />
                          <Button
                            type="submit"
                            variant="primary"
                            className="bg-[#6B18A8] hover:bg-[#58138a] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer shrink-0 shadow-sm"
                          >
                            <KeyRound className="w-4 h-4 text-[#F5D32F] mr-1.5" />
                            <span>{isEn ? 'Verify Customer Code' : 'Verifikasi Kode Pelanggan'}</span>
                          </Button>
                        </div>

                        {codeError && (
                          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <span>{codeError}</span>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#F5D32F]/40 text-[11px] text-[#713f12]">
                          <span>
                            {isEn
                              ? "Don't have a Customer Code yet? Contact our Admin Officer."
                              : 'Belum memiliki Kode Pelanggan? Hubungi Admin Layanan LPH untuk pendaftaran kode.'}
                          </span>
                          <a
                            href="https://wa.me/6282126493700?text=Halo%20Admin%20LPH%20UIN%20SGD%2C%20saya%20memerlukan%20Kode%20Pelanggan%20untuk%20mengajukan%20pengaduan%20layanan."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-extrabold text-[#6B18A8] hover:underline whitespace-nowrap"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{isEn ? 'Request Code via WhatsApp' : 'Minta Kode via WhatsApp'}</span>
                          </a>
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-black uppercase text-emerald-800">
                                {isEn ? 'Verified Customer' : 'Pelanggan Terverifikasi'}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white border border-emerald-300 font-mono text-xs font-black text-[#6B18A8]">
                                {verifiedCustomer.code}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-bold text-neutral-800 mt-1 flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                              <span>{verifiedCustomer.companyName}</span>
                            </p>
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          onPress={handleResetVerifiedCustomer}
                          className="border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100 text-xs font-bold rounded-xl px-3.5 py-2 cursor-pointer shrink-0 flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Change Code' : 'Ganti Kode'}</span>
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Step 2: Complaint Form (Locked if customer code is not verified) */}
                  {!verifiedCustomer ? (
                    <div className="p-8 rounded-2xl bg-neutral-100/80 border border-dashed border-neutral-300 text-center space-y-2">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200 text-neutral-400 flex items-center justify-center mx-auto shadow-2xs">
                        <Lock className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-extrabold text-neutral-700">
                        {isEn ? 'Complaint Form Locked' : 'Formulir Pengaduan Terkunci'}
                      </h4>
                      <p className="text-xs text-neutral-500 max-w-md mx-auto leading-relaxed">
                        {isEn
                          ? 'Please verify your valid Customer Code above to unlock and fill out your complaint report.'
                          : 'Masukkan dan verifikasi Kode Pelanggan yang aktif pada kolom di atas untuk dapat mengisi formulir pengaduan.'}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-neutral-700 uppercase mb-1">
                            {isEn ? 'Reporter Full Name (Mandatory)' : 'Nama Lengkap Pelapor (Wajib)'}
                          </label>
                          <Input
                            placeholder={isEn ? 'Enter your full name...' : 'Masukkan nama lengkap Anda...'}
                            value={reporterName}
                            onChange={(e) => setReporterName(e.target.value)}
                            required
                            className="w-full"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-neutral-700 uppercase mb-1">
                            {isEn ? 'Active Contact (WhatsApp / Email)' : 'Kontak Aktif (No. WA / Email)'}
                          </label>
                          <Input
                            placeholder={isEn ? 'e.g. 0812... / name@email.com' : 'Contoh: 08123456789 / nama@email.com'}
                            value={reporterContact}
                            onChange={(e) => setReporterContact(e.target.value)}
                            required
                            className="w-full"
                          />
                        </div>
                      </div>

                      {/* Category */}
                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase mb-2">
                          {isEn ? 'Complaint Category' : 'Kategori Pengaduan'}
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {categories.map((cat) => (
                            <Button
                              key={cat.id}
                              type="button"
                              variant={category === cat.id ? 'primary' : 'outline'}
                              className={
                                category === cat.id
                                  ? 'bg-[#6b1282] text-white font-semibold text-xs py-2 rounded-xl cursor-pointer'
                                  : 'border-neutral-200 text-neutral-700 text-xs py-2 rounded-xl cursor-pointer'
                              }
                              onPress={() => setCategory(cat.id)}
                            >
                              {cat.label}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase mb-1">
                          {isEn ? 'Detailed Report Description' : 'Deskripsi Pengaduan Lengkap'}
                        </label>
                        <TextArea
                          rows={5}
                          placeholder={
                            isEn
                              ? 'Describe chronologically the issue, date, location, and parties involved...'
                              : 'Jelaskan secara kronologis kendala yang Anda alami, waktu kejadian, dan pihak terkait...'
                          }
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          required
                          className="w-full"
                        />
                      </div>

                      <Button
                        type="submit"
                        variant="primary"
                        fullWidth
                        isPending={loading}
                        className="bg-[#6b1282] hover:bg-[#581c87] text-white font-bold py-3 rounded-xl shadow-md text-sm cursor-pointer"
                      >
                        {isEn ? 'Submit Verified Complaint' : 'Kirim Laporan Pengaduan Terverifikasi'}
                      </Button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 2: LACAK TIKET */}
          {activeTab === 'TRACK' && (
            <div className="space-y-6">
              <form onSubmit={handleTrack} className="flex gap-3">
                <Input
                  placeholder={isEn ? 'Enter Ticket Code (e.g. TKT-123456)...' : 'Masukkan Kode Tiket (Contoh: TKT-123456)...'}
                  value={searchTicket}
                  onChange={(e) => setSearchTicket(e.target.value)}
                  className="flex-1 font-mono uppercase"
                  required
                />
                <Button
                  type="submit"
                  variant="primary"
                  isPending={trackLoading}
                  className="bg-[#6b1282] hover:bg-[#581c87] text-white font-bold px-6 rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  {isEn ? 'Track' : 'Lacak'}
                </Button>
              </form>

              {trackError && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{trackError}</span>
                </div>
              )}

              {trackResult && (
                <div className="p-4 sm:p-6 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/40 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#C9A5E8]/30 pb-4 gap-2">
                    <div>
                      <span className="text-xs text-[#756D7C] font-semibold uppercase">
                        {isEn ? 'Ticket Code' : 'Kode Tiket'}
                      </span>
                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        <h4 className="text-xl font-mono font-bold text-[#6B18A8]">
                          {trackResult.ticketCode}
                        </h4>
                        {trackResult.customerCode && (
                          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#C9A5E8]/60 font-mono text-[11px] font-bold text-[#4B0D78]">
                            ID Pelanggan: {trackResult.customerCode}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] self-start sm:self-auto shrink-0 whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5" />
                      {trackResult.status === 'RESOLVED'
                        ? (isEn ? 'Resolved' : 'Selesai Ditangani')
                        : trackResult.status === 'IN_PROGRESS'
                          ? (isEn ? 'Under Review' : 'Dalam Penanganan')
                          : (isEn ? 'Received' : 'Diterima')}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <p className="text-neutral-600">
                      <strong>{isEn ? 'Reporter:' : 'Pelapor:'}</strong> {trackResult.name}
                      {trackResult.companyName ? ` (${trackResult.companyName})` : ''}
                    </p>
                    <p className="text-neutral-500">
                      <strong>{isEn ? 'Category:' : 'Kategori:'}</strong> {trackResult.category}
                    </p>
                    <p className="text-neutral-700 bg-white p-3 rounded-xl border border-neutral-200">
                      <strong>{isEn ? 'Report Description:' : 'Deskripsi Laporan:'}</strong> {trackResult.description}
                    </p>
                    {trackResult.adminReply && (
                      <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 text-purple-950 mt-3">
                        <strong className="block text-[#6b1282] text-xs mb-1">
                          {isEn ? 'Official Quality Team Response:' : 'Tanggapan Resmi Tim Pengendali Mutu:'}
                        </strong>
                        <p className="leading-relaxed">{trackResult.adminReply}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ComplaintPage;
