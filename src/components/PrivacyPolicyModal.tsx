import { ShieldCheck, X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="surface-card rounded-3xl max-w-lg w-full max-h-[85dvh] flex flex-col shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-theme">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary-theme" />
            <h3 className="text-base font-bold text-primary-theme">سياسة الخصوصية — تطبيق أثر</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl surface-soft inline-flex items-center justify-center cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm leading-relaxed text-main-theme">
          <div className="space-y-3">
            <p>
              تطبيق <strong>أثر</strong> هو تطبيق إسلامي مجاني بالكامل وخالٍ من الإعلانات، من تصميم{' '}
              <strong>هشام محمد علي سالم</strong>، صدقة جارية لوالده ووالدته وإخوته وعن نفسه.
            </p>
            <ul className="list-disc pr-5 space-y-2 text-muted-theme">
              <li>
                <strong className="text-main-theme">عدم جمع البيانات الشخصية:</strong> لا يجمع التطبيق أو
                يشارك أو يبيع أي بيانات شخصية أو معلومات تعريفية عن المستخدمين.
              </li>
              <li>
                <strong className="text-main-theme">التخزين المحلي فقط:</strong> تُحفظ علامة القراءة
                وعداد التسبيح والورد اليومي وإعدادات المظهر محلياً على جهازك فقط (عبر{' '}
                <code>localStorage</code>) ولا تُرسل إلى أي خادم خارجي.
              </li>
              <li>
                <strong className="text-main-theme">الاتصال بالإنترنت:</strong> يعمل القرآن الكريم
                والأذكار والسبحة والورد بدون إنترنت بالكامل، وقد يُستخدم الإنترنت اختيارياً لجلب مواقيت
                الصلاة للمدينة التي تختارها من خدمة AlAdhan دون إرسال أي بيانات شخصية.
              </li>
              <li>
                <strong className="text-main-theme">مصدر النص القرآني:</strong> النص العثماني مأخوذ
                حرفياً من{' '}
                <a
                  href="https://tanzil.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-theme underline font-semibold"
                >
                  مشروع تنزيل (Tanzil Project)
                </a>{' '}
                بموجب ترخيص CC BY 3.0.
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-theme space-y-2.5 text-left" dir="ltr">
            <h4 className="font-bold text-primary-theme text-sm">Privacy Policy — Athar App</h4>
            <p className="text-xs text-muted-theme">
              <strong className="text-main-theme">Athar</strong> is a 100% free, ad-free Islamic
              application designed by <strong className="text-main-theme">Hisham Mohamed Ali Salem</strong>{' '}
              as an ongoing charity (Sadaqah Jariyah).
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-muted-theme">
              <li>
                <strong className="text-main-theme">No Personal Data Collection:</strong> This app
                does not collect, store on external servers, share, or sell any personal data.
              </li>
              <li>
                <strong className="text-main-theme">Local-Only Storage:</strong> Reading bookmarks,
                Tasbih counts, daily Wird progress, and theme preferences stay solely on your device.
              </li>
              <li>
                <strong className="text-main-theme">Quran Text Attribution:</strong> Uthmani Quran
                text is provided verbatim from the{' '}
                <a
                  href="https://tanzil.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-theme underline font-semibold"
                >
                  Tanzil Project
                </a>{' '}
                under CC BY 3.0.
              </li>
            </ul>
          </div>
        </div>

        <div className="p-4 border-t border-theme">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary-theme w-full min-h-[44px] rounded-2xl text-xs font-bold transition cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
