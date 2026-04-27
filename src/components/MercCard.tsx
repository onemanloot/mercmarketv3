import Link from 'next/link';
import { formatMoney, splitSpecialties } from '@/lib/format';
import type { Merc } from '@/lib/types';
import { StatusBadge } from './StatusBadge';

export function MercCard({ merc }: { merc: Merc }) {
  const specialties = splitSpecialties(merc.specialties);

  return (
    <article className="glass-panel group rounded-3xl p-5 transition hover:-translate-y-1 hover:border-cyan-300/35 hover:shadow-cyan-950/30">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/mercs/${merc.id}`} className="text-xl font-black text-white hover:text-cyan-200">
              {merc.name}
            </Link>
            {merc.verified ? (
              <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-cyan-200">
                Verified
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Torn #{merc.torn_id} · Lvl {merc.level} · {merc.faction_name}
          </p>
        </div>
        <StatusBadge status={merc.status} />
      </div>

      <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-300">{merc.profile_note}</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {specialties.map((specialty) => (
          <span key={specialty} className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300 ring-1 ring-white/10">
            {specialty}
          </span>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
        <div className="rounded-2xl bg-slate-950/60 p-3 ring-1 ring-white/10">
          <p className="text-[11px] uppercase tracking-widest text-slate-500">Price</p>
          <p className="mt-1 font-black text-white">{formatMoney(merc.price_per_hit)}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/60 p-3 ring-1 ring-white/10">
          <p className="text-[11px] uppercase tracking-widest text-slate-500">Rep</p>
          <p className="mt-1 font-black text-white">{merc.reputation_score.toFixed(1)}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/60 p-3 ring-1 ring-white/10">
          <p className="text-[11px] uppercase tracking-widest text-slate-500">TZ</p>
          <p className="mt-1 font-black text-white">{merc.timezone}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
        <span className="text-xs text-slate-500">Last action: {merc.last_action}</span>
        <Link href={`/mercs/${merc.id}`} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-200">
          View profile
        </Link>
      </div>
    </article>
  );
}
