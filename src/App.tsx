import { useState, useEffect, useCallback, useRef } from 'react';
import {
  BookOpen,
  Sun,
  Moon,
  CircleDot,
  BookmarkCheck,
  Clock,
  Settings,
  Heart,
  Share2,
} from 'lucide-react';
import { Storage } from './utils/storage';
import { SURAHS, JUZ_STARTS } from './data/quranMeta';
import { ADHKAR_DATA, type AdhkarCategory } from './data/adhkarData';
import { CITIES } from './data/cities';
import { QuranTab } from './components/QuranTab';
import { AdhkarTab } from './components/AdhkarTab';
import { TasbihTab } from './components/TasbihTab';
import { WirdTab, type WirdMode } from './components/WirdTab';
import { PrayersTab } from './components/PrayersTab';
import { SettingsModal } from './components/SettingsModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

type TabKey = 'quran' | 'adhkar' | 'tasbih' | 'wird' | 'prayers';

const NAV_ITEMS: readonly { key: TabKey; label: string; icon: typeof BookOpen }[] = [
  { key: 'quran', label: 'القرآن', icon: BookOpen },
  { key: 'adhkar', label: 'الأذكار', icon: Sun },
  { key: 'tasbih', label: 'السبحة', icon: CircleDot },
  { key: 'wird', label: 'الورد', icon: BookmarkCheck },
  { key: 'prayers', label: 'الصلاة', icon: Clock },
];

