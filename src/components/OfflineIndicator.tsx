import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-2xl surface-card shadow-lg flex items-center gap-2 text-xs font-semibold text-main-theme whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-accent-theme shrink-0" />
      <span>وضع عدم الاتصال — المصحف والأذكار والسبحة تعمل بالكامل</span>
    </div>
  );
}
