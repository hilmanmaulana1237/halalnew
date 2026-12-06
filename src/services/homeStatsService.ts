export type HomeAchievementIcon = 'award' | 'fileCheck' | 'users' | 'flask';

export interface HomeAchievementItem {
  id: string;
  labelId: string;
  labelEn: string;
  value: string;
  valueEn?: string;
  numberTarget?: number;
  suffix: string;
  changeId: string;
  changeEn: string;
  descId: string;
  descEn: string;
  icon: HomeAchievementIcon;
}

export interface MonthlyStatPoint {
  id: string;
  month: string;
  certificates: number;
  audits: number;
  labTests: number;
}

export interface HomeAchievementsConfig {
  items: HomeAchievementItem[];
  monthlyStats: MonthlyStatPoint[];
  lastUpdated: string;
}

export const DEFAULT_HOME_ACHIEVEMENTS: HomeAchievementsConfig = {
  items: [
    {
      id: 'ach_experience',
      labelId: 'PENGALAMAN & DEDIKASI',
      labelEn: 'EXPERIENCE & DEDICATION',
      value: '8+',
      valueEn: '8+',
      numberTarget: 8,
      suffix: '+',
      changeId: 'Sejak 2016',
      changeEn: 'Since 2016',
      descId: 'Dedikasi riset sains halal & sertifikasi resmi berkelanjutan bagi kemaslahatan umat.',
      descEn: 'Dedicated halal science research & official certification for community welfare.',
      icon: 'award',
    },
    {
      id: 'ach_certificates',
      labelId: 'SERTIFIKAT HALAL TERBIT',
      labelEn: 'HALAL CERTIFICATES ISSUED',
      value: '1.000+',
      valueEn: '1.000+',
      numberTarget: 1000,
      suffix: '+',
      changeId: '+28% YoY',
      changeEn: '+28% YoY',
      descId: 'Diterbitkan resmi bagi pelaku usaha mikro, kecil, hingga korporasi multinasional.',
      descEn: 'Officially issued for micro, small enterprises up to multinational corporations.',
      icon: 'fileCheck',
    },
    {
      id: 'ach_auditors',
      labelId: 'TIM AUDITOR HALAL',
      labelEn: 'HALAL AUDITOR TEAM',
      value: '13',
      valueEn: '13',
      numberTarget: 13,
      suffix: '',
      changeId: 'Tersertifikasi BPJPH',
      changeEn: 'BPJPH Certified',
      descId: '13 Auditor Halal berlisensi resmi untuk ruang lingkup Makanan & Minuman (Nasional & Internasional).',
      descEn: '13 officially licensed Halal Auditors covering Food & Beverage scope (National & International).',
      icon: 'users',
    },
    {
      id: 'ach_lab',
      labelId: 'FASILITAS LABORATORIUM',
      labelEn: 'LABORATORY FACILITY',
      value: 'Lab Resmi',
      valueEn: 'Official Lab',
      numberTarget: 0,
      suffix: '',
      changeId: 'Terstandar Nasional',
      changeEn: 'Official Standard',
      descId: 'Pengujian laboratorium terpercaya untuk deteksi kandungan babi, kadar alkohol, & kehalalan gelatin.',
      descEn: 'Trusted laboratory testing for pork derivative detection, alcohol content, & gelatin.',
      icon: 'flask',
    },
  ],
  monthlyStats: [
    { id: 'm1', month: 'Jul', certificates: 142, audits: 158, labTests: 86 },
    { id: 'm2', month: 'Agu', certificates: 165, audits: 180, labTests: 94 },
    { id: 'm3', month: 'Sep', certificates: 184, audits: 196, labTests: 112 },
    { id: 'm4', month: 'Okt', certificates: 210, audits: 225, labTests: 128 },
    { id: 'm5', month: 'Nov', certificates: 248, audits: 262, labTests: 145 },
    { id: 'm6', month: 'Des', certificates: 285, audits: 304, labTests: 168 },
  ],
  lastUpdated: new Date().toISOString(),
};

const STORAGE_KEY = 'lph_home_achievements';
export const HOME_ACHIEVEMENTS_UPDATED_EVENT = 'lph-home-achievements-updated';

/**
 * Derive animation target & suffix automatically from plain display string (e.g. "1.000+" -> 1000, "+").
 */
export const parseAchievementDisplayValue = (rawValue: string): { numberTarget: number; suffix: string } => {
  const trimmed = rawValue.trim();
  const match = trimmed.match(/^([\d.]+)(.*)$/);
  if (!match) {
    return { numberTarget: 0, suffix: '' };
  }
  const numeric = Number(match[1].replace(/\./g, ''));
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return { numberTarget: 0, suffix: '' };
  }
  return { numberTarget: numeric, suffix: match[2] || '' };
};

export const getHomeAchievements = (): HomeAchievementsConfig => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_HOME_ACHIEVEMENTS;
    const parsed = JSON.parse(raw);
    const items: HomeAchievementItem[] =
      Array.isArray(parsed.items) && parsed.items.length > 0
        ? parsed.items.map((it: HomeAchievementItem) => {
            if (it.id === 'ach_lab' && (it.value.includes('KAN') || it.changeId.includes('KAN'))) {
              return DEFAULT_HOME_ACHIEVEMENTS.items[3];
            }
            if (it.id === 'ach_auditors' && it.value === '100+') {
              return DEFAULT_HOME_ACHIEVEMENTS.items[2];
            }
            return {
              ...it,
              valueEn: it.valueEn || (it.value === 'Lab Resmi' ? 'Official Lab' : it.value),
            };
          })
        : DEFAULT_HOME_ACHIEVEMENTS.items;

    return {
      items,
      monthlyStats:
        Array.isArray(parsed.monthlyStats) && parsed.monthlyStats.length > 0
          ? parsed.monthlyStats
          : DEFAULT_HOME_ACHIEVEMENTS.monthlyStats,
      lastUpdated: parsed.lastUpdated || DEFAULT_HOME_ACHIEVEMENTS.lastUpdated,
    };
  } catch {
    return DEFAULT_HOME_ACHIEVEMENTS;
  }
};

export const saveHomeAchievements = (config: HomeAchievementsConfig): void => {
  try {
    const payload: HomeAchievementsConfig = {
      ...config,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(HOME_ACHIEVEMENTS_UPDATED_EVENT, { detail: payload }));
  } catch (err) {
    console.error('Failed to save home achievements:', err);
  }
};

export const resetHomeAchievements = (): HomeAchievementsConfig => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(
      new CustomEvent(HOME_ACHIEVEMENTS_UPDATED_EVENT, { detail: DEFAULT_HOME_ACHIEVEMENTS })
    );
  } catch (err) {
    console.error('Failed to reset home achievements:', err);
  }
  return DEFAULT_HOME_ACHIEVEMENTS;
};
