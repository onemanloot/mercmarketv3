import Link from 'next/link';
import { Shell } from '@/components/Shell';
import { getHomeStats, getMercs } from '@/lib/db';
import { MercCard } from '@/components/MercCard';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default function HomePage() {
  const stats = getHomeStats();
  const featured = getMercs({ status: 'available', sort: 'reputation' }).slice(0, 3);

  return (
    <Shell>
      <section className="grid-noise relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-black/30 sm:p-10 lg:p-14">
        <div className="absolute right-6 top-6 hidden rounded-full border border-orange-300/20 bg-orange-300/10 px-4 py-2 text-xs font-black uppercase tracking-[0.28em] text-orange-200 md:block">
          Opt-in · Manual only
        </div>
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-black uppercase tracking-[0.28em] text-cyan-200">
            Cyber contract board for Torn players
          </p>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
            Find mercs without automating Torn.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            MercNet is a standalone, opt-in marketplace for voluntary mercenary listings, manual contract requests,
            reputation checks, service pricing, and contact routing.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/mercs" className="rounded-full bg-cyan-300 px-6 py-3 text-center text-sm font-black text-slate-950 transition hover:bg-cyan-200">
              Browse merc board
            </Link>
            <Link href="/post-contract" className="rounded-full border border-white/15 px-6 py-3 text-center text-sm font-black text-white transition hover:bg-white/10">
              Post contract request
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ['Listed mercs', stats.totalMercs],
          ['Available now', stats.availableMercs],
          ['Average rep', stats.averageReputation],
          ['Requests logged', stats.totalContracts],
        ].map(([label, value]) => (
          <div key={label} className="glass-panel rounded-3xl p-5">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">{label}</p>
            <p className="mt-3 text-3xl font-black text-white">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="glass-panel rounded-3xl p-6">
          <h2 className="text-2xl font-black text-white">Built for safe coordination</h2>
          <div className="mt-5 space-y-4">
            {[
              ['No gameplay automation', 'MercNet never attacks, scrapes, or performs Torn actions for users.'],
              ['Opt-in listings only', 'Mercs are voluntarily listed and can be moderated by an admin before public display.'],
              ['Manual contracts', 'Clients submit intent, budget, target ID, urgency, and contact details for human follow-up.'],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <h3 className="font-black text-white">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-400">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6">
          <h2 className="text-2xl font-black text-white">Fast market signals</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            The board focuses on what buyers actually need: status, service fit, price, verification, reputation,
            timezone, and direct contact info.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            {['Search', 'Status badges', 'Service filters', 'Price caps', 'Reviews', 'Admin queue'].map((item) => (
              <div key={item} className="rounded-2xl border border-cyan-300/10 bg-cyan-300/[0.04] p-4 font-bold text-cyan-100">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">Featured</p>
            <h2 className="mt-2 text-2xl font-black text-white">Available mercs</h2>
          </div>
          <Link href="/mercs" className="text-sm font-bold text-cyan-200 hover:text-cyan-100">
            View all →
          </Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {featured.map((merc) => (
            <MercCard key={merc.id} merc={merc} />
          ))}
        </div>
      </section>
    </Shell>
  );
}
