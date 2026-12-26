import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RESUME } from '@/data/site';

const links = [
  { label: 'Work', href: '#work' },
  { label: 'Arcade', href: '#arcade' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
  { label: 'Resume', href: RESUME, external: true },
];

const Header = () => {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = links.map(({ label, href, external }) => (
    <a
      key={label}
      href={href}
      onClick={() => setOpen(false)}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className="py-2 underline-offset-[6px] hover:underline"
    >
      {label}
    </a>
  ));

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        solid || open ? 'bg-background text-foreground shadow-[0_1px_0_hsl(var(--border))]' : 'text-white'
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between">
        <a href="#home" onClick={() => setOpen(false)} className="font-semibold">
          Vatsal Agrawal
        </a>
        <nav aria-label="Main" className="hidden gap-8 text-[0.95rem] md:flex">
          {items}
        </nav>
        <button
          className="-mr-2 p-2 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav aria-label="Main" className="wrap flex flex-col pb-6 text-2xl font-medium md:hidden">
          {items}
        </nav>
      )}
    </header>
  );
};

export default Header;
