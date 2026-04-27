import clsx from 'clsx';
import type { MercStatus } from '@/lib/types';

const statusStyles: Record<MercStatus, string> = {
  available: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  busy: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  offline: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
};

export function StatusBadge({ status }: { status: MercStatus }) {
  return (
    <span className={clsx('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold capitalize', statusStyles[status])}>
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
