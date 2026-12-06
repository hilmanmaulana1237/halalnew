import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'id' | 'en';

interface Translations {
  [key: string]: {
    id: string;
    en: string;
  };
}

export const translations: Translations = {
  // Navigation
  nav_home: { id: 'Beranda', en: 'Home' },
  nav_profile: { id: 'Profil', en: 'Profile' },
  nav_services: { id: 'Layanan', en: 'Services' },
  nav_news: { id: 'Berita & Artikel', en: 'News & Articles' },
  nav_research: { id: 'Riset & Lab', en: 'Research & Lab' },
  nav_contact: { id: 'Kontak', en: 'Contact' },
  nav_calc_fee: { id: 'Hitung Tarif Halal', en: 'Calculate Halal Fee' },
  nav_accreditation_badge: { id: 'Terakreditasi Utama BPJPH', en: 'Official BPJPH Accredited' },

  // Mega Menu Profile
  menu_about_title: { id: 'Tentang Kami', en: 'About Us' },
  menu_about_desc: { id: 'Profil kelembagaan, sejarah, dan dedikasi LPH UIN SGD.', en: 'Institutional profile, history, and LPH UIN SGD dedication.' },
  menu_vision_title: { id: 'Visi & Tata Nilai', en: 'Vision & Core Values' },
  menu_vision_desc: { id: 'Integritas syar’i, keunggulan saintifik, dan pelayanan ramah pelaku usaha.', en: 'Sharia integrity, scientific excellence, and business-friendly service.' },
  menu_structure_title: { id: 'Struktur Organisasi', en: 'Organizational Structure' },
  menu_structure_desc: { id: 'Dewan pimpinan, auditor ahli, penyelia halal, dan tenaga laboratorium.', en: 'Executive board, certified auditors, halal supervisors, and laboratory team.' },
  menu_legality_title: { id: 'Legalitas & Akreditasi', en: 'Legality & Accreditation' },
  menu_legality_desc: {
    id: 'Terakreditasi resmi BPJPH Kemenag RI untuk pemeriksaan produk makanan & minuman.',
    en: 'Officially accredited by BPJPH Ministry of Religious Affairs for food and beverage inspection.',
  },

  // Mega Menu Services
  menu_audit_title: { id: 'Pemeriksaan Halal LPH', en: 'LPH Halal Inspection' },
  menu_audit_desc: { id: 'Audit kehalalan produk pangan, minuman, kosmetik, kimiawi, dan barang gunaan.', en: 'Halal audit for food, beverages, cosmetics, chemicals, and consumer goods.' },
  menu_facility_title: { id: 'Pemeriksaan Fasilitas & RPH', en: 'Facility & Slaughterhouse Audit' },
  menu_facility_desc: { id: 'Pemeriksaan lapangan fasilitas manufaktur, bahan baku, dan rumah potong hewan.', en: 'On-site facility, raw materials, and slaughterhouse halal inspection.' },
  menu_lab_title: { id: 'Pengujian Laboratorium', en: 'Laboratory Testing' },
  menu_lab_desc: { id: 'Uji deteksi kandungan babi, kadar alkohol/etanol, dan kehalalan gelatin.', en: 'Testing for pork derivatives, alcohol content, and gelatin verification.' },
  menu_training_title: { id: 'Pelatihan Auditor & Penyelia', en: 'Auditor & Supervisor Training' },
  menu_training_desc: { id: 'Bimbingan teknis kompetensi bersertifikat BNSP dan SKKNI Halal resmi.', en: 'Competency training certified by BNSP and official Halal SKKNI standards.' },

  // Hero Section
  hero_badge_lph: { id: 'Lembaga Pemeriksa Halal', en: 'Halal Inspection Agency' },
  hero_badge_univ: { id: 'UIN Sunan Gunung Djati Bandung', en: 'UIN Sunan Gunung Djati Bandung' },
  hero_subtitle: {
    id: 'Lembaga Pemeriksa Halal (LPH) UIN Sunan Gunung Djati Bandung berupaya mempertahankan posisinya sebagai lembaga pemeriksa halal terkemuka serta menjadi mitra utama industri halal nasional dan internasional.',
    en: 'Halal Inspection Agency (LPH) UIN Sunan Gunung Djati Bandung strives to maintain its position as a leading halal inspection institution and trusted partner for national and global halal industries.'
  },
  hero_cta_calc: { id: 'Hitung Tarif Halal', en: 'Calculate Halal Fee' },
  hero_cta_profile: { id: 'Pelajari Profil LPH', en: 'Explore LPH Profile' },

  // Hero Search Box
  search_title: { id: 'Cari Produk Halal', en: 'Search Halal Products' },
  search_subtitle: { id: 'Terhubung langsung dengan Pangkalan Data Resmi BPJPH & MUI', en: 'Directly synchronized with official BPJPH & MUI certification databases' },
  search_popular: { id: 'Pencarian Populer:', en: 'Popular Searches:' },
  search_label_product: { id: 'Nama Produk', en: 'Product Name' },
  search_placeholder_product: { id: 'Contoh: Kopi, Roti, Kosmetik...', en: 'e.g. Coffee, Bread, Cosmetics...' },
  search_label_producer: { id: 'Nama Produsen / Perusahaan', en: 'Manufacturer / Company Name' },
  search_placeholder_producer: { id: 'Contoh: PT Sumber Pangan...', en: 'e.g. PT Sumber Pangan...' },
  search_label_cert: { id: 'No. Sertifikat / Ketetapan', en: 'Certificate / Ruling No.' },
  search_placeholder_cert: { id: 'ID32... / No. Sertifikat', en: 'ID32... / Certificate No.' },
  search_button: { id: 'Cari Produk Halal', en: 'Search Halal Product' },

  // Metrics
  metric_exp_label: { id: 'PENGALAMAN & DEDIKASI', en: 'EXPERIENCE & DEDICATION' },
  metric_exp_change: { id: 'Sejak 2016', en: 'Since 2016' },
  metric_exp_desc: { id: 'Dedikasi riset sains halal & sertifikasi resmi berkelanjutan bagi kemaslahatan umat.', en: 'Dedicated halal science research & official certification for community welfare.' },

  metric_certs_label: { id: 'SERTIFIKAT HALAL TERBIT', en: 'HALAL CERTIFICATES ISSUED' },
  metric_certs_desc: { id: 'Diterbitkan resmi bagi pelaku usaha mikro, kecil, hingga korporasi multinasional.', en: 'Officially issued for micro, small enterprises up to multinational corporations.' },

  metric_auditors_label: { id: 'TIM AUDITOR HALAL', en: 'HALAL AUDITOR TEAM' },
  metric_auditors_change: { id: 'Tersertifikasi BPJPH', en: 'BPJPH Certified' },
  metric_auditors_desc: { id: '13 Auditor Halal berlisensi resmi sesuai SK Akreditasi LPH Utama BPJPH lingkup Makanan & Minuman.', en: '13 officially licensed Halal Auditors per BPJPH Main LPH Decree for Food & Beverage scope.' },

  metric_lab_label: { id: 'FASILITAS LABORATORIUM', en: 'LABORATORY FACILITY' },
  metric_lab_change: { id: 'Terstandar Nasional', en: 'Official Standard' },
  metric_lab_desc: { id: 'Pengujian laboratorium terpercaya untuk deteksi kandungan babi, kadar alkohol, & kehalalan gelatin.', en: 'Trusted laboratory testing for pork derivative detection, alcohol content, & gelatin.' },

  // Chatbot
  chatbot_title: { id: 'Asisten AI LPH UIN SGD', en: 'LPH UIN SGD AI Assistant' },
  chatbot_subtitle: { id: 'Aktif 24/7 • Terhubung SIHALAL', en: 'Online 24/7 • SIHALAL Integrated' },
  chatbot_welcome: {
    id: 'Halo! Selamat datang di layanan cerdas Lembaga Pemeriksa Halal (LPH) UIN Sunan Gunung Djati Bandung. Ada yang bisa kami bantu seputar sertifikasi halal, syarat dokumen, uji lab, atau tarif?',
    en: 'Hello! Welcome to the Halal Inspection Agency (LPH) UIN Sunan Gunung Djati Bandung smart assistant. How can we assist you with halal certification, document requirements, lab testing, or fees?'
  },
  chatbot_input_placeholder: { id: 'Tanyakan sesuatu tentang sertifikasi halal...', en: 'Ask anything about halal certification...' },
  chatbot_disclaimer: { id: 'Didukung oleh Lembaga Pemeriksa Halal (LPH) UIN Sunan Gunung Djati Bandung', en: 'Powered by Lembaga Pemeriksa Halal (LPH) UIN Sunan Gunung Djati Bandung' },
  chatbot_fallback_message: {
    id: 'Pertanyaan Anda memerlukan verifikasi teknis lebih lanjut oleh Auditor / Petugas LPH UIN Sunan Gunung Djati Bandung. Silakan lanjutkan komunikasi langsung dengan tim kami via WhatsApp resmi:',
    en: 'Your inquiry requires further technical verification by our LPH UIN Sunan Gunung Djati Bandung Auditors / Officers. Please proceed with our team via our official WhatsApp:'
  },
  chatbot_wa_button: { id: 'Chat Tim via WhatsApp', en: 'Chat Support via WhatsApp' },
  chatbot_chip_fee: { id: '💰 Biaya Sertifikasi Halal', en: '💰 Halal Certification Fee' },
  chatbot_chip_regular: { id: '📋 Syarat Audit Reguler', en: '📋 Regular Audit Requirements' },
  chatbot_chip_lab: { id: '🔬 Uji Lab Bebas Babi & Alkohol', en: '🔬 Pork & Alcohol Lab Test' },
  chatbot_chip_sihalal: { id: '📜 Alur Pendaftaran SIHALAL', en: '📜 SIHALAL Registration Flow' },

  // Calculator Page
  calc_badge: { id: 'Transparansi Biaya Sertifikasi Halal', en: 'Halal Certification Fee Transparency' },
  calc_title: { id: 'Kalkulator Tarif Halal LPH UIN SGD', en: 'Halal Fee Calculator LPH UIN SGD' },
  calc_subtitle: {
    id: 'Simulasi transparan biaya pemeriksaan halal reguler sesuai standar tarif resmi BPJPH Kementerian Agama RI dan keunggulan efisiensi LPH UIN Sunan Gunung Djati.',
    en: 'Transparent simulation of regular halal inspection fees according to official BPJPH Ministry of Religious Affairs standards and LPH UIN Sunan Gunung Djati efficiency.'
  },
  calc_param_tag: { id: 'Parameter Usaha', en: 'Business Parameters' },
  calc_param_title: { id: 'Pengaturan Skema & Skala', en: 'Scheme & Scale Settings' },
  calc_param_desc: { id: 'Sesuaikan skala usaha dan perkiraan jumlah produk/bahan baku.', en: 'Configure business scale and estimated product/ingredient count.' },
  calc_scheme_label: { id: 'Skema Layanan', en: 'Service Scheme' },
  calc_scheme_new: { id: 'Sertifikasi Baru (Reguler)', en: 'New Certification (Regular)' },
  calc_scheme_renewal: { id: 'Perpanjangan Sertifikat', en: 'Certificate Renewal' },
  calc_scale_label: { id: 'Skala Usaha', en: 'Business Scale' },
  calc_scale_micro: { id: 'Usaha Mikro (UMK)', en: 'Micro Enterprise (MSE)' },
  calc_scale_small: { id: 'Usaha Kecil', en: 'Small Enterprise' },
  calc_scale_medium: { id: 'Usaha Menengah', en: 'Medium Enterprise' },
  calc_scale_large: { id: 'Industri Besar', en: 'Large Industry' },
  calc_products_count: { id: 'Jumlah Produk (Item)', en: 'Product Count (Items)' },
  calc_ingredients_count: { id: 'Jumlah Bahan (Item)', en: 'Ingredient Count (Items)' },
  calc_iso_note: {
    id: 'LPH UIN SGD Bandung memberikan efisiensi biaya audit lapangan dan pengujian laboratorium berstandar akreditasi ISO 17025.',
    en: 'LPH UIN SGD Bandung delivers high efficiency for on-site audits and ISO 17025 accredited laboratory testing.'
  },
  calc_summary_tag: { id: 'Hasil Simulasi Biaya', en: 'Calculation Summary' },
  calc_summary_title: { id: 'Estimasi Biaya Pemeriksaan Halal', en: 'Estimated Halal Inspection Fee' },
  calc_download_pdf: { id: 'Unduh PDF', en: 'Download PDF' },
  calc_bpjph_max: { id: 'Standar Maksimum BPJPH', en: 'BPJPH Maximum Standard' },
  calc_official_tariff: { id: 'Sesuai Keputusan Tarif Resmi', en: 'According to Official Tariff Regulation' },
  calc_uin_estimate: { id: 'Estimasi LPH UIN SGD', en: 'LPH UIN SGD Estimate' },
  calc_save: { id: 'Hemat', en: 'Save' },
  calc_saving_efficiency: { id: 'Efisiensi hemat', en: 'Estimated savings' },
  calc_breakdown_title: { id: 'Rincian Komponen Biaya', en: 'Cost Breakdown by Component' },
  calc_col_component: { id: 'Komponen Layanan', en: 'Service Component' },
  calc_col_bpjph: { id: 'Maks. BPJPH', en: 'Max. BPJPH' },
  calc_col_lph: { id: 'LPH UIN SGD', en: 'LPH UIN SGD' },
  calc_cta_button: { id: 'Konsultasikan & Ajukan Pemeriksaan Sekarang', en: 'Consult & Apply for Inspection Now' },

  // Footer
  footer_desc: {
    id: 'Lembaga Pemeriksa Halal (LPH) UIN Sunan Gunung Djati Bandung melalui visi "Halalsphere University" mengintegrasikan riset multidisiplin, pemeriksaan halal reguler, laboratorium terpadu, dan pelatihan kompetensi SDM halal.',
    en: 'Halal Inspection Agency (LPH) UIN Sunan Gunung Djati Bandung through the "Halalsphere University" vision integrates multidisciplinary research, regular halal audits, integrated laboratories, and professional halal training.'
  },
  footer_cta_calc: { id: 'Hitung Estimasi Tarif LPH', en: 'Calculate LPH Fee' },
  footer_col_explore: { id: 'Jelajahi', en: 'Explore' },
  footer_col_units: { id: 'Unit Layanan', en: 'Service Units' },
  footer_col_contact: { id: 'Kontak Resmi', en: 'Official Contacts' },
  footer_faq: { id: 'Pusat Bantuan (FAQ)', en: 'Help Center (FAQ)' },
  footer_office_phone: { id: 'Telepon Kantor', en: 'Office Phone' },
  footer_office_hours: { id: 'Jam Operasional Layanan', en: 'Service Operating Hours' },
  footer_accreditation: { id: 'Akreditasi Utama BPJPH Kemenag RI', en: 'BPJPH Official Main LPH Accredited' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'id',
  setLanguage: () => { },
  t: (key: string) => key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('halal_lang');
    return saved === 'en' ? 'en' : 'id';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('halal_lang', lang);
  };

  const t = (key: string): string => {
    if (translations[key]) {
      return translations[key][language] || translations[key].id;
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

