import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onRequestQuote: () => void;
}

const NAV_LINKS = [
  { href: '#gallery', label: 'Gallery' },
  { href: '#services', label: 'Services' },
  { href: '#tire-guide', label: 'Tire Guide' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#visit', label: 'Visit' },
];

export function Navbar({ onRequestQuote }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0B0C0E]/88 backdrop-blur-md border-b border-white/[0.08]">
      <div className="mx-auto max-w-[1340px] px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#top"
          className="font-display text-[22px] sm:text-[24px] font-bold tracking-[0.01em] text-[#F4F3EF] whitespace-nowrap shrink-0"
        >
          4 Corners Wheels &amp; Tires
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#A9AEB9]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#F4F3EF] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestQuote}
            className="hidden sm:inline-flex items-center justify-center bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[13px] font-semibold px-4 py-2 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Request Quote
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/15 bg-[#131519] text-[#F4F3EF] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#0B0C0E] px-5 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-[15px] font-medium text-[#F4F3EF] border-b border-white/[0.08] last:border-b-0"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestQuote();
              }}
              className="mt-3 w-full inline-flex items-center justify-center bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[14px] font-semibold px-4 py-3 rounded-md transition-colors cursor-pointer min-h-[44px]"
            >
              Request Quote
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
