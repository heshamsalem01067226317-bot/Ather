export interface CityOption {
  value: string;
  label: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
}

export type PrayerKey = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type PrayerTimesMap = Record<PrayerKey, string>;

export const CITIES: readonly CityOption[] = [
  { value: 'Kafr El-Sheikh|Egypt|31.1107|30.9388', label: 'كفر الشيخ — مصر', city: 'Kafr El-Sheikh', country: 'Egypt', lat: 31.1107, lng: 30.9388 },
  { value: 'Cairo|Egypt|30.0444|31.2357', label: 'القاهرة — مصر', city: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357 },
  { value: 'Alexandria|Egypt|31.2001|29.9187', label: 'الإسكندرية — مصر', city: 'Alexandria', country: 'Egypt', lat: 31.2001, lng: 29.9187 },
  { value: 'Mansoura|Egypt|31.0409|31.3785', label: 'المنصورة — مصر', city: 'Mansoura', country: 'Egypt', lat: 31.0409, lng: 31.3785 },
  { value: 'Tanta|Egypt|30.7865|31.0004', label: 'طنطا — مصر', city: 'Tanta', country: 'Egypt', lat: 30.7865, lng: 31.0004 },
  { value: 'Asyut|Egypt|27.1783|31.1859', label: 'أسيوط — مصر', city: 'Asyut', country: 'Egypt', lat: 27.1783, lng: 31.1859 },
  { value: 'Makkah|Saudi Arabia|21.4225|39.8262', label: 'مكة المكرمة', city: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262 },
  { value: 'Madinah|Saudi Arabia|24.4672|39.6112', label: 'المدينة المنورة', city: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6112 },
];

export const PRAYER_LABELS: readonly { key: PrayerKey; name: string }[] = [
  { key: 'Fajr', name: 'الفجر' },
  { key: 'Sunrise', name: 'الشروق' },
  { key: 'Dhuhr', name: 'الظهر' },
  { key: 'Asr', name: 'العصر' },
  { key: 'Maghrib', name: 'المغرب' },
  { key: 'Isha', name: 'العشاء' },
];

export function computeFallbackPrayers(lat: number, lng: number): PrayerTimesMap {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000);
  const decl = -23.44 * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const rad = Math.PI / 180;
  const tz = -now.getTimezoneOffset() / 60;
  const noon = 12 + tz - lng / 15;

  const ha = (ang: number) => {
    const c =
      (Math.sin(ang * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
      (Math.cos(lat * rad) * Math.cos(decl * rad));
    return Math.acos(Math.max(-1, Math.min(1, c))) / (15 * rad);
  };

  const fmt = (h: number) => {
    const n = ((h % 24) + 24) % 24;
    return `${String(Math.floor(n)).padStart(2, '0')}:${String(Math.floor((n % 1) * 60)).padStart(2, '0')}`;
  };

  const asrAng = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * rad))) / rad;

  return {
    Fajr: fmt(noon - ha(-19.5)),
    Sunrise: fmt(noon - ha(-0.833)),
    Dhuhr: fmt(noon + 0.03),
    Asr: fmt(noon + ha(asrAng)),
    Maghrib: fmt(noon + ha(-0.833)),
    Isha: fmt(noon + ha(-17.5)),
  };
}

export function format12(t24: string): string {
  const [hStr, mStr] = String(t24).split(':');
  const hNum = Number(hStr);
  return `${hNum % 12 || 12}:${mStr} ${hNum >= 12 ? 'م' : 'ص'}`;
}
