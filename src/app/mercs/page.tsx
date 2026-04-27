import { FilterBar } from '@/components/FilterBar';
import { MercCard } from '@/components/MercCard';
import { Shell } from '@/components/Shell';
import { getMercs } from '@/lib/db';
import type { MercFilters } from '@/lib/types';

type SearchParams = {
  q?: string;
  status?: string;
  specialty?: string;
  maxPrice?: string;
  verified?: string;
  sort?: string;
};

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function MercBoardPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const filters: MercFilters = {
    q: params.q,
    status: params.status,
    specialty: params.specialty,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    verified: params.verified === '1',
    sort: params.sort,
  };
  const mercs = getMercs(filters);

  return (
    <Shell>
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">Merc board</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-white">Available contract operators</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Search voluntary listings by service, availability, price, verification, and reputation.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-bold text-slate-300">
          {mercs.length} result{mercs.length === 1 ? '' : 's'}
        </div>
      </div>

      <FilterBar defaultValues={params} />

      <div className="mt-6 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {mercs.map((merc) => (
          <MercCard key={merc.id} merc={merc} />
        ))}
      </div>

      {mercs.length === 0 ? (
        <div className="glass-panel mt-6 rounded-3xl p-10 text-center">
          <h2 className="text-xl font-black text-white">No mercs found</h2>
          <p className="mt-2 text-sm text-slate-400">Try removing a filter or increasing your price cap.</p>
        </div>
      ) : null}
    </Shell>
  );
}
