import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button, Card, Modal, Tabs } from '@heroui/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileCheck,
  FileText,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  MapPin,
  MessageCircle,
  Microscope,
  Newspaper,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Sparkles,
  Users,
  Utensils,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HeroVideoBanner } from '@/components/ui/hero-video-banner';
import { MetricCard } from '@/components/ui/metric-card';
import { BentoGrid, BentoGridItem } from '@/components/ui/bento-grid';
import { LogoLoop, type LogoLoopItem } from '@/components/ui/LogoLoop';
import { Spotlight } from '@/components/ui/spotlight';
import { SectionHeader } from '@/components/ui/section-header';
import { BackgroundGradient } from '@/components/ui/background-gradient';
import { MovingBorderButton } from '@/components/ui/moving-border';
import { TimelineSteps } from '@/components/ui/timeline-steps';
import { CardSpotlight } from '@/components/ui/card-spotlight';
import { CardContainer, CardBody, CardItem } from '@/components/ui/3d-card';
import { useLanguage } from '@/context/LanguageContext';
import { OrganicWave, LiquidDripWave, YellowDotGrid, YellowHighlight, OrganicBlob } from '@/components/ui/decorative-shapes';
import { getDirectors, getUinServices, DIRECTORS, type Director } from '@/data/directorsData';
import {
  getHomeAchievements,
  HOME_ACHIEVEMENTS_UPDATED_EVENT,
  type HomeAchievementIcon,
  type HomeAchievementsConfig,
} from '@/services/homeStatsService';
import { api } from '@/services/api';
import {
  getPublishedNews,
  getStoredNewsList,
  NEWS_UPDATED_EVENT,
} from '@/services/newsService';
import type { NewsItem } from '@/types';

const ACHIEVEMENT_ICONS: Record<HomeAchievementIcon, React.ReactNode> = {
  award: <Award className="w-5 h-5" />,
  fileCheck: <FileCheck className="w-5 h-5" />,
  users: <Users className="w-5 h-5" />,
  flask: <FlaskConical className="w-5 h-5" />,
};

const PARTNER_LOGO_ROWS: [LogoLoopItem[], LogoLoopItem[]] = [
  [
    {
      title: 'Halal Indonesia (BPJPH)',
      ariaLabel: 'Halal Indonesia BPJPH',
      node: (
        <img
          src="/assets/images/uin_sgd/uin_18.webp"
          alt="Halal Indonesia"
          className="h-14 w-auto object-contain [filter:brightness(0)_saturate(100%)_invert(14%)_sepia(68%)_saturate(3614%)_hue-rotate(271deg)_brightness(82%)_contrast(104%)]"
          draggable={false}
        />
      ),
    },
    {
      title: 'Kementerian Agama RI & BPJPH',
      ariaLabel: 'BPJPH Kementerian Agama RI',
      node: (
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#25032E] shadow-sm">
          <img
            src="/assets/images/uin_sgd/uin_19.webp"
            alt="BPJPH Kementerian Agama RI"
            className="h-11 w-auto object-contain"
            draggable={false}
          />
        </div>
      ),
    },
    {
      src: '/assets/images/uin_sgd/uin_20.webp',
      alt: 'UIN Sunan Gunung Djati Bandung & BLU Speed',
      title: 'UIN Sunan Gunung Djati Bandung',
    },
    {
      title: 'Lembaga Pemeriksa Halal UIN SGD',
      ariaLabel: 'Lembaga Pemeriksa Halal UIN Sunan Gunung Djati Bandung',
      node: (
        <img
          src="/assets/images/uin_sgd/logo_lph_official_purple.webp"
          alt="LPH UIN SGD Bandung"
          className="h-14 w-auto object-contain rounded-xl shadow-xs"
          draggable={false}
        />
      ),
    },
  ],
  [
    {
      src: '/assets/images/uin_sgd/uin_21.webp',
      alt: 'Indonesian Journal of Halal Research',
      title: 'Indonesian Journal of Halal Research',
    },
    {
      title: 'Pusat Kajian Halal (Halal Center UIN SGD)',
      ariaLabel: 'Halal Center UIN Sunan Gunung Djati Bandung',
      node: (
        <img
          src="/assets/images/uin_sgd/logo_halal_center_uin.webp"
          alt="Halal Center UIN SGD Bandung"
          className="h-14 w-auto object-contain rounded-xl shadow-xs"
          draggable={false}
        />
      ),
    },
    {
      title: 'Akademi JULEHA UIN SGD',
      ariaLabel: 'Akademi Juleha UIN SGD',
      node: (
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#1a0726] shadow-sm">
          <img
            src="/assets/images/uin_sgd/uin_23.webp"
            alt="Akademi JULEHA UIN SGD"
            className="h-11 w-auto object-contain"
            draggable={false}
          />
        </div>
      ),
    },
    {
      title: 'Pemeriksaan Halal Terakreditasi Utama BPJPH',
      ariaLabel: 'Pemeriksaan Halal Terakreditasi Utama BPJPH',
      node: (
        <div className="inline-flex items-center gap-2.5 text-[#1e1b4b]">
          <ShieldCheck className="w-8 h-8 text-[#6B18A8] shrink-0" />
          <div className="text-left leading-tight">
            <span className="block text-sm font-black tracking-tight">Akreditasi Utama BPJPH</span>
            <span className="block text-[11px] font-bold text-[#6B18A8] uppercase tracking-wider">Makanan &amp; Minuman · Nasional &amp; Global</span>
          </div>
        </div>
      ),
    },
  ],
];

