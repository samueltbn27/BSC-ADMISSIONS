import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function LoadingState({ label = 'Memuat data...' }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 py-12 text-slate-600"
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  message = 'Belum ada data',
  action,
}: {
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-5 py-10 text-center">
      <Inbox aria-hidden="true" className="h-6 w-6 text-slate-500" />
      <p className="text-sm text-slate-500">{message}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  message = 'Terjadi kesalahan saat memuat data',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <AlertTriangle className="h-10 w-10 text-red-400" />
      <p className="text-sm text-slate-600">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className={cn('mb-6 flex flex-wrap items-start justify-between gap-4')}>
      <div>
        <h1 className="text-3xl font-semibold text-primary-950 sm:text-[34px]">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