const DEFAULT_DEDICATION = 'صدقة جارية لوالده ووالدته وإخوته وعن نفسه';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('quran');
  const [darkMode, setDarkMode] = useState<boolean>(() => Storage.get('darkMode', false));
  const [fontSize, setFontSize] = useState<number>(() => Storage.get('fontSize', 26));
  const [dedication, setDedication] = useState<string>(() =>
    Storage.get('dedication', DEFAULT_DEDICATION)
  );

  // Quran state
  const [currentSurah, setCurrentSurah] = useState<number>(() => Storage.get('currentSurah', 1));
  const [highlightAyah, setHighlightAyah] = useState<number | null>(null);
  const [bookmarkSurah, setBookmarkSurah] = useState<number>(() => Storage.get('bookmarkSurah', 1));
  const [bookmarkAyah, setBookmarkAyah] = useState<number>(() => Storage.get('bookmarkAyah', 1));
  const [customSurahs, setCustomSurahs] = useState<Record<number, string[]>>({});

  // Adhkar state
  const [adhkarCat, setAdhkarCat] = useState<AdhkarCategory>('morning');
  const [adhkarProgress, setAdhkarProgress] = useState<Record<string, number>>(() =>
    Storage.get('adhkarProgress', {})
  );

  // Tasbih state
  const [tasbihIndex, setTasbihIndex] = useState<number>(() => Storage.get('tasbihIndex', 0));
  const [tasbihCount, setTasbihCount] = useState<number>(() => Storage.get('tasbihCount', 0));
  const [tasbihTarget, setTasbihTarget] = useState<number>(() => Storage.get('tasbihTarget', 33));
  const [tasbihTotalToday, setTasbihTotalToday] = useState<number>(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const savedDate = Storage.get('tasbihDate', '');
    if (savedDate !== todayKey) {
      Storage.set('tasbihDate', todayKey);
      Storage.set('tasbihTotalToday', 0);
      return 0;
    }
    return Storage.get('tasbihTotalToday', 0);
  });

  // Wird & Ramadan state
  const [wirdMode, setWirdMode] = useState<WirdMode>('daily');
  const [wirdPage, setWirdPage] = useState<number>(() => Storage.get('wirdPage', 1));
  const [wirdDailyTarget, setWirdDailyTarget] = useState<number>(() =>
    Storage.get('wirdDailyTarget', 4)
  );
  const [ramadanDoneJuz, setRamadanDoneJuz] = useState<number[]>(() =>
    Storage.get('ramadanDoneJuz', [])
  );

  // Prayers state
  const [cityValue, setCityValue] = useState<string>(() =>
    Storage.get('cityValue', CITIES[0].value)
  );
  const [prayerReminders, setPrayerReminders] = useState<boolean>(() =>
    Storage.get('prayerReminders', false)
  );

  // Modals & Toast
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2800);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    Storage.set('darkMode', darkMode);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', darkMode ? '#121716' : '#2F5D50');
    }
  }, [darkMode]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSelectSurah = useCallback((surahNum: number, ayahNum: number | null = null) => {
    const safe = Math.max(1, Math.min(114, surahNum));
    setCurrentSurah(safe);
    setHighlightAyah(ayahNum);
    Storage.set('currentSurah', safe);
  }, []);

  const handleSaveBookmark = useCallback(
    (surahNum: number, ayahNum: number) => {
      setBookmarkSurah(surahNum);
      setBookmarkAyah(ayahNum);
      Storage.set('bookmarkSurah', surahNum);
      Storage.set('bookmarkAyah', ayahNum);
      const sName = SURAHS[surahNum - 1]?.[1] ?? '';
      showToast(`تم حفظ علامة القراءة: سورة ${sName} — آية ${ayahNum}`);
    },
    [showToast]
  );

  const handleIncrementDhikr = useCallback((id: string, target: number) => {
    setAdhkarProgress((prev) => {
      const nextVal = Math.min(target, (prev[id] ?? 0) + 1);
      const next = { ...prev, [id]: nextVal };
      Storage.set('adhkarProgress', next);
      return next;
    });
  }, []);

  const handleResetAdhkar = useCallback(() => {
    setAdhkarProgress((prev) => {
      const next = { ...prev };
      (ADHKAR_DATA[adhkarCat] ?? []).forEach((item) => {
        delete next[item.id];
      });
      Storage.set('adhkarProgress', next);
      return next;
    });
    showToast('تمت إعادة تعيين الأذكار');
  }, [adhkarCat, showToast]);

  const handleTasbihTap = useCallback(() => {
    setTasbihCount((prev) => {
      const next = prev + 1;
      Storage.set('tasbihCount', next);
      if (tasbihTarget > 0 && next === tasbihTarget) {
        showToast(`أتممت ${tasbihTarget} تسبيحة — تقبل الله`);
      }
      return next;
    });
    setTasbihTotalToday((prev) => {
      const next = prev + 1;
      Storage.set('tasbihTotalToday', next);
      return next;
    });
  }, [tasbihTarget, showToast]);

  const handleOpenQuranAtJuz = useCallback(
    (juzNum: number, toastLabel: string) => {
      const entry = JUZ_STARTS.find((j) => j[0] === juzNum);
      if (!entry) return;
      setActiveTab('quran');
      handleSelectSurah(entry[1], entry[2]);
      showToast(toastLabel);
    },
    [handleSelectSurah, showToast]
  );

  const handleShareApp = async () => {
    const shareText = `تطبيق أثر — القرآن الكريم كاملاً بدون إنترنت، الأذكار، السبحة، والورد اليومي.\n${dedication}\nتصميم: هشام محمد علي سالم`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'أثر — صدقة جارية',
          text: shareText,
          url: window.location.href,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
        showToast('تم نسخ رسالة مشاركة التطبيق — جزاك الله خيراً');
        return;
      }
    } catch {
      // user cancelled or unavailable
    }
    showToast('شارك التطبيق مع أهلك وأصدقائك ولك الأجر بإذن الله');
  };

  return (
    <div className="min-h-dvh flex flex-col pb-20 sm:pb-8">
      {/* Compact Sticky Header (52px mobile, respects 15% mobile sticky cap) */}
      <header className="sticky top-0 z-30 surface-card border-x-0 border-t-0 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 h-[56px] flex items-center justify-between gap-3">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('quran')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <img
              src="/icon-192.png"
              alt="شعار أثر"
              className="w-9 h-9 rounded-xl shrink-0 border border-theme"
            />
            <div className="text-right min-w-0">
              <h1 className="text-base font-bold text-primary-theme leading-tight truncate">
                أثر
              </h1>
              <p className="text-[11px] text-muted-theme leading-tight truncate">
                صدقة جارية
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-1" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'btn-primary-theme'
                      : 'text-muted-theme hover:text-main-theme hover:bg-[var(--bg-soft)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-1.5">
            <PWAInstallButton compact onInstalled={() => showToast('تم تثبيت تطبيق أثر بنجاح')} />
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="min-h-[44px] min-w-[44px] rounded-xl surface-soft inline-flex items-center justify-center text-main-theme hover:opacity-85 transition cursor-pointer"
              aria-label={darkMode ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
              title={darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-accent-theme" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="min-h-[44px] min-w-[44px] rounded-xl surface-soft inline-flex items-center justify-center text-main-theme hover:opacity-85 transition cursor-pointer"
              aria-label="الإعدادات وإهداء الصدقة الجارية"
              title="الإعدادات"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-5 pb-4">
        {activeTab === 'quran' && (
          <QuranTab
            currentSurah={currentSurah}
            highlightAyah={highlightAyah}
            bookmarkSurah={bookmarkSurah}
            bookmarkAyah={bookmarkAyah}
            fontSize={fontSize}
            customSurahs={customSurahs}
            onSelectSurah={handleSelectSurah}
            onSaveBookmark={handleSaveBookmark}
            onToast={showToast}
          />
        )}

        {activeTab === 'adhkar' && (
          <AdhkarTab
            category={adhkarCat}
            progress={adhkarProgress}
            fontSize={fontSize}
            onChangeCategory={setAdhkarCat}
            onIncrementDhikr={handleIncrementDhikr}
            onResetCategory={handleResetAdhkar}
          />
        )}

        {activeTab === 'tasbih' && (
          <TasbihTab
            phraseIndex={tasbihIndex}
            count={tasbihCount}
            target={tasbihTarget}
            totalToday={tasbihTotalToday}
            onChangePhrase={(idx) => {
              setTasbihIndex(idx);
              setTasbihCount(0);
              Storage.set('tasbihIndex', idx);
              Storage.set('tasbihCount', 0);
            }}
            onTap={handleTasbihTap}
            onChangeTarget={(t) => {
              setTasbihTarget(t);
              Storage.set('tasbihTarget', t);
            }}
            onReset={() => {
              setTasbihCount(0);
              Storage.set('tasbihCount', 0);
            }}
          />
        )}

        {activeTab === 'wird' && (
          <WirdTab
            mode={wirdMode}
            wirdPage={wirdPage}
            wirdDailyTarget={wirdDailyTarget}
            ramadanDoneJuz={ramadanDoneJuz}
            onChangeMode={setWirdMode}
            onUpdatePage={(p) => {
              const safe = Math.max(1, Math.min(604, p));
              setWirdPage(safe);
              Storage.set('wirdPage', safe);
            }}
            onChangeDailyTarget={(t) => {
              setWirdDailyTarget(t);
              Storage.set('wirdDailyTarget', t);
            }}
            onToggleRamadanJuz={(jNum) => {
              setRamadanDoneJuz((prev) => {
                const exists = prev.includes(jNum);
                const next = exists ? prev.filter((x) => x !== jNum) : [...prev, jNum];
                Storage.set('ramadanDoneJuz', next);
                return next;
              });
            }}
            onResetRamadan={() => {
              setRamadanDoneJuz([]);
              Storage.set('ramadanDoneJuz', []);
            }}
            onOpenQuranAtJuz={handleOpenQuranAtJuz}
            onToast={showToast}
          />
        )}

        {activeTab === 'prayers' && (
          <PrayersTab
            cityValue={cityValue}
            prayerReminders={prayerReminders}
            onChangeCity={(val) => {
              setCityValue(val);
              Storage.set('cityValue', val);
            }}
            onToggleReminders={() => {
              setPrayerReminders((prev) => {
                const next = !prev;
                Storage.set('prayerReminders', next);
                return next;
              });
            }}
            onToast={showToast}
          />
        )}

        {/* Quiet Sadaqah Jariyah Footer */}
        <footer className="mt-8 pt-4 pb-3 border-t border-theme text-center space-y-2">
          <p className="text-xs font-bold text-primary-theme">تصميم: هشام محمد علي سالم</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            <button
              type="button"
              onClick={() =>
                showToast('اللهم اغفر لهم وارحمهم واجعل هذا العمل صدقة جارية مقبولة يا رب العالمين')
              }
              className="text-xs text-muted-theme hover:text-primary-theme transition inline-flex items-center gap-1.5 min-h-[36px] cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-accent-theme shrink-0" />
              <span>{dedication} — اضغط للدعاء لهم</span>
            </button>
            <button
              type="button"
              onClick={handleShareApp}
              className="text-xs text-primary-theme hover:underline transition inline-flex items-center gap-1 font-semibold min-h-[36px] cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>مشاركة التطبيق</span>
            </button>
          </div>
        </footer>
      </main>

      {/* Mobile Fixed Bottom Navigation (60px height, thumb-zone accessible) */}
      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 surface-card border-x-0 border-b-0 backdrop-blur-md px-1.5 pt-1 pb-safe grid grid-cols-5 items-center"
        aria-label="التنقل السفلي"
      >
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`min-h-[50px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition cursor-pointer ${
                active ? 'text-primary-theme' : 'text-muted-theme'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Settings & Privacy Modals */}
      <SettingsModal
        open={settingsOpen}
        fontSize={fontSize}
        dedication={dedication}
        onChangeFontSize={(size) => {
          setFontSize(size);
          Storage.set('fontSize', size);
        }}
        onSaveDedication={(text) => {
          setDedication(text);
          Storage.set('dedication', text);
        }}
        onImportTanzil={(surahs) => {
          setCustomSurahs((prev) => ({ ...prev, ...surahs }));
        }}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onClose={() => setSettingsOpen(false)}
        onToast={showToast}
      />

      <PrivacyPolicyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 w-full max-w-sm flex justify-center"
        >
          <div className="btn-primary-theme px-4 py-2.5 rounded-2xl text-xs font-bold shadow-lg text-center">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Offline Status Banner */}
      <OfflineIndicator />
    </div>
  );
}
