import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Shell } from '@/components/Shell';
import { StatusBadge } from '@/components/StatusBadge';
import { formatMoney, relativeDate, splitSpecialties } from '@/lib/format';
import { getMercById, getReviewsByMerc } from '@/lib/db';
import { submitReport } from '@/lib/actions';

type ProfileParams = { id: string };
type ProfileSearchParams = { reported?: string; report_error?: string };

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function MercProfilePage({
  params,
  searchParams,
}: {
  params: Promise<ProfileParams>;
  searchParams: Promise<ProfileSearchParams>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const merc = getMercById(Number(id));
  if (!merc) notFound();

  const reviews = getReviewsByMerc(merc.id);
  const specialties = splitSpecialties(merc.specialties);

  return (
    <Shell>
      <div className="mb-6">
        <Link href="/mercs" className="text-sm font-bold text-cyan-200 hover:text-cyan-100">
          ← Back to board
        </Link>
      </div>

      {query.reported ? (
        <div className="mb-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm font-bold text-emerald-100">
          Report submitted for admin review.
        </div>
      ) : null}

      {query.report_error ? (
        <div className="mb-5 rounded-2xl border border-rose-300/20 bg-rose-300/10 p-4 text-sm font-bold text-rose-100">
          Missing report details. Add a reason and details before submitting.
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="glass-panel rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-4xl font-black tracking-tight text-white">{merc.name}</h1>
                <StatusBadge status={merc.status} />
                {merc.verified ? (
                  <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-cyan-200">
                    Verified merc
                  </span>
                ) : null}
              </div>
              <p className="mt-3 text-sm text-slate-400">
                Torn #{merc.torn_id} · Level {merc.level} · {merc.faction_name}
              </p>
            </div>
            <Link
              href={`/post-contract?service=${encodeURIComponent(specialties[0] ?? 'Manual contract')}&target_id=${encodeURIComponent(merc.torn_id)}`}
              className="rounded-full bg-cyan-300 px-5 py-3 text-center text-sm font-black text-slate-950 transition hover:bg-cyan-200"
            >
              Request contract
            </Link>
          </div>

          <p className="mt-8 max-w-3xl text-base leading-8 text-slate-300">{merc.profile_note}</p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Price / hit</p>
              <p className="mt-3 text-2xl font-black text-white">{formatMoney(merc.price_per_hit)}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Reputation</p>
              <p className="mt-3 text-2xl font-black text-white">{merc.reputation_score.toFixed(1)}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Timezone</p>
              <p className="mt-3 text-2xl font-black text-white">{merc.timezone}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Last action</p>
              <p className="mt-3 text-lg font-black text-white">{merc.last_action}</p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-black text-white">Specialties</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {specialties.map((specialty) => (
                <span key={specialty} className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-bold text-cyan-100">
                  {specialty}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="glass-panel rounded-[2rem] p-6">
            <h2 className="text-xl font-black text-white">Contact</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Contact is shown so contracts stay manual and outside gameplay automation.
            </p>
            <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Discord</p>
              <p className="mt-2 break-all text-lg font-black text-white">{merc.discord}</p>
            </div>
          </div>

          <form action={submitReport} className="glass-panel rounded-[2rem] p-6">
            <input type="hidden" name="merc_id" value={merc.id} />
            <h2 className="text-xl font-black text-white">Report listing</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">Use this for fake profiles, scams, wrong info, or abuse concerns.</p>
            <div className="mt-5 space-y-3">
              <input
                name="reporter_name"
                placeholder="Your name / contact"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
              />
              <input
                name="reason"
                placeholder="Reason"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
              />
              <textarea
                name="details"
                rows={4}
                placeholder="Details for admin review"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
              />
              <button type="submit" className="w-full rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm font-black text-rose-100 hover:bg-rose-300/15">
                Submit report
              </button>
            </div>
          </form>
        </aside>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">Reviews</p>
            <h2 className="mt-2 text-2xl font-black text-white">Client feedback</h2>
          </div>
          <span className="text-sm font-bold text-slate-500">{reviews.length} review{reviews.length === 1 ? '' : 's'}</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article key={review.id} className="glass-panel rounded-3xl p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-black text-white">{review.reviewer_name}</h3>
                <span className="rounded-full bg-amber-300/10 px-3 py-1 text-xs font-black text-amber-200">{review.rating}/5</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-300">{review.comment}</p>
              <p className="mt-4 text-xs text-slate-500">{relativeDate(review.created_at)}</p>
            </article>
          ))}
        </div>
      </section>
    </Shell>
  );
}
