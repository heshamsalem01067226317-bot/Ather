import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onInstalled?: () => void;
}

export function PWAInstallButton({ compact = false, onInstalled }: PWAInstallButtonProps) {
  const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;
  if (!canInstall && !isIOS) return null;

  const handleClick = async () => {
    if (canInstall) {
      const accepted = await promptInstall();
      if (accepted && onInstalled) onInstalled();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'min-h-[44px] min-w-[44px] px-2.5 rounded-xl surface-soft text-primary-theme inline-flex items-center justify-center gap-1.5 text-xs font-bold hover:opacity-85 transition cursor-pointer'
            : 'w-full min-h-[44px] py-2.5 px-4 rounded-xl surface-soft text-primary-theme inline-flex items-center justify-center gap-2 text-xs font-bold hover:opacity-85 transition cursor-pointer'
        }
        aria-label="تثبيت تطبيق أثر"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>تثبيت التطبيق</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="surface-card rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-primary-theme">تثبيت تطبيق أثر على آيفون</h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl surface-soft inline-flex items-center justify-center cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="text-sm text-main-theme space-y-3 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full surface-soft text-primary-theme font-bold text-xs inline-flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  اضغط على زر المشاركة <Share className="w-4 h-4 inline mx-1 text-primary-theme" /> في أسفل متصفح Safari.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full surface-soft text-primary-theme font-bold text-xs inline-flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  اختر <strong>إضافة إلى الصفحة الرئيسية</strong> (Add to Home Screen).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full surface-soft text-primary-theme font-bold text-xs inline-flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>اضغط <strong>إضافة</strong> ليعمل التطبيق كاملاً بدون إنترنت.</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="btn-primary-theme w-full min-h-[44px] rounded-xl text-xs font-bold transition cursor-pointer"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
}