export const HomePage: React.FC = () => {
  const { language, t } = useLanguage();
  const isEn = language === 'en';
  const directors = getDirectors(isEn);
  const uinServices = getUinServices(isEn);
  const [activeTab, setActiveTab] = useState<string>('artikel');
  const [homeAchievements, setHomeAchievements] = useState<HomeAchievementsConfig>(getHomeAchievements());
  const [publishedNews, setPublishedNews] = useState<NewsItem[]>(() =>
    getPublishedNews(getStoredNewsList([]))
  );

  useEffect(() => {
    const syncAchievements = () => setHomeAchievements(getHomeAchievements());
    window.addEventListener(HOME_ACHIEVEMENTS_UPDATED_EVENT, syncAchievements);
    window.addEventListener('storage', syncAchievements);
    return () => {
      window.removeEventListener(HOME_ACHIEVEMENTS_UPDATED_EVENT, syncAchievements);
      window.removeEventListener('storage', syncAchievements);
    };
  }, []);

  useEffect(() => {
    const syncLocalNews = () => {
      setPublishedNews(getPublishedNews(getStoredNewsList([])));
    };
    window.addEventListener(NEWS_UPDATED_EVENT, syncLocalNews);
    window.addEventListener('storage', syncLocalNews);

    const fetchLatestNews = async () => {
      try {
        const res = await api.get('/news');
        if (res.data?.success && Array.isArray(res.data.data)) {
          setPublishedNews(getPublishedNews(res.data.data));
        }
      } catch {
        // Offline / localStorage fallback already initialized
      }
    };
    fetchLatestNews();

    return () => {
      window.removeEventListener(NEWS_UPDATED_EVENT, syncLocalNews);
      window.removeEventListener('storage', syncLocalNews);
    };
  }, []);

  const tabFilteredNews = React.useMemo(() => {
    const categoryGroups: Record<string, string[]> = {
      uin_berita: ['KEGIATAN', 'ACARA', 'AGENDA'],
      jurnal: ['JURNAL', 'RISET', 'PUBLIKASI'],
      pelatihan: ['PELATIHAN', 'BIMTEK', 'EDUKASI'],
      fatwa: ['REGULASI', 'FATWA', 'BPJPH'],
    };
    if (activeTab === 'artikel') {
      return publishedNews.slice(0, 3);
    }
    const allowed = categoryGroups[activeTab] || [];
    return publishedNews
      .filter((item) => allowed.includes((item.category || '').toUpperCase()))
      .slice(0, 3);
  }, [publishedNews, activeTab]);

  const officeLocation = {
    title: isEn
      ? 'Integrated Halal Testing Laboratory & Secretariat'
      : 'Gedung Laboratorium Pengujian Halal Terpadu & Sekretariat LPH',
    complex: isEn
      ? 'Integrated Campus Complex UIN Sunan Gunung Djati Bandung'
      : 'Kawasan Kampus Terpadu UIN Sunan Gunung Djati Bandung',
    address: isEn
      ? 'Integrated Halal Laboratory Building, Integrated Campus Complex UIN Sunan Gunung Djati Bandung, Jl. Cimencrang, Gedebage, Bandung, West Java 40294 (Adjacent to Al-Jabbar Grand Mosque)'
      : 'Gedung Laboratorium Halal Terpadu, Kawasan Kampus Terpadu UIN Sunan Gunung Djati Bandung, Jl. Cimencrang, Gedebage, Kota Bandung, Jawa Barat 40294 (Kawasan Masjid Raya Al-Jabbar)',
    lat: -6.9389,
    lng: 107.7025,
    query: '-6.9389,107.7025+(Gedung+Laboratorium+Halal+Terpadu+UIN+Sunan+Gunung+Djati)',
    gmapsDirectUrl: 'https://maps.google.com/?q=-6.9389,107.7025',
  };

  return (
    <div className="flex flex-col w-full overflow-hidden bg-white">
      {/* 1. HERO BANNER WITH VIDEO & SEARCH CARD (Aceternity UI Rebuild) */}
      <HeroVideoBanner />

      {/* 2. STATS SECTION (Dynamic Achievements synced from Admin Panel) */}
      <section className="relative z-30 w-full pt-6 pb-14 sm:pb-20 bg-gradient-to-b from-white via-[#FAF7FD]/80 to-white overflow-hidden">
        <YellowDotGrid rows={3} cols={6} className="absolute -top-4 right-12 opacity-30 pointer-events-none hidden md:grid" />
        <div className="relative max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {homeAchievements.items.map((item) => (
              <MetricCard
                key={item.id}
                label={isEn ? item.labelEn : item.labelId}
                value={isEn ? item.valueEn || item.value : item.value}
                numberTarget={item.numberTarget && item.numberTarget > 0 ? item.numberTarget : undefined}
                suffix={item.suffix}
                change={isEn ? item.changeEn : item.changeId}
                isPositive={true}
                accentColor="purple"
                description={isEn ? item.descEn : item.descId}
                icon={ACHIEVEMENT_ICONS[item.icon] || <Award className="w-5 h-5" />}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. ABOUT LPH SECTION (Soft Purple Canvas with Yellow Accents) */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-white via-[#FAF7FD] to-[#FAF7FD]/90 border-y border-[#C9A5E8]/30 relative overflow-hidden" id="tentang">
        <YellowDotGrid rows={4} cols={5} className="absolute top-8 left-8 opacity-25 pointer-events-none hidden lg:grid" />
        <YellowDotGrid rows={3} cols={4} className="absolute bottom-8 right-8 opacity-20 pointer-events-none hidden md:grid" />

        <div className="relative z-10 max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Certificate Visual with Aceternity BackgroundGradient Glow */}
            <div className="lg:col-span-5 flex justify-center">
              <BackgroundGradient className="rounded-[24px] p-2 bg-white shadow-xl shadow-purple-900/10">
                <div className="relative rounded-2xl overflow-hidden bg-white p-3 border border-[#C9A5E8]/30">
                  <img
                    src="/assets/images/certificate.png"
                    alt="Sertifikat Akreditasi LPH UIN Sunan Gunung Djati Bandung"
                    className="w-full max-h-[460px] object-contain rounded-xl"
                  />
                </div>
              </BackgroundGradient>
            </div>

            {/* Content (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] uppercase tracking-wider shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#eab308]" />
                {isEn ? 'About Us' : 'Tentang Kami'}
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#292333] tracking-tight leading-snug">
                {isEn ? 'LPH UIN SGD Through the ' : 'LPH UIN SGD Melalui Konsep '}
                <YellowHighlight className="text-[#6B18A8] whitespace-nowrap">
                  “Halalsphere University”
                </YellowHighlight>
              </h2>

              <p className="text-base sm:text-lg text-[#756D7C] leading-relaxed font-normal">
                {isEn
                  ? 'Halal Inspection Agency (LPH) UIN Sunan Gunung Djati Bandung is officially accredited with UTAMA qualification by BPJPH Ministry of Religious Affairs to inspect and test food and beverage products across Indonesia and internationally.'
                  : 'Lembaga Pemeriksa Halal (LPH) UIN Sunan Gunung Djati Bandung telah terakreditasi resmi dengan kualifikasi Utama oleh BPJPH Kementerian Agama RI untuk melayani pemeriksaan dan pengujian produk makanan serta minuman di tingkat nasional maupun internasional.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-[#C9A5E8]/40 shadow-sm flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F5EDFB] text-[#6B18A8] border border-[#C9A5E8]/30 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#6B18A8]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#292333] text-sm">
                      {isEn ? 'Sharia Integrity' : 'Integritas Syar’i'}
                    </h4>
                    <p className="text-xs text-[#756D7C] mt-1">
                      {isEn
                        ? 'Absolute compliance with MUI fatwas and halal product assurance regulations.'
                        : 'Kepatuhan mutlak terhadap fatwa MUI dan regulasi jaminan produk halal.'}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-[#F5D32F]/50 shadow-sm flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F]/40 flex items-center justify-center shrink-0">
                    <Microscope className="w-5 h-5 text-[#eab308]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#292333] text-sm">
                      {isEn ? 'Scientific & Precision' : 'Saintifik & Presisi'}
                    </h4>
                    <p className="text-xs text-[#756D7C] mt-1">
                      {isEn
                        ? 'Accredited laboratory testing for porcine DNA and ethanol contamination.'
                        : 'Laboratorium pengujian deteksi kandungan babi dan cemaran alkohol terakreditasi resmi.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <Link to="/tentang">
                  <Button
                    variant="primary"
                    className="bg-[#6B18A8] hover:bg-[#58138a] text-white font-bold px-7 py-3 rounded-xl text-sm shadow-md shadow-purple-950/15 cursor-pointer"
                  >
                    {isEn ? 'View Full Profile' : 'Lihat Profil Lengkap'}
                  </Button>
                </Link>
                <Link to="/layanan/kalkulator">
                  <Button
                    variant="primary"
                    className="bg-[#F5D32F] hover:bg-[#eab308] text-[#3B074A] font-extrabold px-7 py-3 rounded-xl text-sm shadow-sm cursor-pointer"
                  >
                    {isEn ? 'Start Halal Certification' : 'Mulai Sertifikasi Halal'}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TWO MAIN SERVICES CARDS (Crisp Pure White with Yellow & Purple Accents) */}
      <section className="py-20 lg:py-24 bg-gradient-to-b from-[#FAF7FD]/80 via-white to-[#FAF7FD]/50 relative overflow-hidden" id="layanan">
        <YellowDotGrid rows={3} cols={6} className="absolute top-10 right-10 opacity-25 pointer-events-none hidden lg:grid" />
        <div className="max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <SectionHeader
            badge={isEn ? 'CORE SERVICES' : 'LAYANAN UTAMA'}
            badgeColor="yellow"
            title={isEn ? 'Excellence in Every Step of Halal Certification' : 'Kemudahan dalam Setiap Langkah Sertifikasi Halal'}
            subtitle={isEn
              ? 'Comprehensive end-to-end inspection ensuring your products meet both Islamic sharia requirements and government regulations.'
              : 'Pemeriksaan komprehensif dari hulu ke hilir untuk memastikan produk Anda memenuhi syarat syariah dan regulasi pemerintah.'}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Card 1 - LPH Reguler */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl border border-[#C9A5E8]/40 bg-white overflow-hidden shadow-lg shadow-purple-950/5 hover:shadow-xl hover:border-[#6B18A8]/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-64 sm:h-72 overflow-hidden">
                  <img
                    src="/assets/images/layanan-pemeriksaan-halal.jpg"
                    alt="Pemeriksaan Kehalalan Produk"
                    className="w-full h-full object-cover object-[50%_25%] hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#6B18A8] text-white shadow-md">
                      LPH Terakreditasi
                    </span>
                  </div>
                </div>
                <div className="p-7 pb-2">
                  <h3 className="text-xl sm:text-2xl font-black text-[#292333]">
                    {isEn ? 'Product Halal Inspection (Regular Scheme)' : 'Pemeriksaan Kehalalan Produk (Jalur Reguler)'}
                  </h3>
                  <p className="text-[#756D7C] text-sm leading-relaxed mt-3">
                    {isEn
                      ? 'Core services of LPH UIN SGD encompassing thorough evaluations of production processes, raw materials, on-site facility audits, and Halal Assurance Systems (SJPH) for corporate and industrial enterprises.'
                      : 'Layanan utama LPH UIN SGD mencakup pemeriksaan menyeluruh terhadap proses produksi, validasi bahan baku, audit fasilitas manufaktur, dan Sistem Jaminan Produk Halal (SJPH) bagi pelaku usaha industri.'}
                  </p>
                </div>
              </div>
              <div className="p-5 sm:p-7 pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-purple-50 mt-4">
                <Link to="/layanan/kalkulator" className="w-full sm:w-auto">
                  <Button variant="primary" className="w-full sm:w-auto bg-[#6B18A8] hover:bg-[#58138a] text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md cursor-pointer flex items-center justify-center whitespace-nowrap">
                    {isEn ? 'Calculate Estimated Cost' : 'Hitung Estimasi Biaya'}
                  </Button>
                </Link>
                <Link to="/tentang" className="text-xs font-bold text-[#6B18A8] hover:text-[#58138a] hover:underline flex items-center justify-center sm:justify-start gap-1 py-1 whitespace-nowrap">
                  <span>{isEn ? 'View Details' : 'Lihat Detail'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>
            </motion.div>

            {/* Card 2 - Lab Terpadu */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ duration: 0.25 }}
              className="rounded-3xl border border-[#F5D32F]/50 bg-white overflow-hidden shadow-lg shadow-purple-950/5 hover:shadow-xl hover:border-[#F5D32F] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-64 sm:h-72 overflow-hidden">
                  <img
                    src="/assets/images/layanan-lab-terpadu.jpg"
                    alt="Laboratorium Pengujian Halal Terpadu"
                    className="w-full h-full object-cover object-[50%_25%] hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#F5D32F] text-[#3B074A] shadow-md">
                      {isEn ? 'Integrated Laboratory' : 'Laboratorium Terpadu'}
                    </span>
                  </div>
                </div>
                <div className="p-7 pb-2">
                  <h3 className="text-xl sm:text-2xl font-black text-[#292333]">
                    {isEn ? 'Integrated Halal Testing Laboratory' : 'Laboratorium Pengujian Halal Terpadu'}
                  </h3>
                  <p className="text-[#756D7C] text-sm leading-relaxed mt-3">
                    {isEn
                      ? 'Accredited laboratory testing services for manufacturers: porcine DNA detection with high sensitivity, ethanol residual analysis, and gelatin & fatty acid profiling.'
                      : 'Layanan pengujian saintifik Laboratorium Terpadu terakreditasi resmi bagi pelaku usaha: deteksi kandungan babi sensitivitas tinggi, uji cemaran alkohol/etanol, serta analisa gelatin dan asam lemak.'}
                  </p>
                </div>
              </div>
              <div className="p-5 sm:p-7 pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-purple-50 mt-4">
                <a
                  href="https://halal.uinsgd.ac.id/laboratorium-pengujian-halal/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button variant="primary" className="w-full sm:w-auto bg-[#F5D32F] hover:bg-[#eab308] text-[#3B074A] font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap">
                    <span>{isEn ? 'Halal Lab Testing' : 'Pengujian Laboratorium Halal'}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </Button>
                </a>
                <a
                  href="https://halal.uinsgd.ac.id/laboratorium-pengujian-halal/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#6B18A8] hover:text-[#58138a] hover:underline flex items-center justify-center sm:justify-start gap-1 py-1 whitespace-nowrap"
                >
                  <span>{isEn ? 'Lab Profile & Facilities' : 'Fasilitas & Lab'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. FLAGSHIP SERVICES GRID (Classy Light Mesh Micro-Dots with Yellow Dot Decor) */}
      <section className="py-24 bg-gradient-to-b from-[#FAF7FD] via-purple-50/30 to-[#FAF7FD] border-y border-[#C9A5E8]/30 relative overflow-hidden" id="layanan-terpadu">
        <YellowDotGrid rows={4} cols={5} className="absolute top-10 right-8 opacity-25 pointer-events-none hidden lg:grid" />
        <YellowDotGrid rows={3} cols={4} className="absolute bottom-10 left-8 opacity-20 pointer-events-none hidden md:grid" />
        <div className="max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <SectionHeader
            badge={isEn ? "FLAGSHIP HALAL SERVICES" : "LAYANAN HALAL UNGGULAN"}
            badgeColor="yellow"
            title={isEn ? "Flagship Services of LPH UIN SGD" : "Layanan Unggulan LPH UIN SGD"}
            subtitle={isEn
              ? "Comprehensive ecosystem from regular industrial halal audit to precision molecular bio-testing."
              : "Ekosistem komprehensif mulai dari audit halal reguler industri hingga pengujian molekuler hayati tingkat lanjut."}
          />

          <BentoGrid className="max-w-[1440px] xl:max-w-[1536px]">
            {uinServices.map((srv, idx) => (
              <BentoGridItem
                key={idx}
                className={srv.colSpan}
                title={srv.title}
                description={srv.description}
                badge={srv.badge}
                accentColor={srv.accentColor}
                header={
                  <div className="text-neutral-400 hover:text-[#6B18A8] transition-colors p-1">
                    <ExternalLink className="w-4 h-4" />
                  </div>
                }
                icon={srv.icon}
                onClick={() => window.open(srv.url, '_blank')}
              />
            ))}
          </BentoGrid>
        </div>
      </section>

      {/* 5B. CERTIFICATION JOURNEY TIMELINE with Background Image Overlay */}
      <section className="py-24 relative overflow-hidden bg-gradient-to-b from-[#FAF7FD] via-white/80 to-[#FAF7FD]" id="alur-sertifikasi">
        {/* Background Image & Texture Overlay */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <img
            src="/assets/images/alur-sertifikasi-bg.jpg"
            alt="Alur Sertifikasi Halal Background"
            className="w-full h-full object-cover object-center opacity-25 filter contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7FD]/90 via-white/85 to-[#FAF7FD]/95" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(107,24,168,0.08),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(245,211,47,0.08),transparent_50%)]" />
        </div>

        <YellowDotGrid rows={4} cols={5} className="absolute top-10 right-10 opacity-20 pointer-events-none hidden lg:grid z-0" />
        <YellowDotGrid rows={3} cols={4} className="absolute bottom-10 left-10 opacity-20 pointer-events-none hidden md:grid z-0" />

        <div className="max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <SectionHeader
            badge={isEn ? "OFFICIAL PROCEDURAL FLOW" : "ALUR PROSEDUR RESMI"}
            badgeColor="amber"
            title={isEn ? "4 Easy Steps to Halal Certification at LPH UIN SGD" : "Alur 4 Langkah Mudah Sertifikasi Halal di LPH UIN SGD"}
            subtitle={isEn
              ? "Transparent, swift, and accountable guidance from SIHALAL registration, document audit, and laboratory testing to official BPJPH certificate issuance."
              : "Panduan transparan, cepat, dan akuntabel dari pengajuan SIHALAL, verifikasi berkas, audit lapangan & laboratorium, hingga terbit sertifikat halal resmi BPJPH."}
          />

          <TimelineSteps />
        </div>
      </section>

      {/* 5C. THREE INTERACTIVE DIGITAL SERVICES (Aceternity UI 3D Cards) */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-white via-[#FAF7FD]/70 to-[#FAF7FD] border-t border-[#C9A5E8]/30 relative overflow-hidden" id="layanan-digital">
        <YellowDotGrid rows={4} cols={5} className="absolute top-10 right-10 opacity-20 pointer-events-none hidden lg:grid" />
        <YellowDotGrid rows={3} cols={4} className="absolute bottom-10 left-10 opacity-20 pointer-events-none hidden md:grid" />

        <div className="max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <SectionHeader
            badge={isEn ? "CORE DIGITAL PORTAL" : "LAYANAN DIGITAL UTAMA"}
            badgeColor="yellow"
            title={isEn ? "3 Interactive Public Services of LPH UIN SGD" : "3 Layanan Digital Interaktif Utama LPH UIN SGD"}
            subtitle={isEn
              ? "Access transparent regular halal fee simulation, submit confidential whistleblowing reports, and evaluate satisfaction ratings directly through our digital ecosystem."
              : "Akses kalkulasi simulasi tarif halal transparan, sampaikan laporan pengaduan whistleblowing terpercaya, dan berikan evaluasi kepuasan layanan publik secara mudah dan terintegrasi."}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mt-14 items-stretch">
            {/* Card 1: Kalkulator Tarif Halal */}
            <CardContainer className="inter-var w-full h-full" containerClassName="py-0 h-full w-full">
              <CardBody className="bg-white relative group/card hover:shadow-2xl hover:shadow-purple-950/10 border border-[#C9A5E8]/40 hover:border-[#6B18A8]/60 w-full h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <CardItem
                      translateZ="40"
                      className="w-13 h-13 rounded-2xl bg-[#F5EDFB] text-[#6B18A8] border border-[#C9A5E8]/60 flex items-center justify-center shadow-xs"
                    >
                      <Calculator className="w-6 h-6 text-[#6B18A8]" />
                    </CardItem>
                    <CardItem
                      translateZ="30"
                      className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] shadow-2xs"
                    >
                      {isEn ? 'Official Fee Standard' : 'Standar Tarif Resmi'}
                    </CardItem>
                  </div>

                  <CardItem
                    as="h3"
                    translateZ="50"
                    className="text-lg sm:text-xl font-black text-[#292333] group-hover/card:text-[#6B18A8] transition-colors leading-snug"
                  >
                    {isEn ? 'Halal Tariff Calculator' : 'Kalkulator Tarif Halal'}
                  </CardItem>

                  <CardItem
                    as="p"
                    translateZ="35"
                    className="text-xs sm:text-sm text-[#756D7C] leading-relaxed mt-2.5 font-normal"
                  >
                    {isEn
                      ? 'Simulate transparent estimated audit fees according to official BPJPH decrees, product counts, and enterprise scale.'
                      : 'Simulasi transparan estimasi rincian biaya audit halal reguler sesuai regulasi resmi KMA BPJPH, skala usaha, dan jumlah produk.'}
                  </CardItem>

                  <CardItem translateZ="45" className="mt-6 space-y-2.5">
                    {[
                      isEn ? 'On-site Facility & RPH Audit Cost' : 'Audit Lapangan Fasilitas & RPH',
                      isEn ? 'Laboratory Testing Estimation' : 'Estimasi Pengujian Lab',
                      isEn ? 'Download Formal Breakdown PDF' : 'Unduh Rincian Estimasi Dokumen PDF',
                    ].map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs font-semibold text-neutral-700 bg-[#FAF7FD] px-3.5 py-2 rounded-xl border border-[#C9A5E8]/30">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </CardItem>
                </div>

                <CardItem translateZ="50" className="mt-8 pt-4 border-t border-[#C9A5E8]/25 w-full">
                  <Link to="/layanan/kalkulator" className="w-full block">
                    <Button
                      variant="primary"
                      fullWidth
                      className="w-full bg-[#6B18A8] hover:bg-[#58138a] text-white font-extrabold text-xs py-3 rounded-xl shadow-md shadow-purple-950/15 flex items-center justify-center gap-2 group/btn cursor-pointer transition-all duration-200"
                    >
                      <span>{isEn ? 'Calculate Estimated Fee' : 'Hitung Estimasi Biaya'}</span>
                      <ArrowRight className="w-4 h-4 text-[#F5D32F] group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardItem>
              </CardBody>
            </CardContainer>

            {/* Card 2: Pengaduan & Whistleblowing */}
            <CardContainer className="inter-var w-full h-full" containerClassName="py-0 h-full w-full">
              <CardBody className="bg-white relative group/card hover:shadow-2xl hover:shadow-purple-950/10 border border-[#C9A5E8]/40 hover:border-[#6B18A8]/60 w-full h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <CardItem
                      translateZ="40"
                      className="w-13 h-13 rounded-2xl bg-[#F5EDFB] text-[#6B18A8] border border-[#C9A5E8]/60 flex items-center justify-center shadow-xs"
                    >
                      <ShieldAlert className="w-6 h-6 text-[#6B18A8]" />
                    </CardItem>
                    <CardItem
                      translateZ="30"
                      className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] shadow-2xs"
                    >
                      {isEn ? '100% Confidential' : 'WBS Rahasia 100%'}
                    </CardItem>
                  </div>

                  <CardItem
                    as="h3"
                    translateZ="50"
                    className="text-lg sm:text-xl font-black text-[#292333] group-hover/card:text-[#6B18A8] transition-colors leading-snug"
                  >
                    {isEn ? 'Complaints & Whistleblowing' : 'Pengaduan & Whistleblowing'}
                  </CardItem>

                  <CardItem
                    as="p"
                    translateZ="35"
                    className="text-xs sm:text-sm text-[#756D7C] leading-relaxed mt-2.5 font-normal"
                  >
                    {isEn
                      ? 'Protected whistleblowing channel to report violations, audit ethics deviations, and protect sharia compliance integrity.'
                      : 'Kanal pengaduan resmi dan terlindungi untuk melaporkan indikasi pelanggaran, kode etik auditor, dan menjaga integritas kepatuhan syar’i.'}
                  </CardItem>

                  <CardItem translateZ="45" className="mt-6 space-y-2.5">
                    {[
                      isEn ? 'Whistleblower Identity Guaranteed' : 'Kerahasiaan Identitas Pelapor Terjamin',
                      isEn ? 'Independent Ethics Committee Audit' : 'Verifikasi Tim Etik & Pengawasan Independen',
                      isEn ? 'Structured & Timely Investigation' : 'Tindak Lanjut & Investigasi Terukur',
                    ].map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs font-semibold text-neutral-700 bg-[#FAF7FD] px-3.5 py-2 rounded-xl border border-[#C9A5E8]/30">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </CardItem>
                </div>

                <CardItem translateZ="50" className="mt-8 pt-4 border-t border-[#C9A5E8]/25 w-full">
                  <Link to="/layanan/pengaduan" className="w-full block">
                    <Button
                      variant="primary"
                      fullWidth
                      className="w-full bg-[#6B18A8] hover:bg-[#58138a] text-white font-extrabold text-xs py-3 rounded-xl shadow-md shadow-purple-950/15 flex items-center justify-center gap-2 group/btn cursor-pointer transition-all duration-200"
                    >
                      <span>{isEn ? 'Submit Formal Report' : 'Sampaikan Pengaduan'}</span>
                      <ArrowRight className="w-4 h-4 text-[#F5D32F] group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardItem>
              </CardBody>
            </CardContainer>

            {/* Card 3: Survei Kepuasan (IKM) */}
            <CardContainer className="inter-var w-full h-full" containerClassName="py-0 h-full w-full">
              <CardBody className="bg-white relative group/card hover:shadow-2xl hover:shadow-purple-950/10 border border-[#C9A5E8]/40 hover:border-[#6B18A8]/60 w-full h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <CardItem
                      translateZ="40"
                      className="w-13 h-13 rounded-2xl bg-[#F5EDFB] text-[#6B18A8] border border-[#C9A5E8]/60 flex items-center justify-center shadow-xs"
                    >
                      <Smile className="w-6 h-6 text-[#6B18A8]" />
                    </CardItem>
                    <CardItem
                      translateZ="30"
                      className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] shadow-2xs"
                    >
                      {isEn ? 'Satisfaction Index' : 'Indeks Kepuasan (IKM)'}
                    </CardItem>
                  </div>

                  <CardItem
                    as="h3"
                    translateZ="50"
                    className="text-lg sm:text-xl font-black text-[#292333] group-hover/card:text-[#6B18A8] transition-colors leading-snug"
                  >
                    {isEn ? 'Satisfaction Survey (IKM)' : 'Survei Kepuasan (IKM)'}
                  </CardItem>

                  <CardItem
                    as="p"
                    translateZ="35"
                    className="text-xs sm:text-sm text-[#756D7C] leading-relaxed mt-2.5 font-normal"
                  >
                    {isEn
                      ? 'Provide your valuable feedback and ratings to help LPH UIN SGD enhance service standards and inspection speed.'
                      : 'Berikan evaluasi dan masukan Anda untuk membantu LPH UIN SGD terus meningkatkan kualitas pelayanan, keramahan, dan kecepatan audit.'}
                  </CardItem>

                  <CardItem translateZ="45" className="mt-6 space-y-2.5">
                    {[
                      isEn ? 'Standardized Service Quality' : 'Penilaian Mutu & Pelayanan Terstandar',
                      isEn ? 'Speed & Transparency Feedback' : 'Evaluasi Kecepatan & Transparansi Biaya',
                      isEn ? 'Continuous Public Improvement' : 'Dorong Peningkatan Mutu Berkelanjutan',
                    ].map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs font-semibold text-neutral-700 bg-[#FAF7FD] px-3.5 py-2 rounded-xl border border-[#C9A5E8]/30">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </CardItem>
                </div>

                <CardItem translateZ="50" className="mt-8 pt-4 border-t border-[#C9A5E8]/25 w-full">
                  <Link to="/layanan/kepuasan" className="w-full block">
                    <Button
                      variant="primary"
                      fullWidth
                      className="w-full bg-[#6B18A8] hover:bg-[#58138a] text-white font-extrabold text-xs py-3 rounded-xl shadow-md shadow-purple-950/15 flex items-center justify-center gap-2 group/btn cursor-pointer transition-all duration-200"
                    >
                      <span>{isEn ? 'Take Satisfaction Survey' : 'Isi Survei Kepuasan'}</span>
                      <ArrowRight className="w-4 h-4 text-[#F5D32F] group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardItem>
              </CardBody>
            </CardContainer>
          </div>
        </div>
      </section>

      {/* 6. DUAL LEADERSHIP SHOWCASE (Both Leaders Displayed Directly with Alternating Layout) */}
      <section className="py-20 lg:py-28 bg-[#FAF7FD] border-y border-[#C9A5E8]/30 relative overflow-visible" id="pimpinan">
        <YellowDotGrid rows={4} cols={5} className="absolute top-10 left-10 opacity-20 pointer-events-none hidden lg:grid" />
        <YellowDotGrid rows={3} cols={4} className="absolute bottom-10 right-10 opacity-20 pointer-events-none hidden md:grid" />
        <div className="w-full max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <SectionHeader
            badge={isEn ? "EXECUTIVE BOARD & PATRON" : "DEWAN PIMPINAN & PEMBINA"}
            badgeColor="yellow"
            title={isEn ? "Leadership with Sharia Integrity & Halal Research Excellence" : "Kepemimpinan Berintegritas Syar’i & Keunggulan Riset Halal"}
            subtitle={isEn
              ? "Synergy between university strategic vision and bio-science research expertise to safeguard halal audit quality, accredited laboratory accountability, and public welfare."
              : "Sinergi visi strategis universitas dan keahlian riset sains hayati untuk mengawal mutu pemeriksaan halal, akuntabilitas laboratorium terakreditasi resmi, dan kemaslahatan industri bagi umat."}
          />

          <div className="mt-24 lg:mt-36 space-y-28 lg:space-y-48">
            {/* CARD 1: DEWAN PEMBINA (Prof. Dr. H. Rosihon Anwar) - Left: Content, Right: Portrait Pop-Out */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="group relative rounded-3xl border border-[#C9A5E8]/50 bg-white overflow-visible shadow-xl shadow-purple-950/5 hover:shadow-2xl hover:border-[#6B18A8]/60 transition-all duration-300 p-6 sm:p-10 lg:p-12 xl:p-14 w-full"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Left (7 cols): Content & Institutional Vision */}
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] uppercase tracking-wider mb-4 shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 text-[#eab308]" />
                      {isEn ? 'Rector of UIN SGD & LPH Patron' : 'Rektor UIN SGD & Dewan Pembina LPH'}
                    </div>

                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#292333] tracking-tight">
                      Prof. Dr. H. Rosihon Anwar, M.Ag.
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-[#756D7C] mt-1">
                      {isEn
                        ? 'Rector of UIN Sunan Gunung Djati Bandung • Advisory Board of LPH UIN SGD'
                        : 'Rektor UIN SGD Bandung • Dewan Pembina LPH UIN Sunan Gunung Djati'}
                    </p>

                    {/* Institutional Quote Box */}
                    <div className="mt-6 p-6 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30 shadow-xs relative">
                      <span className="text-4xl text-[#F5D32F] font-serif absolute top-3 left-4 select-none leading-none">“</span>
                      <p className="text-sm sm:text-base text-neutral-700 italic leading-relaxed pl-6 relative z-10 font-normal">
                        "{directors[0].quote}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right (5 cols): Cutout Portrait with Bold Pop-Out Head Breaking Card Top Border */}
                <div className="lg:col-span-5 flex flex-col items-center justify-end relative pt-6 lg:pt-0 lg:-mt-44 xl:-mt-52 lg:-mb-12 xl:-mb-14 z-20">
                  <div className="relative w-full max-w-[340px] sm:max-w-md lg:max-w-[420px] flex flex-col items-center">
                    {/* Ambient Glow Aura behind head */}
                    <div className="absolute inset-x-4 top-0 h-72 sm:h-84 bg-gradient-to-t from-purple-200/50 via-[#F5EDFB]/40 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

                    {/* Decorative yellow dot grid next to the popped-out head */}
                    <div className="absolute -top-6 -right-2 opacity-50 pointer-events-none hidden lg:block">
                      <YellowDotGrid rows={3} cols={3} dotColor="#F5D32F" />
                    </div>

                    <img
                      src={directors[0].image}
                      alt={directors[0].name}
                      className="relative z-10 w-auto max-h-[420px] sm:max-h-[480px] lg:max-h-[520px] xl:max-h-[560px] object-contain drop-shadow-[0_25px_35px_rgba(75,13,120,0.25)] transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Floating Name Card anchored at bottom of portrait */}
                    <div className="relative z-20 -mt-6 sm:-mt-8 bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl border border-[#C9A5E8]/40 shadow-xl shadow-purple-950/10 text-center max-w-xs w-full">
                      <h4 className="text-sm font-black text-[#292333]">
                        {directors[0].name}
                      </h4>
                      <p className="text-[11px] font-bold text-[#6B18A8] mt-0.5">
                        {isEn ? 'Rector of UIN SGD & LPH Patron' : 'Rektor UIN SGD & Dewan Pembina LPH'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* CARD 2: PIMPINAN TEKNIS LPH (Dr. Tri Cahyanto) - Left: Portrait Pop-Out, Right: Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="group relative rounded-3xl border border-[#F5D32F]/60 bg-white overflow-visible shadow-xl shadow-purple-950/5 hover:shadow-2xl hover:border-[#F5D32F] transition-all duration-300 p-6 sm:p-10 lg:p-12 xl:p-14 w-full"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Left on Desktop (5 cols): Cutout Portrait with Bold Pop-Out Head Breaking Card Top Border */}
                <div className="lg:col-span-5 flex flex-col items-center justify-end relative pt-6 lg:pt-0 order-2 lg:order-1 lg:-mt-36 xl:-mt-44 lg:-mb-12 xl:-mb-14 z-20">
                  <div className="relative w-full max-w-[340px] sm:max-w-md lg:max-w-[420px] flex flex-col items-center">
                    {/* Ambient Glow Aura behind head */}
                    <div className="absolute inset-x-4 top-0 h-72 sm:h-84 bg-gradient-to-t from-yellow-200/40 via-[#FFF7D1]/30 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

                    {/* Decorative yellow dot grid next to the popped-out head */}
                    <div className="absolute -top-6 -left-2 opacity-50 pointer-events-none hidden lg:block">
                      <YellowDotGrid rows={3} cols={3} dotColor="#F5D32F" />
                    </div>

                    <img
                      src={directors[1].image}
                      alt={directors[1].name}
                      className="relative z-10 w-auto max-h-[420px] sm:max-h-[480px] lg:max-h-[520px] xl:max-h-[560px] object-contain drop-shadow-[0_25px_35px_rgba(113,63,18,0.22)] transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Floating Name Card anchored at bottom of portrait */}
                    <div className="relative z-20 -mt-6 sm:-mt-8 bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl border border-[#F5D32F]/50 shadow-xl shadow-yellow-950/10 text-center max-w-xs w-full">
                      <h4 className="text-sm font-black text-[#292333]">
                        {directors[1].name}
                      </h4>
                      <p className="text-[11px] font-bold text-[#6B18A8] mt-0.5">
                        {isEn ? 'Technical Lead of LPH UIN Sunan Gunung Djati' : 'Pimpinan Teknis LPH UIN Sunan Gunung Djati'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right on Desktop (7 cols): Content & Executive Statement */}
                <div className="lg:col-span-7 flex flex-col justify-between order-1 lg:order-2">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-bold bg-[#F5EDFB] text-[#6B18A8] border border-[#C9A5E8] uppercase tracking-wider mb-4 shadow-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#6B18A8]" />
                      {isEn ? 'Operational & Technical Lead of LPH UIN SGD' : 'Pimpinan Teknis & Operasional LPH UIN SGD'}
                    </div>

                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#292333] tracking-tight">
                      Dr. Tri Cahyanto, M.Si.
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-[#756D7C] mt-1">
                      {isEn
                        ? 'Life Science Expert & Licensed Lead Auditor BPJPH Kemenag RI'
                        : 'Pakar Sains Hayati & Lead Auditor Halal Berlisensi BPJPH Kemenag RI'}
                    </p>

                    {/* Executive Quote Box */}
                    <div className="mt-6 p-6 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30 shadow-xs relative">
                      <span className="text-4xl text-[#F5D32F] font-serif absolute top-3 left-4 select-none leading-none">“</span>
                      <p className="text-sm sm:text-base text-neutral-700 italic leading-relaxed pl-6 relative z-10 font-normal">
                        "{directors[1].quote}"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. NEWS & UPDATE SECTION (Dynamic CMS + Graceful Empty State) */}
      <section className="py-24 bg-gradient-to-b from-white via-[#FAF7FD]/70 to-[#FAF7FD]" id="berita">
        <div className="max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-[#6b1282] border border-purple-200 uppercase tracking-wider mb-2">
                {isEn ? 'ARTICLES & REGULATION' : 'ARTIKEL & REGULASI'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1b183a] tracking-tight">
                {isEn ? 'LPH UIN Sunan Gunung Djati Updates' : 'Seputar LPH UIN Sunan Gunung Djati'}
              </h2>
            </div>
            {publishedNews.length > 0 && (
              <Link to="/berita" className="text-sm font-bold text-[#6b1282] hover:underline flex items-center gap-1">
                {isEn ? 'View All News' : 'Lihat Selengkapnya'} <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {publishedNews.length === 0 ? (
            /* Empty State when no articles have been published yet */
            <div className="space-y-6">
              <Card className="rounded-3xl border border-[#C9A5E8]/45 bg-gradient-to-br from-white via-[#FAF7FD] to-[#FFFDF4] p-7 sm:p-10 shadow-sm">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex items-start gap-4 sm:gap-5 max-w-2xl">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FFF7D1] border border-[#F5D32F] text-[#713f12] flex items-center justify-center shrink-0 shadow-xs">
                      <Newspaper className="w-6 h-6 text-[#6B18A8]" />
                    </div>
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F]">
                        <Sparkles className="w-3 h-3 text-[#eab308]" />
                        {isEn ? 'Publication Portal Ready' : 'Portal Publikasi Segera Hadir'}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-[#1b183a] leading-snug">
                        {isEn
                          ? 'No Articles & Regulations Published Yet'
                          : 'Belum Ada Artikel & Regulasi yang Diterbitkan'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#756D7C] leading-relaxed">
                        {isEn
                          ? 'Articles, activity highlights, halal laboratory research, and regulatory updates from LPH UIN Sunan Gunung Djati Bandung will automatically appear here once published by our editorial team.'
                          : 'Artikel edukasi, berita kegiatan, riset laboratorium halal, dan pembaruan regulasi terbaru dari LPH UIN Sunan Gunung Djati Bandung akan tampil otomatis di sini setelah diterbitkan melalui panel admin.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <Link to="/layanan/qna">
                      <Button
                        variant="primary"
                        className="bg-[#6B18A8] hover:bg-[#58138a] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-sm cursor-pointer"
                      >
                        <HelpCircle className="w-4 h-4 mr-1.5 text-[#F5D32F]" />
                        {isEn ? 'Read Halal FAQ' : 'Lihat Tanya Jawab (FAQ)'}
                      </Button>
                    </Link>
                    <a
                      href="https://wa.me/6282126493700?text=Halo%20Admin%20LPH%20UIN%20SGD%20Bandung%2C%20saya%20ingin%20bertanya%20seputar%20informasi%20dan%20layanan%20sertifikasi%20halal."
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        variant="outline"
                        className="border-[#C9A5E8] bg-white text-[#6B18A8] hover:bg-[#FAF7FD] font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                      >
                        <Phone className="w-4 h-4 mr-1.5" />
                        {isEn ? 'Ask via WhatsApp' : 'Tanya via WhatsApp'}
                      </Button>
                    </a>
                  </div>
                </div>
              </Card>

              {/* 3 Evergreen Quick-Access Resources so visitors always have useful guidance */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="rounded-3xl border border-[#C9A5E8]/35 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF7D1] border border-[#F5D32F]/70 text-[#713f12] flex items-center justify-center">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-base text-[#292333]">
                      {isEn ? 'Halal Certification Fee Simulation' : 'Simulasi Estimasi Tarif Halal'}
                    </h4>
                    <p className="text-xs text-[#756D7C] leading-relaxed">
                      {isEn
                        ? 'Estimate regular certification fees by location, business scale, and product variant count.'
                        : 'Hitung perkiraan biaya sertifikasi halal jalur reguler sesuai wilayah lokasi dan skala usaha Anda.'}
                    </p>
                  </div>
                  <Link to="/layanan/kalkulator" className="text-xs font-bold text-[#6B18A8] hover:underline inline-flex items-center gap-1">
                    {isEn ? 'Open Calculator' : 'Buka Kalkulator Tarif'} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Card>

                <Card className="rounded-3xl border border-[#C9A5E8]/35 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#F5EDFB] border border-[#C9A5E8]/60 text-[#6B18A8] flex items-center justify-center">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-base text-[#292333]">
                      {isEn ? 'Indonesian Journal of Halal Research (IJHR)' : 'Jurnal Riset Halal (IJHR)'}
                    </h4>
                    <p className="text-xs text-[#756D7C] leading-relaxed">
                      {isEn
                        ? 'Explore peer-reviewed halal science publications and laboratory research from UIN SGD Bandung.'
                        : 'Akses publikasi ilmiah berkala dan hasil riset kehalalan produk dari peneliti UIN Sunan Gunung Djati Bandung.'}
                    </p>
                  </div>
                  <a
                    href="https://journal.uinsgd.ac.id/index.php/ijhr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#6B18A8] hover:underline inline-flex items-center gap-1"
                  >
                    {isEn ? 'Visit IJHR Portal' : 'Kunjungi Portal IJHR'} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </Card>

                <Card className="rounded-3xl border border-[#C9A5E8]/35 bg-white p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#F5EDFB] border border-[#C9A5E8]/60 text-[#6B18A8] flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h4 className="font-extrabold text-base text-[#292333]">
                      {isEn ? 'Official BPJPH SIHALAL Portal' : 'Portal Pendaftaran SIHALAL BPJPH'}
                    </h4>
                    <p className="text-xs text-[#756D7C] leading-relaxed">
                      {isEn
                        ? 'Submit your online halal certification application and select LPH UIN Sunan Gunung Djati Bandung.'
                        : 'Ajukan sertifikasi halal secara resmi melalui ptsp.halal.go.id dengan memilih LPH UIN Sunan Gunung Djati Bandung.'}
                    </p>
                  </div>
                  <a
                    href="https://ptsp.halal.go.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#6B18A8] hover:underline inline-flex items-center gap-1"
                  >
                    {isEn ? 'Open SIHALAL' : 'Buka Portal SIHALAL'} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </Card>
              </div>
            </div>
          ) : (
            <>
              {/* Category Tabs using HeroUI Tabs */}
              <div className="mb-8 overflow-x-auto max-w-full pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                <Tabs
                  selectedKey={activeTab}
                  onSelectionChange={(key) => setActiveTab(key as string)}
                  className="w-full min-w-max sm:min-w-0"
                >
                  <Tabs.ListContainer>
                    <Tabs.List aria-label={isEn ? "Article Categories" : "Kategori Artikel"} className="flex-nowrap whitespace-nowrap gap-1">
                      <Tabs.Tab
                        id="artikel"
                        className="data-[selected=true]:bg-[#6b1282] data-[selected=true]:text-white text-neutral-700 hover:text-[#6b1282] px-4 py-2 rounded-full font-semibold transition-all cursor-pointer"
                      >
                        {isEn ? 'Latest Articles & Regulations' : 'Artikel & Regulasi Terbaru'}
                      </Tabs.Tab>
                      <Tabs.Tab
                        id="uin_berita"
                        className="data-[selected=true]:bg-[#6b1282] data-[selected=true]:text-white text-neutral-700 hover:text-[#6b1282] px-4 py-2 rounded-full font-semibold transition-all cursor-pointer"
                      >
                        {isEn ? 'LPH News & Activities' : 'Berita & Kegiatan LPH'}
                      </Tabs.Tab>
                      <Tabs.Tab
                        id="jurnal"
                        className="data-[selected=true]:bg-[#6b1282] data-[selected=true]:text-white text-neutral-700 hover:text-[#6b1282] px-4 py-2 rounded-full font-semibold transition-all cursor-pointer"
                      >
                        {isEn ? 'Journal & Research (IJHR)' : 'Jurnal & Riset (IJHR)'}
                      </Tabs.Tab>
                      <Tabs.Tab
                        id="pelatihan"
                        className="data-[selected=true]:bg-[#6b1282] data-[selected=true]:text-white text-neutral-700 hover:text-[#6b1282] px-4 py-2 rounded-full font-semibold transition-all cursor-pointer"
                      >
                        {isEn ? 'Training & Competence' : 'Pelatihan & Kompetensi'}
                      </Tabs.Tab>
                      <Tabs.Tab
                        id="fatwa"
                        className="data-[selected=true]:bg-[#6b1282] data-[selected=true]:text-white text-neutral-700 hover:text-[#6b1282] px-4 py-2 rounded-full font-semibold transition-all cursor-pointer"
                      >
                        {isEn ? 'Fatwa & BPJPH Regulations' : 'Fatwa & Regulasi BPJPH'}
                      </Tabs.Tab>
                    </Tabs.List>
                  </Tabs.ListContainer>
                </Tabs>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                  {tabFilteredNews.length === 0 ? (
                    <Card className="rounded-3xl border border-[#C9A5E8]/40 bg-white p-8 sm:p-10 text-center space-y-4 shadow-xs">
                      <div className="w-12 h-12 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/50 text-[#6B18A8] flex items-center justify-center mx-auto">
                        <Newspaper className="w-6 h-6" />
                      </div>
                      <div className="space-y-1.5 max-w-md mx-auto">
                        <h3 className="text-base sm:text-lg font-extrabold text-[#292333]">
                          {isEn ? 'No Articles in This Category Yet' : 'Belum Ada Publikasi pada Kategori Ini'}
                        </h3>
                        <p className="text-xs text-[#756D7C] leading-relaxed">
                          {isEn
                            ? 'Editorial content for this topic is being prepared. You can browse all latest published updates instead.'
                            : 'Konten untuk kategori ini sedang disiapkan. Silakan lihat publikasi terbaru lainnya atau kunjungi halaman berita lengkap.'}
                        </p>
                      </div>
                      <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                        <Button
                          variant="primary"
                          onPress={() => setActiveTab('artikel')}
                          className="bg-[#6B18A8] hover:bg-[#58138a] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                        >
                          {isEn ? 'Show Latest Articles' : 'Tampilkan Artikel Terbaru'}
                        </Button>
                        <Link to="/berita">
                          <Button
                            variant="outline"
                            className="border-[#C9A5E8] text-[#6B18A8] text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                          >
                            {isEn ? 'Open News Archive' : 'Buka Semua Berita'}
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {tabFilteredNews.map((article) => {
                        const titleText = isEn && article.titleEn ? article.titleEn : article.title;
                        const descText = isEn && article.excerptEn ? article.excerptEn : article.excerpt;
                        return (
                          <motion.div
                            key={article.id}
                            whileHover={{ y: -6 }}
                            transition={{ duration: 0.25 }}
                            className="rounded-3xl border border-neutral-200/80 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                          >
                            <div>
                              <img
                                src={article.image || '/assets/images/img_011.jpg'}
                                alt={titleText}
                                className="w-full h-48 object-cover"
                              />
                              <div className="p-6 pb-2">
                                <span className="text-[11px] font-black text-[#6b1282] uppercase tracking-wider">
                                  {article.category}
                                </span>
                                <h3 className="font-extrabold text-lg text-neutral-900 mt-2 mb-2 line-clamp-2">
                                  {titleText}
                                </h3>
                                <p className="text-xs text-neutral-500 line-clamp-3 leading-relaxed">
                                  {descText}
                                </p>
                              </div>
                            </div>
                            <div className="p-6 pt-3">
                              <Link
                                to={`/berita/${article.slug || article.id}`}
                                className="text-xs font-bold text-[#6b1282] hover:underline flex items-center gap-1"
                              >
                                {isEn ? 'Read Now' : 'Baca Sekarang'} <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </div>
      </section>

      {/* 8. MITRA & AKREDITASI LOGO LOOP (Styled like WebsitePsikologiUIN1 #kerjasama) */}
      <section id="kerjasama" className="bg-slate-50 px-4 py-20 sm:py-24 sm:px-6 lg:px-8 border-t border-purple-100/70 overflow-hidden">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#6B18A8]">
              {isEn ? 'Institutional Synergy' : 'Sinergi Kelembagaan'}
            </p>
            <h2 className="mt-3 text-2xl sm:text-4xl lg:text-5xl font-black text-[#1a0726] leading-tight">
              {isEn
                ? 'Affiliate Networks, Advisory Council & Official Accreditation Bodies'
                : 'Jaringan Afiliasi, Pembina & Lembaga Akreditasi Resmi'}
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-sm sm:text-base text-slate-600 leading-relaxed">
              {isEn
                ? 'Collaborating closely with national ministries, accreditation authorities, religious councils, and integrated halal research ecosystems.'
                : 'Berkolaborasi bersama kementerian, badan penyelenggara, dewan fatwa, dan lembaga akreditasi resmi untuk menjaga standar halal terpercaya.'}
            </p>
          </div>
          <div className="mt-12 sm:mt-14 space-y-5 overflow-hidden py-4 sm:space-y-7 sm:py-6">
            <LogoLoop
              logos={PARTNER_LOGO_ROWS[0]}
              speed={38}
              direction="left"
              logoHeight={68}
              gap={54}
              hoverSpeed={0}
              scaleOnHover
              fadeOut
              fadeOutColor="#f8fafc"
              ariaLabel={isEn ? 'Official halal partners row 1' : 'Mitra & lembaga akreditasi baris pertama'}
            />
            <div className="mx-auto h-px w-[88%] bg-gradient-to-r from-transparent via-violet-200 to-transparent" />
            <LogoLoop
              logos={PARTNER_LOGO_ROWS[1]}
              speed={38}
              direction="right"
              logoHeight={68}
              gap={54}
              hoverSpeed={0}
              scaleOnHover
              fadeOut
              fadeOutColor="#f8fafc"
              ariaLabel={isEn ? 'Official halal partners row 2' : 'Mitra & lembaga akreditasi baris kedua'}
            />
          </div>
        </div>
      </section>

      {/* 9. MAP LOCATION SECTION (Clean White & Lavender with Yellow Accents) */}
      <section className="py-24 bg-gradient-to-b from-white via-[#fdfbfe] to-[#f7f2fb] relative overflow-hidden" id="lokasi">
        <YellowDotGrid rows={3} cols={6} className="absolute top-8 right-10 opacity-25 pointer-events-none hidden lg:grid" />
        <div className="max-w-[1440px] xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <SectionHeader
            badge={isEn ? "OFFICE & LABORATORY LOCATION" : "LOKASI KANTOR & LABORATORIUM"}
            badgeColor="yellow"
            title={isEn ? "Central Office & Integrated Halal Testing Laboratory" : "Kantor Layanan & Laboratorium Pengujian Halal Terpadu"}
            subtitle={isEn
              ? "Visit our central service office and accredited testing laboratory located in the Integrated Campus Complex of UIN Sunan Gunung Djati Bandung."
              : "Kunjungi kantor pelayanan utama dan laboratorium pengujian terakreditasi resmi LPH UIN Sunan Gunung Djati Bandung."}
          />

          <div className="relative rounded-3xl p-[2px] bg-gradient-to-r from-[#4B0D78] via-[#6B18A8] via-[#F5D32F] to-[#4B0D78] shadow-2xl shadow-purple-950/10">
            <div className="bg-white rounded-[22px] p-3">
              <iframe
                title="Peta Kantor & Laboratorium LPH UIN SGD"
                width="100%"
                height="460"
                className="w-full h-[340px] sm:h-[460px] rounded-2xl border-0 shadow-inner"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${officeLocation.query}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
              />
            </div>
          </div>

          {/* Active Office Location Info Card */}
          <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-white border border-[#C9A5E8]/40 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#F5EDFB] text-[#6B18A8] border border-[#C9A5E8]/30 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-bold text-sm sm:text-base text-neutral-900 truncate">
                    {officeLocation.title}
                  </h4>
                </div>
                <p className="text-xs text-neutral-600 mt-1 max-w-3xl leading-relaxed">
                  {officeLocation.address}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full md:w-auto shrink-0">
              <a
                href={officeLocation.gmapsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial"
              >
                <Button
                  variant="primary"
                  className="w-full sm:w-auto bg-[#6B18A8] hover:bg-[#58138a] text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {isEn ? 'Directions on Google Maps' : 'Petunjuk Arah Google Maps'}
                </Button>
              </a>
              <Link to="/kontak" className="flex-1 sm:flex-initial">
                <Button
                  variant="primary"
                  className="w-full sm:w-auto bg-[#F5D32F] hover:bg-[#eab308] text-[#3B074A] font-extrabold px-4 py-2 rounded-xl text-xs cursor-pointer shadow-xs flex items-center justify-center"
                >
                  {isEn ? 'Contact Info' : 'Info Kontak'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. PRE-FOOTER CALL TO ACTION BANNER (White + Soft Purple Canvas with Yellow Sparkles) */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-[#F7F2FB] to-[#FAF7FD] relative overflow-hidden">
        <YellowDotGrid rows={4} cols={6} className="absolute top-6 left-8 opacity-25 pointer-events-none hidden md:grid" />
        <YellowDotGrid rows={3} cols={5} className="absolute bottom-6 right-8 opacity-20 pointer-events-none hidden sm:grid" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] uppercase tracking-wider mb-4 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#eab308]" />
            {isEn ? 'OFFICIAL HALAL ASSISTANCE' : 'PENDAMPINGAN SERTIFIKASI HALAL'}
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#292333] tracking-tight leading-tight">
            {isEn ? (
              <>
                Ready to Get Official{' '}
                <YellowHighlight className="text-[#6B18A8]">
                  Halal Assistance?
                </YellowHighlight>
              </>
            ) : (
              <>
                Siap Mendapatkan Pendampingan{' '}
                <YellowHighlight className="text-[#6B18A8]">
                  Sertifikasi Halal?
                </YellowHighlight>
              </>
            )}
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[#756D7C] max-w-2xl mx-auto leading-relaxed">
            {isEn
              ? 'Get swift regular halal inspection, accredited laboratory testing, and professional advisory by certified lead auditors of LPH UIN SGD Bandung.'
              : 'Dapatkan pendampingan audit halal reguler, pengujian laboratorium terakreditasi resmi, dan sertifikasi bersama tim auditor berlisensi LPH UIN Sunan Gunung Djati Bandung.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link to="/layanan/kalkulator">
              <Button
                variant="primary"
                className="bg-[#6B18A8] hover:bg-[#58138a] text-white font-extrabold px-8 py-3.5 rounded-xl text-sm sm:text-base shadow-lg shadow-purple-950/20 inline-flex items-center gap-2 cursor-pointer hover:scale-[1.02] transition-transform"
              >
                <Calculator className="w-5 h-5 text-purple-200" />
                {isEn ? 'Simulate Halal Fee Now' : 'Hitung Simulasi Tarif Halal'}
              </Button>
            </Link>
            <a
              href="https://wa.me/6282126493700"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="primary"
                className="bg-[#F5D32F] hover:bg-[#eab308] text-[#3B074A] font-extrabold px-8 py-3.5 rounded-xl text-sm sm:text-base shadow-md shadow-yellow-500/20 inline-flex items-center gap-2 cursor-pointer hover:scale-[1.02] transition-transform"
              >
                <Phone className="w-5 h-5 text-[#3B074A]" />
                {isEn ? 'WhatsApp Official Desk' : 'Konsultasi WhatsApp Resmi'}
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
