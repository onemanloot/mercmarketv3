import { Shell } from '@/components/Shell';
import { getSpecialtyOptions } from '@/lib/db';
import { submitContract } from '@/lib/actions';

type ContractSearchParams = {
  submitted?: string;
  error?: string;
  service?: string;
  target_id?: string;
};

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default async function PostContractPage({ searchParams }: { searchParams: Promise<ContractSearchParams> }) {
  const params = await searchParams;
  const specialties = getSpecialtyOptions();

  return (
    <Shell>
      <div className="mx-auto max-w-4xl">
        <div className="mb-7">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">Manual request</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-white">Post a contract request</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Submit intent, budget, target ID, and contact details. Admins can review requests before they are routed.
          </p>
        </div>

        {params.submitted ? (
          <div className="mb-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm font-bold text-emerald-100">
            Contract request submitted. It is now waiting for admin review.
          </div>
        ) : null}

        {params.error ? (
          <div className="mb-5 rounded-2xl border border-rose-300/20 bg-rose-300/10 p-4 text-sm font-bold text-rose-100">
            Missing required fields. Add your contact, target ID, service, and budget.
          </div>
        ) : null}

        <form action={submitContract} className="glass-panel rounded-[2rem] p-5 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Client name</span>
              <input name="client_name" required placeholder="Your Torn/Discord name" className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Contact</span>
              <input name="client_contact" required placeholder="Discord, Torn mail, etc." className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Target ID</span>
              <input name="target_id" required defaultValue={params.target_id} placeholder="Torn player ID" className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Service type</span>
              <select name="service_type" required defaultValue={params.service || specialties[0]} className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50">
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>{specialty}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Budget</span>
              <input name="budget" type="number" min="1" required placeholder="500000" className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Urgency</span>
              <select name="urgency" defaultValue="normal" className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/50">
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="rush">Rush</option>
              </select>
            </label>
          </div>

          <label className="mt-4 block">
            <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Notes</span>
            <textarea name="notes" rows={6} placeholder="Timing, preferred merc type, target context, payout notes..." className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
          </label>

          <div className="mt-6 rounded-2xl border border-orange-300/20 bg-orange-300/10 p-4 text-sm leading-6 text-orange-100">
            MercNet does not attack, scrape, or automate Torn. This request only records manual coordination details for human review.
          </div>

          <button type="submit" className="mt-6 w-full rounded-2xl bg-cyan-300 px-5 py-4 text-sm font-black text-slate-950 transition hover:bg-cyan-200">
            Submit contract request
          </button>
        </form>
      </div>
    </Shell>
  );
}
