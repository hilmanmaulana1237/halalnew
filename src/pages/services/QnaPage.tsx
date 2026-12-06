import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input, Accordion } from '@heroui/react';
import { HelpCircle, Sparkles, MessageCircle, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import type { KnowledgeBaseItem } from '@/types';
import { useLanguage } from '@/context/LanguageContext';
import { SparklesCore } from '@/components/ui/sparkles';
import { askOpenRouterAI, type SuggestedAction } from '@/services/openRouterService';
import { AiMarkdownText } from '@/components/ui/ai-markdown-text';

const INITIAL_FAQS_ID: KnowledgeBaseItem[] = [
  {
    id: 1,
    question: 'Bagaimana tahapan pemeriksaan sertifikasi halal jalur reguler di LPH UIN SGD Bandung?',
    answer:
      'Pemeriksaan halal jalur reguler di LPH UIN SGD mencakup 5 tahapan utama: (1) Pendaftaran permohonan di SIHALAL BPJPH dan memilih LPH UIN Sunan Gunung Djati Bandung, (2) Verifikasi kelengkapan berkas dan dokumen Sistem Jaminan Produk Halal (SJPH), (3) Penjadwalan dan pelaksanaan audit lapangan fasilitas produksi oleh Tim Auditor Halal berlisensi, (4) Pengujian laboratorium terakreditasi apabila terdapat bahan kritis yang memerlukan uji deteksi kandungan babi atau kadar alkohol, dan (5) Sidang Fatwa Halal MUI hingga penerbitan Sertifikat Halal resmi oleh BPJPH.',
    tags: 'PROSEDUR',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    question: 'Berapa lama estimasi waktu pemeriksaan halal di LPH UIN SGD Bandung?',
    answer:
      'Waktu pemeriksaan lapangan dan audit laboratorium di LPH UIN SGD diselesaikan dalam waktu 10 hingga 15 hari kerja terhitung sejak dokumen permohonan diverifikasi lengkap di sistem SIHALAL BPJPH.',
    tags: 'PROSEDUR',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    question: 'Apa saja dokumen persyaratan wajib yang harus disiapkan sebelum mengajukan audit halal?',
    answer:
      'Dokumen utama mencakup: 1. NIB (Nomor Induk Berusaha), 2. Manual Sistem Jaminan Produk Halal (SJPH), 3. Daftar nama produk dan bahan baku beserta sertifikat halal asal bahannya, 4. Matriks produk dan alur proses produksi higienis, 5. Surat keputusan penetapan Penyelia Halal bersertifikat.',
    tags: 'SYARAT',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 4,
    question: 'Bagaimana penentuan tarif pemeriksaan halal reguler di LPH UIN SGD?',
    answer:
      'Tarif pemeriksaan mengacu pada standar Keputusan Kepala BPJPH Kemenag RI dengan komponen dasar skala usaha (Mikro, Kecil, Menengah, Besar), jumlah varian produk, dan kebutuhan uji saintifik laboratorium. Anda dapat memanfaatkan fitur Kalkulator Tarif di website kami untuk estimasi transparan.',
    tags: 'TARIF',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 5,
    question: 'Apakah laboratorium UIN SGD melayani pengujian kandungan babi dan alkohol untuk umum?',
    answer:
      'Ya, Laboratorium Pengujian Halal Terpadu UIN Sunan Gunung Djati Bandung melayani pengujian deteksi kandungan babi secara akurat, pemeriksaan kadar alkohol/etanol pada produk olahan, serta pengujian kehalalan gelatin, baik untuk pelaku usaha yang sedang diaudit maupun permohonan pengujian mandiri dari industri.',
    tags: 'LABORATORIUM',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_FAQS_EN: KnowledgeBaseItem[] = [
  {
    id: 1,
    question: 'What are the key stages of regular halal inspection at LPH UIN SGD Bandung?',
    answer:
      'Regular halal inspection at LPH UIN SGD encompasses 5 essential stages: (1) Submission on BPJPH SIHALAL selecting LPH UIN Sunan Gunung Djati Bandung, (2) Verification of Halal Assurance System (SJPH) and ingredient documents, (3) On-site production facility audit by licensed halal auditors, (4) Accredited laboratory analysis whenever critical ingredients require testing for pork derivatives or alcohol content, and (5) MUI Fatwa Council decree leading to official BPJPH Halal Certificate issuance.',
    tags: 'PROCEDURE',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    question: 'What is the turnaround time for halal inspection at LPH UIN SGD Bandung?',
    answer:
      'Field inspections and laboratory evaluations at LPH UIN SGD are completed within 10 to 15 working days once the application documents have been verified on the official BPJPH SIHALAL system.',
    tags: 'PROCEDURE',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    question: 'What mandatory documents are required prior to applying for a halal audit?',
    answer:
      'Key documents include: 1. Business Identification Number (NIB), 2. Halal Product Assurance Manual (SJPH), 3. Ingredient list and supporting halal certificates, 4. Product matrix and production flow diagram, 5. Decree appointing certified internal Halal Supervisors.',
    tags: 'REQUIREMENTS',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 4,
    question: 'How are regular halal inspection fees determined at LPH UIN SGD?',
    answer:
      'Fees follow the official BPJPH Ministry of Religious Affairs regulation based on company scale (Micro, Small, Medium, Large), product variety, and laboratory testing scope. You can use our Halal Fee Calculator for transparent estimates.',
    tags: 'FEES',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 5,
    question: 'Does the UIN SGD laboratory offer pork detection and alcohol testing for public enterprises?',
    answer:
      'Yes, our Integrated Halal Testing Laboratory provides high-accuracy pork derivative detection, alcohol content analysis, and gelatin verification for both audit clients and independent corporate testing requests.',
    tags: 'LABORATORY',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const QnaPage: React.FC = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [faqs, setFaqs] = useState<KnowledgeBaseItem[]>(isEn ? INITIAL_FAQS_EN : INITIAL_FAQS_ID);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // AI QnA state
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiAction, setAiAction] = useState<SuggestedAction | undefined>(undefined);
  const [aiWaUrl, setAiWaUrl] = useState<string | undefined>(undefined);
  const [aiErrorNotice, setAiErrorNotice] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const baseFaqs = isEn ? INITIAL_FAQS_EN : INITIAL_FAQS_ID;
    try {
      const rawKb = localStorage.getItem('lph_kb_list');
      if (rawKb) {
        const parsed = JSON.parse(rawKb);
        if (Array.isArray(parsed) && parsed.length > 0 && !isEn) {
          const merged = [...baseFaqs];
          parsed.forEach((item: KnowledgeBaseItem) => {
            if (
              item?.question &&
              item?.answer &&
              !merged.some((b) => b.question.toLowerCase() === item.question.toLowerCase())
            ) {
              merged.push(item);
            }
          });
          setFaqs(merged);
          setActiveCategory('ALL');
          return;
        }
      }
    } catch {}
    setFaqs(baseFaqs);
    setActiveCategory('ALL');
  }, [language, isEn]);

  const askQuestionText = async (questionText: string) => {
    const cleaned = questionText.trim();
    if (!cleaned || aiLoading) return;
    setAiQuestion(cleaned);
    setAiLoading(true);
    setAiAnswer(null);
    setAiAction(undefined);
    setAiWaUrl(undefined);
    setAiErrorNotice(null);

    try {
      const result = await askOpenRouterAI(cleaned, [], language);
      setAiAnswer(result.answer);
      setAiAction(result.suggestedAction);
      setAiWaUrl(result.waUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      const isRateLimited = msg.toLowerCase().includes('terlalu banyak');
      setAiErrorNotice(
        isRateLimited
          ? msg
          : isEn
            ? 'AI connection is temporarily busy. Below is a quick guide, or contact our official WhatsApp team directly.'
            : 'Koneksi ke AI sedang sibuk. Berikut panduan ringkasnya, atau langsung konsultasi dengan tim kami via WhatsApp.'
      );
      setAiAnswer(
        isEn
          ? 'Under BPJPH regulations and LPH UIN SGD Bandung guidelines, every business must ensure raw materials possess valid halal certificates or belong to the positive list. Please contact our auditor team via WhatsApp for personalized technical support.'
          : 'Berdasarkan aturan jaminan produk halal BPJPH dan pedoman LPH UIN SGD Bandung, setiap pelaku usaha wajib memastikan bahan baku memiliki sertifikat halal yang valid atau masuk daftar bahan aman. Silakan hubungi tim auditor kami via WhatsApp untuk bantuan teknis lebih lanjut.'
      );
      setAiWaUrl(
        `https://wa.me/6282126493700?text=${encodeURIComponent(`Halo Admin LPH UIN SGD, saya ingin bertanya mengenai: "${cleaned}"`)}`
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    await askQuestionText(aiQuestion);
  };

  const categories = isEn
    ? [
      { id: 'ALL', label: 'All' },
      { id: 'PROCEDURE', label: 'Procedure' },
      { id: 'REQUIREMENTS', label: 'Requirements' },
      { id: 'FEES', label: 'Tariff & Fees' },
      { id: 'LABORATORY', label: 'Laboratory' },
    ]
    : [
      { id: 'ALL', label: 'Semua' },
      { id: 'PROSEDUR', label: 'Prosedur' },
      { id: 'SYARAT', label: 'Syarat' },
      { id: 'TARIF', label: 'Tarif' },
      { id: 'LABORATORIUM', label: 'Laboratorium' },
    ];

  const filteredFaqs = faqs.filter((item) => {
    const matchCat =
      activeCategory === 'ALL' ||
      item.tags?.toUpperCase().includes(activeCategory);
    const matchQuery =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <div className="flex flex-col w-full min-h-screen bg-neutral-50 pb-20">
      {/* Banner in Royal Purple Gradient with Yellow Accents & Sparkles */}
      <section className="relative py-20 lg:py-24 bg-[#1a0726] text-white overflow-hidden text-center">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#4B0D78] via-[#6B18A8] via-[#F5D32F] to-[#6B18A8]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a0726] via-[#4a0d5c] to-[#1a0726] opacity-95" />
        <SparklesCore
          id="qna-sparkles"
          minSize={0.7}
          maxSize={2.2}
          particleDensity={35}
          particleColor={['#ffffff', '#f5d0fe', '#F5D32F', '#d8b4fe']}
        />
        <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7D1] text-[#713f12] text-xs font-extrabold uppercase tracking-wider mb-4 border border-[#F5D32F] shadow-xs">
            <HelpCircle className="w-3.5 h-3.5 text-[#eab308]" />
            {isEn ? 'Help Center & Quick Consultation' : 'Pusat Bantuan & Konsultasi Cepat'}
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white drop-shadow-2xl leading-tight">
            {isEn ? (
              <>FAQ & <span className="text-[#F5D32F]">Halal Q&A</span> Center</>
            ) : (
              <>Pusat FAQ & <span className="text-[#F5D32F]">Halal QnA</span></>
            )}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-neutral-200 max-w-2xl mx-auto leading-relaxed font-normal">
            {isEn
              ? 'Find comprehensive answers regarding regular halal inspection, laboratory testing, tariff estimation, and official BPJPH regulations.'
              : 'Temukan jawaban komprehensif seputar proses sertifikasi halal reguler LPH, uji laboratorium hayati, estimasi tarif, dan regulasi resmi BPJPH.'}
          </p>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-8 space-y-8">
        {/* Interactive AI Ask Card */}
        <Card className="bg-white rounded-3xl border border-neutral-200/80 shadow-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-[#1a0726]">
            <Sparkles className="w-5 h-5 text-purple-600" />
            <h3 className="text-lg font-bold">
              {isEn ? 'Ask LPH UIN SGD AI Assistant' : 'Tanya Asisten AI LPH UIN SGD'}
            </h3>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed">
            {isEn
              ? 'Ask specific questions about raw materials, SIHALAL documents, or audit procedures.'
              : 'Ajukan pertanyaan spesifik tentang bahan, dokumen SIHALAL, atau alur sertifikasi halal.'}
          </p>
          <form onSubmit={handleAskAI} className="flex flex-col sm:flex-row gap-2">
            <Input
              placeholder={
                isEn
                  ? 'e.g. Does emulsifier E471 require a halal certificate?...'
                  : 'Contoh: Apakah emulsifier E471 butuh sertifikat halal?...'
              }
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              maxLength={500}
              className="flex-1"
              required
            />
            <Button
              type="submit"
              variant="primary"
              isPending={aiLoading}
              className="bg-[#6b1282] hover:bg-[#581c87] text-white font-bold px-6 rounded-xl text-xs sm:text-sm cursor-pointer shrink-0"
            >
              {aiLoading ? (isEn ? 'Answering...' : 'Memproses...') : (isEn ? 'Ask AI' : 'Tanya AI')}
            </Button>
          </form>

          {/* Example Prompts */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(isEn
              ? [
                  'How long does regular halal certification take?',
                  'Documents needed for SIHALAL registration?',
                  'Does bakery emulsifier require a halal check?',
                ]
              : [
                  'Berapa lama proses sertifikasi halal reguler?',
                  'Apa saja syarat dokumen daftar di SIHALAL?',
                  'Bagaimana cara cek biaya estimasi audit?',
                ]
            ).map((sample) => (
              <Button
                key={sample}
                size="sm"
                variant="outline"
                isDisabled={aiLoading}
                onPress={() => void askQuestionText(sample)}
                className="border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 text-[#6b1282] text-[11px] font-semibold rounded-full px-3 py-1 cursor-pointer"
              >
                {sample}
              </Button>
            ))}
          </div>

          {aiAnswer && (
            <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs sm:text-sm text-purple-950 space-y-3 mt-4 animate-in fade-in duration-300">
              <span className="font-bold text-[#6b1282] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-600" />
                {isEn ? 'Halal Assistant Answer:' : 'Jawaban Asisten Halal:'}
              </span>
              {aiErrorNotice && (
                <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  {aiErrorNotice}
                </p>
              )}
              <AiMarkdownText text={aiAnswer} className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-purple-950" />
              {(aiAction || aiWaUrl) && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-purple-200/70">
                  {aiAction &&
                    (aiAction.to ? (
                      <Link
                        to={aiAction.to}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FFF7D1] hover:bg-[#ffef9e] text-[#713f12] font-bold text-xs border border-[#F5D32F] transition-colors"
                      >
                        <span>{aiAction.label}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <a
                        href={aiAction.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FFF7D1] hover:bg-[#ffef9e] text-[#713f12] font-bold text-xs border border-[#F5D32F] transition-colors"
                      >
                        <span>{aiAction.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  {aiWaUrl && (
                    <a
                      href={aiWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Consult via WhatsApp' : 'Tanya Lebih Lanjut via WhatsApp'}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Filter & Search */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                variant={activeCategory === cat.id ? 'primary' : 'outline'}
                className={
                  activeCategory === cat.id
                    ? 'bg-[#6b1282] text-white font-bold text-xs py-1 px-3 rounded-lg'
                    : 'border-neutral-200 text-neutral-700 text-xs py-1 px-3 rounded-lg hover:bg-white'
                }
                onPress={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </Button>
            ))}
          </div>

          {/* Search Input */}
          <div className="w-full sm:w-64">
            <Input
              placeholder={isEn ? 'Search keywords...' : 'Cari kata kunci...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
        </div>

        {/* Accordion FAQ List using HeroUI Accordion */}
        <Card className="bg-white rounded-3xl border border-neutral-200/80 shadow-md p-6 sm:p-8">
          <Accordion className="w-full divide-y divide-neutral-100">
            {filteredFaqs.map((faq) => (
              <Accordion.Item key={faq.id} className="py-3">
                <Accordion.Heading>
                  <Accordion.Trigger className="text-left font-bold text-neutral-900 text-sm sm:text-base hover:text-[#6b1282] transition-colors py-2 flex items-center justify-between w-full">
                    <span>{faq.question}</span>
                    <Accordion.Indicator>
                      <ChevronDown className="w-4 h-4 text-neutral-400" />
                    </Accordion.Indicator>
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body className="pt-2 pb-4 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {faq.answer}
                  </Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
        </Card>
      </div>
    </div>
  );
};

export default QnaPage;
