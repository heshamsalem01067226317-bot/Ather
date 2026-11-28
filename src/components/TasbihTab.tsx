import { RotateCcw } from 'lucide-react';
import { TASBIH_PHRASES } from '../data/adhkarData';
import { playSoftClick } from '../utils/audio';

interface TasbihTabProps {
  phraseIndex: number;
  count: number;
  target: number;
  totalToday: number;
  onChangePhrase: (index: number) => void;
  onTap: () => void;
  onChangeTarget: (target: number) => void;
  onReset: () => void;
}

const TARGET_OPTIONS = [
  { value: 33, label: '33' },
  { value: 99, label: '99' },
  { value: 100, label: '100' },
  { value: 0, label: 'مفتوح' },
] as const;

const RING_RADIUS = 104;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function TasbihTab({
  phraseIndex,
  count,
  target,
  totalToday,
  onChangePhrase,
  onTap,
  onChangeTarget,
  onReset,
}: TasbihTabProps) {
  const currentPhrase = TASBIH_PHRASES[phraseIndex] ?? TASBIH_PHRASES[0];

  const progressRatio =
    target > 0 ? Math.min(1, (count % target === 0 && count > 0 ? target : count % target) / target) : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - progressRatio);

  const handleTap = () => {
    playSoftClick();
    if (navigator.vibrate) navigator.vibrate(16);
    onTap();
  };

  return (
    <section className="max-w-xl mx-auto space-y-4">
      <div className="surface-card rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
        {/* Phrase Selector */}
        <div className="w-full space-y-2">
          <label htmlFor="tasbih-phrase-select" className="text-xs font-bold text-muted-theme block">
            اختر صيغة الذكر
          </label>
          <select
            id="tasbih-phrase-select"
            value={phraseIndex}
            onChange={(e) => onChangePhrase(Number(e.target.value))}
            className="w-full min-h-[46px] px-4 rounded-2xl surface-soft text-sm sm:text-base font-bold text-main-theme text-center focus:outline-none focus:ring-2 focus:ring-[var(--primary)] cursor-pointer"
          >
            {TASBIH_PHRASES.map((phrase, idx) => (
              <option key={phrase} value={idx}>
                {phrase}
              </option>
            ))}
          </select>
        </div>

        {/* Active Phrase Display */}
        <p className="font-quran text-2xl sm:text-3xl text-primary-theme leading-relaxed min-h-[44px]">
          {currentPhrase}
        </p>

        {/* Circular SVG Ring Tap Button */}
        <button
          type="button"
          onClick={handleTap}
          className="relative w-60 h-60 rounded-full flex items-center justify-center select-none active:scale-95 transition-transform cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          aria-label={`تسبيح — العدد الحالي ${count}`}
        >
          <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
            <circle
              cx="120"
              cy="120"
              r={RING_RADIUS}
              fill="var(--bg-soft)"
              stroke="var(--border-color)"
              strokeWidth="10"
            />
            {target > 0 && (
              <circle
                cx="120"
                cy="120"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-200"
              />
            )}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-5xl font-bold tabular-nums text-primary-theme">{count}</span>
            <span className="text-xs font-semibold text-muted-theme mt-2 tabular-nums">
              {target > 0 ? `الهدف: ${target}` : 'عدّ مفتوح'}
            </span>
            <span className="text-[11px] text-muted-theme mt-1">اضغط للتسبيح</span>
          </div>
        </button>

        {/* Target Selector */}
        <div className="w-full space-y-2">
          <div className="grid grid-cols-4 gap-2">
            {TARGET_OPTIONS.map((opt) => {
              const active = target === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeTarget(opt.value)}
                  className={`min-h-[44px] rounded-2xl text-xs font-bold tabular-nums transition cursor-pointer ${
                    active
                      ? 'btn-primary-theme'
                      : 'surface-soft text-main-theme hover:opacity-85'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Row: Daily Total & Reset */}
        <div className="w-full pt-4 border-t border-theme flex items-center justify-between">
          <div className="text-right">
            <span className="text-xs text-muted-theme block">مجموع تسبيحات اليوم</span>
            <strong className="text-lg font-bold text-primary-theme tabular-nums">
              {totalToday}
            </strong>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="min-h-[44px] px-4 rounded-2xl surface-soft text-xs font-bold text-muted-theme hover:text-main-theme inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>تصفير العداد</span>
          </button>
        </div>
      </div>
    </section>
  );
}
