import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Card, Input, Skeleton, Pagination } from '@heroui/react';
import { Newspaper, Calendar, ArrowRight, Sparkles, Calculator, HelpCircle, RotateCcw } from 'lucide-react';
import { api, formatDate } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import type { NewsItem } from '@/types';
import { SparklesCore } from '@/components/ui/sparkles';
import {
  getPublishedNews,
  getStoredNewsList,
  NEWS_UPDATED_EVENT,
} from '@/services/newsService';

const ITEMS_PER_PAGE = 6;

export const NewsListPage: React.FC = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [searchParams, setSearchParams] = useSearchParams();
  const [news, setNews] = useState<NewsItem[]>(() => getStoredNewsList([]));
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const category = searchParams.get('category') || 'ALL';
  const query = searchParams.get('q') || '';

  const publishedNews = useMemo(() => getPublishedNews(news), [news]);

  // Dynamic Categories from LocalStorage and active items
  const categoriesList = useMemo(() => {
    let cats: string[] = ['ALL', 'KEGIATAN', 'ACARA', 'AGENDA', 'EDUKASI', 'PUBLIKASI'];
    try {
      const raw = localStorage.getItem('lph_news_categories');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          cats = ['ALL', ...parsed];
        }
      }
    } catch {}
    publishedNews.forEach((item) => {
      if (item.category && !cats.includes(item.category)) {
        cats.push(item.category);
      }
    });
    return Array.from(new Set(cats));
  }, [publishedNews]);

  useEffect(() => {
    const syncLocalNews = () => setNews(getStoredNewsList([]));
    window.addEventListener(NEWS_UPDATED_EVENT, syncLocalNews);
    window.addEventListener('storage', syncLocalNews);

    const fetchNews = async () => {
      setLoading(true);
      try {
        const res = await api.get('/news', {
          params: {
            category: category !== 'ALL' ? category : undefined,
            q: query || undefined,
          },
        });
        if (res.data?.success && Array.isArray(res.data.data)) {
          setNews(res.data.data);
        }
      } catch {
        // Fallback to local
      } finally {
        setLoading(false);
      }
    };
    fetchNews();

    return () => {
      window.removeEventListener(NEWS_UPDATED_EVENT, syncLocalNews);
      window.removeEventListener('storage', syncLocalNews);
    };
  }, [category, query]);

  // Reset page when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [category, query]);

  const handleCategoryChange = (cat: string) => {
    const nextParams = new URLSearchParams(searchParams);
    if (cat === 'ALL') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', cat);
    }
    setSearchParams(nextParams);
  };

  const getCategoryLabel = (cat: string) => {
    if (!isEn) {
      if (cat === 'ALL') return 'Semua Kategori';
      return cat;
    }
    switch (cat) {
      case 'ALL':
        return 'All Categories';
      case 'KEGIATAN':
        return 'ACTIVITIES';
      case 'ACARA':
        return 'EVENTS';
      case 'AGENDA':
        return 'AGENDA';
      case 'EDUKASI':
        return 'EDUCATION';
      case 'PUBLIKASI':
        return 'PUBLICATIONS';
      case 'KERJASAMA':
        return 'PARTNERSHIP';
      default:
        return cat;
    }
  };

  // Filtered and paginated news
  const filteredNews = publishedNews.filter((item) => {
    const matchesCategory = category === 'ALL' || item.category === category;
    const q = query.toLowerCase();
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(q) ||
      (item.titleEn && item.titleEn.toLowerCase().includes(q)) ||
      (item.excerpt && item.excerpt.toLowerCase().includes(q)) ||
      (item.excerptEn && item.excerptEn.toLowerCase().includes(q)) ||
      (item.author && item.author.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filteredNews.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredNews.length);
  const paginatedNews = filteredNews.slice(startIndex, endIndex);

  // Pagination helper with ellipsis support
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (safeCurrentPage > 3) {
        pages.push('ellipsis');
      }
      const start = Math.max(2, safeCurrentPage - 1);
      const end = Math.min(totalPages - 1, safeCurrentPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (safeCurrentPage < totalPages - 2) {
        pages.push('ellipsis');
      }
      pages.push(totalPages);
    }
    return pages;
  };

  const scrollToGridTop = () => {
    const el = document.getElementById('news-grid-container');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-neutral-50 pb-20">
      {/* Banner in Royal Purple Gradient with Yellow Accents & Sparkles */}
      <section className="relative py-20 lg:py-24 bg-[#1a0726] text-white overflow-hidden text-center">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#4B0D78] via-[#6B18A8] via-[#F5D32F] to-[#6B18A8]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a0726] via-[#4a0d5c] to-[#1a0726] opacity-95" />
        <SparklesCore
          id="news-sparkles"
          minSize={0.7}
          maxSize={2.2}
          particleDensity={35}
          particleColor={['#ffffff', '#f5d0fe', '#F5D32F', '#d8b4fe']}
        />

        <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7D1] text-[#713f12] text-xs font-extrabold uppercase tracking-wider mb-4 border border-[#F5D32F] shadow-xs">
            <Newspaper className="w-3.5 h-3.5 text-[#eab308]" />
            {isEn ? 'News, Research & Events' : 'Warta, Riset & Kegiatan'}
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white drop-shadow-2xl leading-tight">
            {isEn ? (
              <>LPH UIN SGD <span className="text-[#F5D32F]">News & Media</span></>
            ) : (
              <>Warta & Berita <span className="text-[#F5D32F]">LPH UIN SGD</span></>
            )}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-neutral-200 max-w-2xl mx-auto leading-relaxed font-normal">
            {isEn
              ? 'Latest information regarding training schedules, laboratory research breakthroughs, and national halal product regulations.'
              : 'Informasi terkini mengenai agenda pelatihan, capaian riset laboratorium, dan regulasi jaminan produk halal nasional.'}
          </p>
        </div>
      </section>

      {/* Main Container */}
      <div id="news-grid-container" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-8 space-y-8 scroll-mt-24">
        {/* Filter Card */}
        <Card className="bg-white rounded-2xl border border-neutral-200/80 shadow-md p-4 sm:p-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {categoriesList.map((cat: string) => (
              <Button
                key={cat}
                size="sm"
                variant={category === cat ? 'primary' : 'outline'}
                className={
                  category === cat
                    ? 'bg-[#6B18A8] text-white font-bold text-xs py-1.5 px-3 rounded-lg shadow-xs cursor-pointer'
                    : 'border-neutral-200 text-neutral-700 text-xs py-1.5 px-3 rounded-lg hover:bg-neutral-50 cursor-pointer'
                }
                onPress={() => handleCategoryChange(cat)}
              >
                {getCategoryLabel(cat)}
              </Button>
            ))}
          </div>

          <div className="w-full sm:w-72 relative">
            <Input
              placeholder={isEn ? "Search news title..." : "Cari judul berita..."}
              value={query}
              onChange={(e) => {
                const nextParams = new URLSearchParams(searchParams);
                if (e.target.value) {
                  nextParams.set('q', e.target.value);
                } else {
                  nextParams.delete('q');
                }
                setSearchParams(nextParams);
              }}
              className="w-full"
            />
          </div>
        </Card>

        {/* News Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        ) : filteredNews.length === 0 ? (
          publishedNews.length === 0 ? (
            <Card className="rounded-3xl border border-[#C9A5E8]/40 bg-gradient-to-br from-white via-[#FAF7FD] to-[#FFFDF5] p-8 sm:p-12 text-center space-y-5 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF7D1] border border-[#F5D32F] text-[#6B18A8] flex items-center justify-center mx-auto shadow-xs">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-xl sm:text-2xl font-black text-[#1a0726]">
                  {isEn ? 'No Articles & News Published Yet' : 'Belum Ada Berita & Artikel yang Diterbitkan'}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {isEn
                    ? 'Latest news, activity reports, and halal regulatory articles from LPH UIN Sunan Gunung Djati Bandung will appear here once published.'
                    : 'Berita kegiatan, artikel edukasi, dan pembaruan regulasi dari LPH UIN Sunan Gunung Djati Bandung akan tampil otomatis di halaman ini setelah diterbitkan oleh admin.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link to="/layanan/kalkulator">
                  <Button variant="primary" className="bg-[#6B18A8] hover:bg-[#58138a] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer">
                    <Calculator className="w-4 h-4 mr-1.5 text-[#F5D32F]" />
                    {isEn ? 'Halal Fee Calculator' : 'Kalkulator Tarif Halal'}
                  </Button>
                </Link>
                <Link to="/layanan/qna">
                  <Button variant="outline" className="border-[#C9A5E8] text-[#6B18A8] text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer">
                    <HelpCircle className="w-4 h-4 mr-1.5" />
                    {isEn ? 'Halal FAQ' : 'Tanya Jawab (FAQ)'}
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-neutral-200/80 p-8 space-y-4 shadow-xs">
              <Newspaper className="w-12 h-12 text-neutral-300 mx-auto" />
              <h3 className="text-base font-bold text-neutral-800">
                {isEn ? 'No matching articles found' : 'Tidak ada berita yang cocok'}
              </h3>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                {isEn
                  ? 'Try searching with different keywords or reset the category filter.'
                  : 'Coba gunakan kata kunci pencarian lain atau tampilkan semua kategori berita.'}
              </p>
              <Button
                variant="outline"
                onPress={() => setSearchParams({})}
                className="border-[#C9A5E8] text-[#6B18A8] text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                {isEn ? 'Reset Filter' : 'Tampilkan Semua Berita'}
              </Button>
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {paginatedNews.map((item) => {
                const itemTitle = isEn && item.titleEn ? item.titleEn : item.title;
                const itemExcerpt = isEn && item.excerptEn ? item.excerptEn : item.excerpt;

                return (
                  <Card
                    key={item.id}
                    className="rounded-2xl border border-neutral-200 bg-white overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-52 overflow-hidden bg-neutral-100">
                        <img
                          src={item.image || '/assets/images/img_011.jpg'}
                          alt={itemTitle}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-[#6B18A8] text-white shadow-md">
                            {item.category}
                          </span>
                          {isEn && item.titleEn && (
                            <span className="px-2 py-1 rounded-md text-[9px] font-bold bg-emerald-600 text-white shadow-md">
                              EN
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="flex items-center gap-2 text-xs text-neutral-400 mb-2">
                          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{formatDate(item.createdAt)}</span>
                          <span>•</span>
                          <span>{item.author}</span>
                        </div>

                        <h3 className="font-bold text-lg text-neutral-900 leading-snug line-clamp-2 hover:text-[#6B18A8] transition-colors">
                          <Link to={`/berita/${item.slug || item.id}`}>{itemTitle}</Link>
                        </h3>

                        <p className="text-xs text-neutral-500 mt-2 line-clamp-3 leading-relaxed">
                          {itemExcerpt}
                        </p>
                      </div>
                    </div>

                    <div className="p-6 pt-0 border-t border-neutral-100 mt-2">
                      <Link
                        to={`/berita/${item.slug || item.id}`}
                        className="text-xs font-bold text-[#6B18A8] hover:underline flex items-center gap-1 pt-3"
                      >
                        {isEn ? 'Read More' : 'Baca Selengkapnya'} <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Official HeroUI Pagination */}
            <div className="pt-4">
              <Pagination className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-xs">
                <Pagination.Summary className="text-xs sm:text-sm text-neutral-600 font-semibold">
                  {isEn
                    ? `Showing ${startIndex + 1}-${endIndex} of ${filteredNews.length} articles`
                    : `Menampilkan ${startIndex + 1}-${endIndex} dari ${filteredNews.length} berita`}
                </Pagination.Summary>

                {totalPages > 1 && (
                  <Pagination.Content className="flex items-center gap-1.5 flex-wrap justify-center">
                    <Pagination.Item>
                      <Pagination.Previous
                        isDisabled={safeCurrentPage === 1}
                        onPress={() => {
                          setCurrentPage((p) => Math.max(1, p - 1));
                          scrollToGridTop();
                        }}
                        className="cursor-pointer px-3 py-1.5 text-xs font-bold rounded-xl border border-neutral-200 bg-white hover:bg-[#FAF7FD] hover:text-[#6B18A8] hover:border-[#C9A5E8] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shadow-2xs"
                      >
                        <Pagination.PreviousIcon />
                        <span>{isEn ? 'Previous' : 'Sebelumnya'}</span>
                      </Pagination.Previous>
                    </Pagination.Item>

                    {getPageNumbers().map((p, i) =>
                      p === 'ellipsis' ? (
                        <Pagination.Item key={`ellipsis-${i}`}>
                          <Pagination.Ellipsis className="px-2 text-neutral-400 font-bold" />
                        </Pagination.Item>
                      ) : (
                        <Pagination.Item key={p}>
                          <Pagination.Link
                            isActive={p === safeCurrentPage}
                            onPress={() => {
                              setCurrentPage(p);
                              scrollToGridTop();
                            }}
                            className={`cursor-pointer w-9 h-9 flex items-center justify-center text-xs font-bold rounded-xl transition-all ${
                              p === safeCurrentPage
                                ? 'bg-[#6B18A8] text-white shadow-md shadow-purple-950/25 font-black border border-[#6B18A8]'
                                : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-[#FAF7FD] hover:text-[#6B18A8] hover:border-[#C9A5E8]'
                            }`}
                          >
                            {p}
                          </Pagination.Link>
                        </Pagination.Item>
                      )
                    )}

                    <Pagination.Item>
                      <Pagination.Next
                        isDisabled={safeCurrentPage === totalPages}
                        onPress={() => {
                          setCurrentPage((p) => Math.min(totalPages, p + 1));
                          scrollToGridTop();
                        }}
                        className="cursor-pointer px-3 py-1.5 text-xs font-bold rounded-xl border border-neutral-200 bg-white hover:bg-[#FAF7FD] hover:text-[#6B18A8] hover:border-[#C9A5E8] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shadow-2xs"
                      >
                        <span>{isEn ? 'Next' : 'Selanjutnya'}</span>
                        <Pagination.NextIcon />
                      </Pagination.Next>
                    </Pagination.Item>
                  </Pagination.Content>
                )}
              </Pagination>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NewsListPage;
