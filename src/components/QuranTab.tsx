import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  BookOpenCheck,
} from 'lucide-react';
import {
  SURAHS,
  JUZ_STARTS,
  TANZIL_BISMILLAH,
  getJuzForAyah,
  normalizeArabic,
  stripLeadingBismillah,
} from '../data/quranMeta';
import quranOfflineRaw from '../data/quranOffline.json';

const OFFLINE_SURAHS = quranOfflineRaw as Record<string, string[]>;

interface SearchResult {
  s: number;
  a: number;
  raw: string;
}

interface QuranTabProps {
  currentSurah: number;
  highlightAyah: number | null;
  bookmarkSurah: number;
  bookmarkAyah: number;
  fontSize: number;
  customSurahs: Record<number, string[]>;
  onSelectSurah: (surahNum: number, highlightAyahNum?: number | null) => void;
  onSaveBookmark: (surahNum: number, ayahNum: number) => void;
  onToast: (msg: string) => void;
}

export function QuranTab({
  currentSurah,
  highlightAyah,
  bookmarkSurah,
  bookmarkAyah,
  fontSize,
  customSurahs,
  onSelectSurah,
  onSaveBookmark,
  onToast,
}: QuranTabProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeHighlight, setActiveHighlight] = useState<number | null>(highlightAyah);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    setActiveHighlight(highlightAyah);
    if (!highlightAyah) return;
    const raf = requestAnimationFrame(() => {
      const el = document.getElementById(`ayah-${currentSurah}-${highlightAyah}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    const clearTimer = setTimeout(() => setActiveHighlight(null), 4000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(clearTimer);
    };
  }, [currentSurah, highlightAyah]);

  const surahMeta = SURAHS[currentSurah - 1] ?? SURAHS[0];
  const ayahs: string[] = useMemo(() => {
    return customSurahs[currentSurah] ?? OFFLINE_SURAHS[String(currentSurah)] ?? [];
  }, [currentSurah, customSurahs]);

  const currentJuz = getJuzForAyah(currentSurah, activeHighlight ?? 1);
  const bookmarkMeta = SURAHS[bookmarkSurah - 1] ?? SURAHS[0];

  const searchIndex = useMemo(() => {
    const idx: { s: number; a: number; raw: string; norm: string }[] = [];
    for (let s = 1; s <= 114; s++) {
      const list = customSurahs[s] ?? OFFLINE_SURAHS[String(s)];
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        idx.push({
          s,
          a: i + 1,
          raw: list[i],
          norm: normalizeArabic(list[i]),
        });
      }
    }
    return idx;
  }, [customSurahs]);

  const searchResults = useMemo<{ total: number; shown: SearchResult[] }>(() => {
    const normQ = normalizeArabic(debouncedQuery);
    if (normQ.length < 2) return { total: 0, shown: [] };
    const matches: SearchResult[] = [];
    for (let i = 0; i < searchIndex.length; i++) {
      if (searchIndex[i].norm.includes(normQ)) {
        matches.push({ s: searchIndex[i].s, a: searchIndex[i].a, raw: searchIndex[i].raw });
      }
    }
    return { total: matches.length, shown: matches.slice(0, 30) };
  }, [debouncedQuery, searchIndex]);

  const handleJuzChange = (jNum: number) => {
    const entry = JUZ_STARTS.find((j) => j[0] === jNum);
    if (entry) {
      onSelectSurah(entry[1], entry[2]);
      onToast(`الجزء ${entry[0]} — سورة ${SURAHS[entry[1] - 1][1]}، آية ${entry[2]}`);
    }
  };

  const handleSaveCurrent = () => {
    const ayahToSave = bookmarkSurah === currentSurah ? bookmarkAyah : 1;
    onSaveBookmark(currentSurah, ayahToSave);
  };

  return (
    <section className="space-y-4">
      {/* Control Bar */}
      <div className="surface-card rounded-3xl p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
          {/* Surah Selector */}
          <div className="sm:col-span-5 flex items-center gap-2">
            <select
              aria-label="اختر السورة"
              value={currentSurah}
              onChange={(e) => onSelectSurah(Number(e.target.value), null)}
              className="flex-1 min-h-[44px] px-3.5 rounded-2xl surface-soft text-sm font-bold text-main-theme focus:outline-none focus:ring-2 focus:ring-[var(--primary)] cursor-pointer"
            >
              {SURAHS.map(([num, name, type, count]) => (
                <option key={num} value={num}>
                  {num}. سورة {name} ({type} • {count})
                </option>
              ))}
            </select>
          </div>

          {/* Juz Selector */}
          <div className="sm:col-span-3">
            <select
              aria-label="اختر الجزء"
              value={currentJuz}
              onChange={(e) => handleJuzChange(Number(e.target.value))}
              className="w-full min-h-[44px] px-3.5 rounded-2xl surface-soft text-xs font-bold text-main-theme focus:outline-none focus:ring-2 focus:ring-[var(--primary)] cursor-pointer"
            >
              {JUZ_STARTS.map(([jNum, sNum]) => (
                <option key={jNum} value={jNum}>
                  الجزء {jNum} — {SURAHS[sNum - 1][1]}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Actions */}
          <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className={`min-h-[44px] px-3.5 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                searchOpen ? 'btn-primary-theme' : 'surface-soft text-main-theme hover:opacity-85'
              }`}
              aria-expanded={searchOpen}
              aria-label="البحث في القرآن الكريم"
            >
              <Search className="w-4 h-4" />
              <span>بحث</span>
            </button>

            <button
              type="button"
              onClick={handleSaveCurrent}
              className="min-h-[44px] px-3.5 rounded-2xl surface-soft text-primary-theme text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-85 transition cursor-pointer"
              aria-label="حفظ علامة القراءة"
            >
              <Bookmark className="w-4 h-4" />
              <span>حفظ العلامة</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentSurah <= 1}
                onClick={() => onSelectSurah(currentSurah - 1, null)}
                className="min-h-[44px] min-w-[44px] rounded-2xl surface-soft inline-flex items-center justify-center disabled:opacity-35 hover:opacity-85 transition cursor-pointer disabled:cursor-not-allowed"
                aria-label="السورة السابقة"
                title="السورة السابقة"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={currentSurah >= 114}
                onClick={() => onSelectSurah(currentSurah + 1, null)}
                className="min-h-[44px] min-w-[44px] rounded-2xl surface-soft inline-flex items-center justify-center disabled:opacity-35 hover:opacity-85 transition cursor-pointer disabled:cursor-not-allowed"
                aria-label="السورة التالية"
                title="السورة التالية"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Resume Bookmark Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-theme text-xs">
          <div className="flex items-center gap-2 text-muted-theme">
            <BookOpenCheck className="w-4 h-4 text-accent-theme shrink-0" />
            <span>
              آخر علامة قراءة:{' '}
              <strong className="text-main-theme">
                سورة {bookmarkMeta[1]} — آية {bookmarkAyah}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectSurah(bookmarkSurah, bookmarkAyah)}
            className="text-primary-theme font-bold hover:underline min-h-[36px] px-2 cursor-pointer"
          >
            استكمال القراءة
          </button>
        </div>

        {/* Collapsible Instant Offline Search */}
        {searchOpen && (
          <div className="pt-3 border-t border-theme space-y-3">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-muted-theme absolute right-3.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في المصحف بالكامل بدون تشكيل (مثل: الحمد، الكرسي، الصبر)..."
                className="w-full min-h-[44px] pr-10 pl-10 rounded-2xl surface-soft text-sm text-main-theme placeholder:text-muted-theme focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="absolute left-1.5 min-h-[36px] min-w-[36px] rounded-xl inline-flex items-center justify-center text-muted-theme hover:text-main-theme cursor-pointer"
                  aria-label="مسح البحث"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <p className="text-xs text-muted-theme">
              {normalizeArabic(debouncedQuery).length < 2
                ? 'اكتب كلمة من حرفين أو أكثر للبحث الفوري في المصحف بالكامل بدون إنترنت.'
                : searchResults.total === 0
                  ? 'لم يتم العثور على آيات مطابقة — جرّب كلمة أخرى بدون تشكيل.'
                  : searchResults.total > 30
                    ? `تم العثور على ${searchResults.total} آية (عرض أول 30 نتيجة):`
                    : `تم العثور على ${searchResults.total} آية:`}
            </p>

            {searchResults.shown.length > 0 && (
              <div className="max-h-72 overflow-y-auto space-y-2 pl-1">
                {searchResults.shown.map((item) => (
                  <button
                    key={`${item.s}-${item.a}`}
                    type="button"
                    onClick={() => {
                      onSelectSurah(item.s, item.a);
                      setSearchOpen(false);
                    }}
                    className="w-full text-right surface-soft rounded-2xl p-3.5 space-y-1.5 hover:opacity-90 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-primary-theme">
                      <span>
                        سورة {SURAHS[item.s - 1][1]} • آية {item.a}
                      </span>
                      <span className="text-muted-theme font-normal">
                        الجزء {getJuzForAyah(item.s, item.a)}
                      </span>
                    </div>
                    <p className="font-quran text-lg leading-loose text-main-theme">{item.raw}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mushaf Reading Canvas */}
      <article className="surface-card rounded-3xl px-5 py-7 sm:px-10 sm:py-10 max-w-3xl mx-auto">
        <header className="text-center pb-5 mb-6 border-b border-theme space-y-1.5">
          <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-primary-theme">
            سورة {surahMeta[1]}
          </h2>
          <p className="text-xs text-muted-theme">
            {surahMeta[2]} • {surahMeta[3]} آية • الجزء {currentJuz}
          </p>
        </header>

        {currentSurah !== 1 && currentSurah !== 9 && (
          <p className="font-quran text-center text-2xl sm:text-3xl text-primary-theme mb-7 leading-relaxed select-text">
            {TANZIL_BISMILLAH}
          </p>
        )}

        <div
          className="font-quran text-justify text-main-theme select-text"
          style={{ fontSize: `${fontSize}px`, lineHeight: 2.35 }}
        >
          <p>
            {ayahs.map((rawText, idx) => {
              const ayahNo = idx + 1;
              const displayText = stripLeadingBismillah(currentSurah, idx, rawText);
              const isHighlighted = activeHighlight === ayahNo;
              const isBookmarked = bookmarkSurah === currentSurah && bookmarkAyah === ayahNo;

              return (
                <span
                  key={ayahNo}
                  id={`ayah-${currentSurah}-${ayahNo}`}
                  className={isHighlighted ? 'ayah-highlight' : undefined}
                >
                  <span>{displayText}</span>
                  <button
                    type="button"
                    onClick={() => onSaveBookmark(currentSurah, ayahNo)}
                    className={`ayah-num${isBookmarked ? ' bookmarked' : ''}`}
                    title={`اضغط لحفظ علامة القراءة عند آية ${ayahNo}`}
                    aria-label={`حفظ علامة القراءة عند آية ${ayahNo}`}
                  >
                    {ayahNo}
                  </button>{' '}
                </span>
              );
            })}
          </p>
        </div>

        {/* Bottom Surah Navigation & Attribution */}
        <footer className="mt-8 pt-5 border-t border-theme flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              disabled={currentSurah <= 1}
              onClick={() => {
                onSelectSurah(currentSurah - 1, null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 rounded-2xl surface-soft text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-35 hover:opacity-85 transition cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
              <span>السورة السابقة</span>
            </button>
            <button
              type="button"
              disabled={currentSurah >= 114}
              onClick={() => {
                onSelectSurah(currentSurah + 1, null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 rounded-2xl surface-soft text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-35 hover:opacity-85 transition cursor-pointer disabled:cursor-not-allowed"
            >
              <span>السورة التالية</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-muted-theme text-center sm:text-left">
            اضغط على رقم أي آية لحفظ علامة القراءة • النص العثماني من{' '}
            <a
              href="https://tanzil.net"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-theme underline font-semibold"
            >
              مشروع تنزيل (Tanzil)
            </a>
          </p>
        </footer>
      </article>
    </section>
  );
}
