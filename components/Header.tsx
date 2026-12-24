'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Join } from './Join';
export default function Header() {
  const [open, set] = useState(false);
  const path = usePathname();
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (e.key === 'Escape') set(false);
      }}
    >
      <div className="wrap bar">
        <Link href="/" className="brand">
          <span>Ag</span>Wall Street Silver
        </Link>
        <nav aria-label="Main navigation" className={open ? 'shown' : ''}>
          {['Community', 'Research', 'Analytics', 'Videos', 'Learn', 'About'].map((label) => (
            <Link
              key={label}
              aria-current={path.startsWith('/' + label.toLowerCase()) ? 'page' : undefined}
              href={'/' + label.toLowerCase()}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Join short />
        <button
          className="menu"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => set(!open)}
        >
          {open ? '×' : '☰'}
        </button>
      </div>
    </header>
  );
}
import Link from 'next/link';
