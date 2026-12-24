'use client';
import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Join } from './Join';
export default function Header() {
  const [open, set] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  return (
    <header
      className="top"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          set(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="wrap bar">
        <Link onClick={() => set(false)} href="/" className="brand">
          <span>Ag</span>Wall Street Silver
        </Link>
        <button
          className="menu"
          aria-controls="navigation"
          ref={toggle}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => set(!open)}
        >
          {open ? '×' : '☰'}
        </button>
        <nav id="navigation" aria-label="Main navigation" className={open ? 'shown' : ''}>
          {['Community', 'Research', 'Analytics', 'Videos', 'Learn', 'About'].map((label) => (
            <Link
              key={label}
              onClick={() => set(false)}
              aria-current={path.startsWith('/' + label.toLowerCase()) ? 'page' : undefined}
              href={'/' + label.toLowerCase()}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Join short />
      </div>
    </header>
  );
}
import Link from 'next/link';
