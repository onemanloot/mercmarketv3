import { Shell } from '@/components/Shell';
import { adminApproveMerc, adminLogin, adminLogout, adminUpdateContract, adminUpdateReport } from '@/lib/actions';
import { getAdminSession } from '@/lib/admin-auth';
import { formatMoney, relativeDate } from '@/lib/format';
import { getPendingContracts, getReports, getUnapprovedMercs } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type AdminSearchParams = {
  error?: string;
  updated?: string;
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<AdminSearchParams> }) {
  const params = await searchParams;
  const authorized = await getAdminSession();

  if (!authorized) {
    return (
      <Shell>
        <div className="mx-auto max-w-xl">
          <div className="mb-7">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">Admin</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-white">Moderation console</h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Enter the admin code from your environment to review contracts, reports, and pending merc listings.
            </p>
          </div>

          {params.error ? (
            <div className="mb-5 rounded-2xl border border-rose-300/20 bg-rose-300/10 p-4 text-sm font-bold text-rose-100">
              {params.error === 'session-expired' ? 'Admin session expired. Please log in again.' : 'Invalid admin code.'}
            </div>
          ) : null}

          <form className="glass-panel rounded-[2rem] p-6" action={adminLogin}>
            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.2em] text-slate-500">Admin code</span>
              <input
                name="admin_code"
                type="password"
                placeholder="mercnet-admin"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50"
              />
            </label>
            <button type="submit" className="mt-4 w-full rounded-2xl bg-cyan-300 px-5 py-3 text-sm font-black text-slate-950 hover:bg-cyan-200">
              Open admin
            </button>
          </form>
        </div>
      </Shell>
    );
  }

  const contracts = getPendingContracts();
  const reports = getReports();
  const pendingMercs = getUnapprovedMercs();

  return (
    <Shell>
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">Admin</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-white">Moderation console</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Approve contract requests, triage reports, and publish pending merc listings.
          </p>
        </div>
        <form action={adminLogout}>
          <button className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-bold text-slate-300 hover:bg-white/10">
            Log out
          </button>
        </form>
      </div>

      {params.updated ? (
        <div className="mb-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm font-bold text-emerald-100">
          Admin update saved.
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="glass-panel rounded-[2rem] p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-black text-white">Contracts</h2>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-black text-slate-300">{contracts.length}</span>
          </div>
          <div className="space-y-3">
            {contracts.map((contract) => (
              <article key={contract.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-black text-white">#{contract.id} · {contract.service_type}</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Target #{contract.target_id} · {formatMoney(contract.budget)} · {contract.urgency}
                    </p>
                  </div>
                  <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-black uppercase text-cyan-100">
                    {contract.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-300">{contract.notes || 'No notes.'}</p>
                <p className="mt-3 text-xs text-slate-500">
                  Client: {contract.client_name} · {contract.client_contact} · {relativeDate(contract.created_at)}
                </p>
                <form action={adminUpdateContract} className="mt-4 flex flex-wrap gap-2">
                  <input type="hidden" name="contract_id" value={contract.id} />
                  {['pending', 'approved', 'declined', 'completed'].map((status) => (
                    <button key={status} name="status" value={status} className="rounded-full border border-white/10 px-3 py-2 text-xs font-black capitalize text-slate-200 hover:bg-white/10">
                      {status}
                    </button>
                  ))}
                </form>
              </article>
            ))}
            {contracts.length === 0 ? <p className="rounded-2xl bg-white/[0.03] p-5 text-sm text-slate-400">No contracts yet.</p> : null}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-[2rem] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-white">Pending mercs</h2>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-black text-slate-300">{pendingMercs.length}</span>
            </div>
            <div className="space-y-3">
              {pendingMercs.map((merc) => (
                <article key={merc.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-white">{merc.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">Torn #{merc.torn_id} · {merc.faction_name} · {formatMoney(merc.price_per_hit)}</p>
                    </div>
                    <span className="rounded-full bg-orange-300/10 px-3 py-1 text-xs font-black text-orange-100">Pending</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{merc.profile_note}</p>
                  <form action={adminApproveMerc} className="mt-4">
                      <input type="hidden" name="merc_id" value={merc.id} />
                    <button className="rounded-full bg-cyan-300 px-4 py-2 text-xs font-black text-slate-950 hover:bg-cyan-200">
                      Approve listing
                    </button>
                  </form>
                </article>
              ))}
              {pendingMercs.length === 0 ? <p className="rounded-2xl bg-white/[0.03] p-5 text-sm text-slate-400">No pending merc listings.</p> : null}
            </div>
          </div>

          <div className="glass-panel rounded-[2rem] p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-white">Reports</h2>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-black text-slate-300">{reports.length}</span>
            </div>
            <div className="space-y-3">
              {reports.map((report) => (
                <article key={report.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-black text-white">{report.reason}</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Merc ID: {report.merc_id ?? 'unknown'} · By {report.reporter_name} · {relativeDate(report.created_at)}
                      </p>
                    </div>
                    <span className="rounded-full bg-rose-300/10 px-3 py-1 text-xs font-black text-rose-100">{report.status}</span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{report.details}</p>
                  <form action={adminUpdateReport} className="mt-4 flex flex-wrap gap-2">
                      <input type="hidden" name="report_id" value={report.id} />
                    {['open', 'reviewed', 'dismissed'].map((status) => (
                      <button key={status} name="status" value={status} className="rounded-full border border-white/10 px-3 py-2 text-xs font-black capitalize text-slate-200 hover:bg-white/10">
                        {status}
                      </button>
                    ))}
                  </form>
                </article>
              ))}
              {reports.length === 0 ? <p className="rounded-2xl bg-white/[0.03] p-5 text-sm text-slate-400">No reports yet.</p> : null}
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
