import { SITE } from '@/lib/site';
export default function Footer() {
  return (
    <footer>
      <div className="wrap bar">
        <strong>© {new Date().getFullYear()} Wall Street Silver</strong>
        <Link href="/contact">Contact</Link>
        <Link href={SITE.linkedinCompany}>LinkedIn</Link>
        <Link href={SITE.orgGithub}>GitHub</Link>
        <Link href="/feed.xml">RSS</Link>
        <Link href="/legal/privacy">Privacy</Link>
        <Link href="/legal/terms">Terms</Link>
      </div>
    </footer>
  );
}
import Link from 'next/link';
