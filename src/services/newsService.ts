import type { NewsItem } from '@/types';

export const NEWS_STORAGE_KEY = 'lph_news_list';
export const NEWS_UPDATED_EVENT = 'lph-news-updated';

export const getStoredNewsList = (fallback: NewsItem[] = []): NewsItem[] => {
  try {
    const raw = localStorage.getItem(NEWS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to parse stored news list:', err);
  }
  return fallback;
};

export const saveNewsList = (items: NewsItem[]): void => {
  try {
    localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(NEWS_UPDATED_EVENT, { detail: items }));
  } catch (err) {
    console.error('Failed to save news list:', err);
  }
};

export const getPublishedNews = (items: NewsItem[]): NewsItem[] => {
  return items.filter((item) => !item.status || item.status === 'PUBLISHED');
};
