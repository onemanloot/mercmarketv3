import Link from 'next/link';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/mercs', label: 'Merc Board' },
  { href: '/post-contract', label: 'Post Contract' },
  { href: '/admin', label: 'Admin' },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/72 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-sm font-black text-cyan-200 shadow-lg shadow-cyan-950/40">
            MN
          </span>
          <span>
            <span className="block text-base font-black tracking-tight text-white">MercNet</span>
            <span className="block text-[11px] uppercase tracking-[0.28em] text-slate-500 group-hover:text-cyan-300">manual contracts</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/post-contract"
          className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-200"
        >
          Request
        </Link>
      </div>
      <div className="flex gap-1 overflow-x-auto border-t border-slate-800/60 px-4 py-2 md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
