import { Check, RotateCcw } from 'lucide-react';
import {
  ADHKAR_DATA,
  ADHKAR_CATEGORY_LABELS,
  type AdhkarCategory,
} from '../data/adhkarData';
import { playSoftClick } from '../utils/audio';

interface AdhkarTabProps {
  category: AdhkarCategory;
  progress: Record<string, number>;
  fontSize: number;
  onChangeCategory: (cat: AdhkarCategory) => void;
  onIncrementDhikr: (id: string, target: number) => void;
  onResetCategory: () => void;
}

const CATEGORIES: AdhkarCategory[] = ['morning', 'evening', 'afterPrayer'];

export function AdhkarTab({
  category,
  progress,
  fontSize,
  onChangeCategory,
  onIncrementDhikr,
  onResetCategory,
}: AdhkarTabProps) {
  const items = ADHKAR_DATA[category] ?? [];
  const doneCount = items.filter((item) => (progress[item.id] ?? 0) >= item.count).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  const handleCardTap = (id: string, target: number) => {
    const current = progress[id] ?? 0;
    if (current >= target) return;
    playSoftClick();
    if (navigator.vibrate) navigator.vibrate(14);
    onIncrementDhikr(id, target);
  };

  return (
    <section className="space-y-4">
      {/* Category Switcher + Progress */}
      <div className="surface-card rounded-3xl p-4 space-y-3.5">
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`min-h-[44px] px-3 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'btn-primary-theme shadow-xs'
                    : 'surface-soft text-main-theme hover:opacity-85'
                }`}
              >
                {ADHKAR_CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-theme font-medium">
                {ADHKAR_CATEGORY_LABELS[category]}
              </span>
              <span className="font-bold text-primary-theme tabular-nums">
                {doneCount} / {items.length} ({pct}%)
              </span>
            </div>
            <div className="h-2 rounded-full surface-soft overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: 'var(--primary)' }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onResetCategory}
            className="min-h-[44px] px-3 rounded-2xl surface-soft text-xs font-bold text-muted-theme hover:text-main-theme inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
            aria-label="إعادة تعيين أذكار هذا القسم"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة</span>
          </button>
        </div>
      </div>

      {/* Adhkar Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {items.map((item) => {
          const current = Math.min(item.count, progress[item.id] ?? 0);
          const remaining = Math.max(0, item.count - current);
          const isDone = remaining === 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleCardTap(item.id, item.count)}
              className={`text-right surface-card rounded-3xl p-5 flex flex-col justify-between gap-4 transition active:scale-[0.99] cursor-pointer ${
                isDone ? 'opacity-65' : 'hover:border-[var(--primary)]'
              }`}
            >
              <p
                className="font-quran text-main-theme leading-[2.15]"
                style={{ fontSize: `${Math.max(20, fontSize - 2)}px` }}
              >
                {item.text}
              </p>

              <div className="w-full pt-3 border-t border-theme flex items-center justify-between">
                <span className="text-xs text-muted-theme">
                  {isDone ? 'تقبل الله — أتممت هذا الذكر' : 'اضغط على البطاقة للعدّ'}
                </span>

                <span
                  className={`min-h-[36px] px-3.5 rounded-xl text-xs font-bold tabular-nums inline-flex items-center gap-1.5 ${
                    isDone ? 'btn-primary-theme' : 'surface-soft text-primary-theme'
                  }`}
                >
                  {isDone ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>تم ({item.count})</span>
                    </>
                  ) : (
                    <span>
                      المتبقي: {remaining} / {item.count}
                    </span>
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
