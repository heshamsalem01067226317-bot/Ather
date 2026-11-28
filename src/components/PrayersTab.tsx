import { useState, useEffect, useMemo } from 'react';
import { Bell, BellRing, MapPin, Volume2 } from 'lucide-react';
import {
  CITIES,
  PRAYER_LABELS,
  computeFallbackPrayers,
  format12,
  type PrayerKey,
  type PrayerTimesMap,
} from '../data/cities';
import { playPrayerChime } from '../utils/audio';

interface PrayersTabProps {
  cityValue: string;
  prayerReminders: boolean;
  onChangeCity: (cityVal: string) => void;
  onToggleReminders: () => void;
  onToast: (msg: string) => void;
}

export function PrayersTab({
  cityValue,
  prayerReminders,
  onChangeCity,
  onToggleReminders,
  onToast,
}: PrayersTabProps) {
  const selectedCity = useMemo(
    () => CITIES.find((c) => c.value === cityValue) ?? CITIES[0],
    [cityValue]
  );

  const [prayerTimes, setPrayerTimes] = useState<PrayerTimesMap>(() =>
    computeFallbackPrayers(selectedCity.lat, selectedCity.lng)
  );
  const [hijriDate, setHijriDate] = useState<string>('الهيئة المصرية العامة للمساحة');
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    let cancelled = false;
    setPrayerTimes(computeFallbackPrayers(selectedCity.lat, selectedCity.lng));
    setHijriDate(
      selectedCity.country === 'Saudi Arabia'
        ? 'تقويم أم القرى'
        : 'الهيئة المصرية العامة للمساحة'
    );

    const method = selectedCity.country === 'Saudi Arabia' ? 4 : 5;
    fetch(
      `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(selectedCity.city)}&country=${encodeURIComponent(selectedCity.country)}&method=${method}`
    )
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('err'))))
      .then((json) => {
        if (cancelled) return;
        if (json?.data?.timings) {
          const t = json.data.timings;
          setPrayerTimes({
            Fajr: String(t.Fajr).slice(0, 5),
            Sunrise: String(t.Sunrise).slice(0, 5),
            Dhuhr: String(t.Dhuhr).slice(0, 5),
            Asr: String(t.Asr).slice(0, 5),
            Maghrib: String(t.Maghrib).slice(0, 5),
            Isha: String(t.Isha).slice(0, 5),
          });
          if (json.data.date?.hijri) {
            const h = json.data.date.hijri;
            setHijriDate(`${h.day} ${h.month.ar} ${h.year} هـ`);
          }
        }
      })
      .catch(() => {
        // offline fallback already computed
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCity]);

  const nextInfo = useMemo(() => {
    const nowMins = now.getHours() * 60 + now.getMinutes();
    let nextKey: PrayerKey = 'Fajr';
    let targetDate: Date | null = null;

    for (const p of PRAYER_LABELS) {
      if (p.key === 'Sunrise') continue;
      const [h, m] = prayerTimes[p.key].split(':').map(Number);
      if (h * 60 + m > nowMins) {
        nextKey = p.key;
        targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
        break;
      }
    }

    if (!targetDate) {
      const [h, m] = prayerTimes.Fajr.split(':').map(Number);
      targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, h, m, 0);
    }

    const diff = Math.max(0, Math.floor((targetDate.getTime() - now.getTime()) / 1000));
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    const label = PRAYER_LABELS.find((p) => p.key === nextKey)?.name ?? 'الفجر';

    return {
      nextKey,
      nextName: label,
      diff,
      countdown: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    };
  }, [now, prayerTimes]);

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (nextInfo.diff === 0 && prayerReminders) {
      playPrayerChime();
      onToast(`حان الآن موعد أذان ${nextInfo.nextName}`);
    }
  }, [nextInfo.diff, nextInfo.nextName, prayerReminders, onToast]);

  return (
    <section className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Left/Top Countdown Hero */}
      <div className="lg:col-span-5 space-y-4">
        <div className="surface-card rounded-3xl p-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <MapPin className="w-4 h-4 text-primary-theme shrink-0" />
            <select
              aria-label="اختر المدينة"
              value={cityValue}
              onChange={(e) => onChangeCity(e.target.value)}
              className="min-h-[44px] px-3.5 rounded-2xl surface-soft text-xs sm:text-sm font-bold text-main-theme focus:outline-none focus:ring-2 focus:ring-[var(--primary)] cursor-pointer"
            >
              {CITIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 pt-1">
            <p className="text-xs text-muted-theme">
              الصلاة القادمة:{' '}
              <strong className="text-primary-theme text-base">{nextInfo.nextName}</strong>
            </p>
            <div
              className="text-4xl sm:text-5xl font-bold tabular-nums text-primary-theme tracking-tight"
              dir="ltr"
            >
              {nextInfo.countdown}
            </div>
            <p className="text-xs text-muted-theme pt-1">{hijriDate}</p>
          </div>
        </div>

        {/* Audio Reminder Controls */}
        <div className="surface-card rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              const nextState = !prayerReminders;
              onToggleReminders();
              if (nextState) {
                playPrayerChime();
                onToast('تم تفعيل التنبيه الصوتي للصلاة');
              } else {
                onToast('تم إيقاف التنبيه الصوتي للصلاة');
              }
            }}
            className="min-h-[44px] text-xs font-bold text-primary-theme inline-flex items-center gap-2 cursor-pointer"
          >
            {prayerReminders ? (
              <BellRing className="w-4 h-4 shrink-0" />
            ) : (
              <Bell className="w-4 h-4 shrink-0" />
            )}
            <span>
              {prayerReminders ? 'تنبيه دخول وقت الصلاة مفعل ✓' : 'تفعيل تنبيه دخول وقت الصلاة'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playPrayerChime();
              onToast('تم تشغيل نغمة التنبيه الهادئة');
            }}
            className="min-h-[44px] px-3 rounded-xl surface-soft text-xs font-semibold text-muted-theme hover:text-main-theme inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>تجربة الصوت</span>
          </button>
        </div>
      </div>

      {/* Right/Bottom Vertical Prayer Schedule */}
      <div className="lg:col-span-7 surface-card rounded-3xl overflow-hidden divide-y border-theme">
        {PRAYER_LABELS.map((p) => {
          const isNext = p.key === nextInfo.nextKey;
          return (
            <div
              key={p.key}
              className={`flex items-center justify-between px-5 py-4 border-theme transition ${
                isNext ? 'btn-primary-theme' : ''
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-sm sm:text-base font-bold">{p.name}</span>
                {isNext && (
                  <span className="text-[11px] font-semibold opacity-90">• القادمة</span>
                )}
              </div>
              <span className="text-sm sm:text-base font-bold tabular-nums">
                {format12(prayerTimes[p.key])}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
