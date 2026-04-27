import { getSpecialtyOptions } from '@/lib/db';

type FilterBarProps = {
  defaultValues: {
    q?: string;
    status?: string;
    specialty?: string;
    maxPrice?: string;
    verified?: string;
    sort?: string;
  };
};

export function FilterBar({ defaultValues }: FilterBarProps) {
  const specialties = getSpecialtyOptions();

  return (
    <form className="glass-panel grid gap-3 rounded-3xl p-4 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]" action="/mercs">
      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Search</span>
        <input
          name="q"
          defaultValue={defaultValues.q}
          placeholder="Name, faction, specialty..."
          className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Status</span>
        <select
          name="status"
          defaultValue={defaultValues.status || 'all'}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50"
        >
          <option value="all">All</option>
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="offline">Offline</option>
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Service</span>
        <select
          name="specialty"
          defaultValue={defaultValues.specialty || 'all'}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50"
        >
          <option value="all">All services</option>
          {specialties.map((specialty) => (
            <option key={specialty} value={specialty}>
              {specialty}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Max price</span>
        <input
          name="maxPrice"
          type="number"
          min="0"
          defaultValue={defaultValues.maxPrice}
          placeholder="250000"
          className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Sort</span>
        <select
          name="sort"
          defaultValue={defaultValues.sort || 'reputation'}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50"
        >
          <option value="reputation">Best rep</option>
          <option value="price_asc">Price low</option>
          <option value="price_desc">Price high</option>
          <option value="level">Level</option>
          <option value="newest">Newest</option>
        </select>
      </label>

      <div className="flex flex-col justify-end gap-3">
        <label className="flex min-h-[46px] items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/80 px-3 text-sm font-semibold text-slate-300">
          <input name="verified" value="1" type="checkbox" defaultChecked={defaultValues.verified === '1'} className="accent-cyan-300" />
          Verified
        </label>
        <button className="rounded-2xl bg-cyan-300 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-200" type="submit">
          Filter
        </button>
      </div>
    </form>
  );
}
