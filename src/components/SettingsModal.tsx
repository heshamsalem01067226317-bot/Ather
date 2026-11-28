import { useState, useEffect, type ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';
import { parseTanzilContent } from '../data/quranMeta';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  fontSize: number;
  dedication: string;
  onChangeFontSize: (size: number) => void;
  onSaveDedication: (text: string) => void;
  onImportTanzil: (surahs: Record<number, string[]>) => void;
  onOpenPrivacy: () => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function SettingsModal({
  open,
  fontSize,
  dedication,
  onChangeFontSize,
  onSaveDedication,
  onImportTanzil,
  onOpenPrivacy,
  onClose,
  onToast,
}: SettingsModalProps) {
  const [draftDedication, setDraftDedication] = useState(dedication);

  useEffect(() => {
    if (open) setDraftDedication(dedication);
  }, [open, dedication]);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result ?? '');
      const parsed = parseTanzilContent(file.name, content);
      const count = Object.keys(parsed).length;
      if (count > 0) {
        onImportTanzil(parsed);
        onToast(`تم استيراد ${count} سورة من ملف تنزيل بنجاح`);
      } else {
        onToast('تعذر قراءة الملف — تأكد أنه بصيغة تنزيل (TXT أو XML)');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleSave = () => {
    const trimmed = draftDedication.trim() || 'صدقة جارية لوالده ووالدته وإخوته وعن نفسه';
    onSaveDedication(trimmed);
    onClose();
    onToast('تم حفظ الإعدادات بنجاح');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="surface-card rounded-3xl max-w-md w-full max-h-[88dvh] overflow-y-auto p-6 space-y-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-primary-theme">الإعدادات وإهداء الصدقة الجارية</h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl surface-soft inline-flex items-center justify-center cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Font Size */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-main-theme">حجم خط القرآن والأذكار</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.max(18, fontSize - 2))}
              className="min-h-[44px] min-w-[44px] rounded-xl surface-soft text-xs font-bold hover:opacity-85 transition cursor-pointer"
              aria-label="تصغير الخط"
            >
              أ-
            </button>
            <span className="text-sm font-bold tabular-nums w-8 text-center text-primary-theme">
              {fontSize}
            </span>
            <button
              type="button"
              onClick={() => onChangeFontSize(Math.min(38, fontSize + 2))}
              className="min-h-[44px] min-w-[44px] rounded-xl surface-soft text-xs font-bold hover:opacity-85 transition cursor-pointer"
              aria-label="تكبير الخط"
            >
              أ+
            </button>
          </div>
        </div>

        {/* Offline Quran File & Custom Tanzil Import */}
        <div className="pt-4 border-t border-theme space-y-2.5">
          <span className="text-xs font-bold block text-main-theme">
            ملف القرآن المدمج (أوفلاين — 114 سورة كاملة)
          </span>
          <p className="text-xs text-muted-theme leading-relaxed">
            النص العثماني مدمج بالكامل من{' '}
            <a
              href="https://tanzil.net"
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-primary-theme font-semibold"
            >
              مشروع تنزيل (Tanzil Project)
            </a>{' '}
            — ويمكنك استيراد نسخة أخرى إذا رغبت:
          </p>
          <label
            htmlFor="tanzil-file-input"
            className="surface-soft w-full min-h-[44px] py-2.5 px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:opacity-85 transition"
          >
            <Upload className="w-4 h-4 text-primary-theme" />
            <span>اختر ملف تنزيل (TXT أو XML)</span>
          </label>
          <input
            type="file"
            id="tanzil-file-input"
            accept=".txt,.xml"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Dedication Text */}
        <div className="pt-4 border-t border-theme space-y-2">
          <label htmlFor="dedication-input" className="text-xs font-bold block text-main-theme">
            نص إهداء الصدقة الجارية
          </label>
          <input
            type="text"
            id="dedication-input"
            value={draftDedication}
            onChange={(e) => setDraftDedication(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-2xl surface-soft text-xs text-main-theme focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>

        {/* PWA Install inside Settings if eligible */}
        <PWAInstallButton onInstalled={() => onToast('تم تثبيت تطبيق أثر بنجاح')} />

        {/* Attribution & Privacy */}
        <div className="pt-3 border-t border-theme text-center text-xs text-muted-theme space-y-1">
          <p className="font-bold text-primary-theme">تصميم: هشام محمد علي سالم</p>
          <p>
            مصدر النص القرآني:{' '}
            <a
              href="https://tanzil.net"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary-theme"
            >
              Tanzil Project (CC BY 3.0)
            </a>{' '}
            •{' '}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPrivacy();
              }}
              className="underline hover:text-primary-theme cursor-pointer"
            >
              سياسة الخصوصية
            </button>
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="btn-primary-theme w-full min-h-[46px] rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer"
        >
          حفظ وإغلاق
        </button>
      </div>
    </div>
  );
}
