'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Nav() {
  const path = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f0ece6]/80 backdrop-blur-md border-b border-stone-200/60">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🌅</span>
          <span className="font-medium text-stone-700 tracking-tight text-sm">Golden Hour NYC</span>
        </Link>
        <div className="flex items-center gap-1">
          <NavLink href="/" active={path === '/'}>Home</NavLink>
          <NavLink href="/map" active={path === '/map'}>Map</NavLink>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, children, active }: { href: string; children: React.ReactNode; active: boolean }) {
  return (
    <Link
      href={href}
      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
        active
          ? 'bg-stone-200 text-stone-800 font-medium'
          : 'text-stone-500 hover:text-stone-700 hover:bg-stone-100'
      }`}
    >
      {children}
    </Link>
  );
}
