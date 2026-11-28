import { BookOpen, Check, Plus, RotateCcw } from 'lucide-react';
import { JUZ_STARTS } from '../data/quranMeta';
import { playSoftClick } from '../utils/audio';

export type WirdMode = 'daily' | 'ramadan';

interface WirdTabProps {
  mode: WirdMode;
  wirdPage: number;
  wirdDailyTarget: number;
  ramadanDoneJuz: number[];
  onChangeMode: (mode: WirdMode) => void;
  onUpdatePage: (page: number) => void;
  onChangeDailyTarget: (target: number) => void;
  onToggleRamadanJuz: (juzNum: number) => void;
  onResetRamadan: () => void;
  onOpenQuranAtJuz: (juzNum: number, toastLabel: string) => void;
  onToast: (msg: string) => void;
}

const DAILY_TARGET_OPTIONS = [
  { value: 2, label: 'صفحتان يومياً (ختمة في 10 أشهر)' },
  { value: 4, label: '4 صفحات يومياً (بعد كل صلاة تقريباً)' },
  { value: 10, label: '10 صفحات يومياً (ختمة في شهرين)' },
  { value: 20, label: 'جزء يومياً — 20 صفحة (ختمة شهرية)' },
] as const;

export function WirdTab({
  mode,
  wirdPage,
  wirdDailyTarget,
  ramadanDoneJuz,
  onChangeMode,
  onUpdatePage,
  onChangeDailyTarget,
  onToggleRamadanJuz,
  onResetRamadan,
  onOpenQuranAtJuz,
  onToast,
}: WirdTabProps) {
  const safePage = Math.max(1, Math.min(604, wirdPage));
  const currentJuz = Math.min(30, Math.ceil(safePage / 20.13));
  const dailyPct = Math.round((safePage / 604) * 100);

  const doneSet = new Set(ramadanDoneJuz);
  const ramadanCount = doneSet.size;
  const ramadanPct = Math.round((ramadanCount / 30) * 100);
  let nextRamadanJuz = 1;
  for (let j = 1; j <= 30; j++) {
    if (!doneSet.has(j)) {
      nextRamadanJuz = j;
      break;
    }
  }

  return (
    <section className="max-w-3xl mx-auto space-y-4">
      {/* Mode Switcher */}
      <div className="surface-card rounded-3xl p-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChangeMode('daily')}
          className={`min-h-[44px] rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            mode === 'daily'
              ? 'btn-primary-theme shadow-xs'
              : 'surface-soft text-main-theme hover:opacity-85'
          }`}
        >
          الورد اليومي
        </button>
        <button
          type="button"
          onClick={() => onChangeMode('ramadan')}
          className={`min-h-[44px] rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            mode === 'ramadan'
              ? 'btn-primary-theme shadow-xs'
              : 'surface-soft text-main-theme hover:opacity-85'
          }`}
        >
          ختمة رمضان (30 جزءاً)
        </button>
      </div>

      {mode === 'daily' ? (
        <div className="surface-card rounded-3xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-theme">الصفحة الحالية في المصحف</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold tabular-nums text-primary-theme">
                  {safePage}
                </span>
                <span className="text-sm text-muted-theme tabular-nums">من 604</span>
              </div>
              <p className="text-xs font-semibold text-accent-theme">الجزء {currentJuz}</p>
            </div>

            <div className="text-right sm:text-left">
              <span className="text-2xl font-bold tabular-nums text-main-theme">{dailyPct}%</span>
              <p className="text-xs text-muted-theme">من إتمام الختمة</p>
            </div>
          </div>

          <div className="h-2.5 rounded-full surface-soft overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${dailyPct}%`, backgroundColor: 'var(--primary)' }}
            />
          </div>

          {/* Daily Target Plan */}
          <div className="space-y-2">
            <label htmlFor="wird-plan-select" className="text-xs font-bold text-muted-theme block">
              مقدار الورد اليومي
            </label>
            <select
              id="wird-plan-select"
              value={wirdDailyTarget}
              onChange={(e) => onChangeDailyTarget(Number(e.target.value))}
              className="w-full min-h-[46px] px-4 rounded-2xl surface-soft text-xs sm:text-sm font-bold text-main-theme focus:outline-none focus:ring-2 focus:ring-[var(--primary)] cursor-pointer"
            >
              {DAILY_TARGET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSoftClick();
                onUpdatePage(Math.min(604, safePage + wirdDailyTarget));
                onToast('تم تسجيل ورد اليوم بحمد الله');
              }}
              className="btn-primary-theme min-h-[48px] px-4 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>أتممت ورد اليوم (+{wirdDailyTarget} صفحات)</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenQuranAtJuz(currentJuz, `وردك الحالي: الجزء ${currentJuz}`)}
              className="surface-soft text-primary-theme min-h-[48px] px-4 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-85 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>اقرأ الآن (الجزء {currentJuz})</span>
            </button>
          </div>

          <div className="pt-4 border-t border-theme flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onUpdatePage(Math.min(604, safePage + 1))}
              className="min-h-[44px] px-4 rounded-2xl surface-soft text-xs font-bold text-main-theme inline-flex items-center gap-1.5 hover:opacity-85 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-primary-theme" />
              <span>صفحة واحدة (+1)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onUpdatePage(1);
                onToast('تم تصفير الورد اليومي');
              }}
              className="min-h-[44px] px-4 rounded-2xl surface-soft text-xs font-bold text-muted-theme hover:text-main-theme inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>بدء ختمة جديدة</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="surface-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-primary-theme">ختمة رمضان المبارك</h2>
              <p className="text-xs text-muted-theme">
                اضغط على رقم كل جزء بعد إتمام قراءته لمتابعة تقدمك
              </p>
            </div>
            <div className="text-right sm:text-left">
              <span className="text-2xl font-bold tabular-nums text-primary-theme">
                {ramadanCount} / 30
              </span>
              <span className="text-xs text-muted-theme mr-1.5 tabular-nums">({ramadanPct}%)</span>
            </div>
          </div>

          <div className="h-2.5 rounded-full surface-soft overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${ramadanPct}%`, backgroundColor: 'var(--primary)' }}
            />
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
            {JUZ_STARTS.map(([jNum]) => {
              const isDone = doneSet.has(jNum);
              return (
                <button
                  key={jNum}
                  type="button"
                  onClick={() => {
                    playSoftClick();
                    onToggleRamadanJuz(jNum);
                  }}
                  className={`min-h-[48px] rounded-2xl text-xs font-bold tabular-nums flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                    isDone
                      ? 'btn-primary-theme shadow-xs'
                      : 'surface-soft text-main-theme hover:opacity-85'
                  }`}
                  aria-pressed={isDone}
                  aria-label={`الجزء ${jNum} ${isDone ? 'مكتمل' : 'غير مكتمل'}`}
                >
                  <span>ج {jNum}</span>
                  {isDone && <Check className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-theme flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() =>
                onOpenQuranAtJuz(nextRamadanJuz, `ختمة رمضان — الجزء ${nextRamadanJuz}`)
              }
              className="btn-primary-theme min-h-[46px] px-5 rounded-2xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>
                {ramadanCount === 30
                  ? 'تقبل الله ختمتك — اقرأ الجزء 1'
                  : `اقرأ الجزء ${nextRamadanJuz}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onResetRamadan();
                onToast('تم بدء ختمة رمضان جديدة');
              }}
              className="min-h-[46px] px-4 rounded-2xl surface-soft text-xs font-bold text-muted-theme hover:text-main-theme inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ختمة جديدة</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
