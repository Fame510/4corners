import { SHOP_INFO } from '../data/shop';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#08090B]">
      <div className="mx-auto max-w-[1340px] px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <a
              href="#top"
              className="font-display text-[26px] font-bold tracking-[0.01em] text-[#F4F3EF]"
            >
              {SHOP_INFO.name}
            </a>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#9EA3AE] max-w-[38ch]">
              Independent tire and wheel shop serving Lake Elsinore drivers seven days a week.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-[12px] font-semibold text-[#9EA3AE] mb-3">Explore</p>
            <ul className="space-y-2 text-[14px] text-[#D7DBE3]">
              <li>
                <a href="#gallery" className="hover:text-[#C9A96E] transition-colors">
                  Shop Gallery
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#C9A96E] transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#tire-guide" className="hover:text-[#C9A96E] transition-colors">
                  Tire Size Decoder
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-[#C9A96E] transition-colors">
                  Google Reviews
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-[12px] font-semibold text-[#9EA3AE] mb-3">Visit Us</p>
            <p className="text-[14px] text-[#F4F3EF]">{SHOP_INFO.street}</p>
            <p className="text-[14px] text-[#9EA3AE]">{SHOP_INFO.cityStateZip}</p>
            <a
              href={SHOP_INFO.phoneHref}
              className="mt-2 inline-block text-[14px] font-semibold text-[#C9A96E] hover:text-[#D8BA80] tabular-nums"
            >
              {SHOP_INFO.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[#8E939E]">
          <p>© 2026 {SHOP_INFO.name} All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <a
              href={SHOP_INFO.googleShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F3EF] underline underline-offset-4"
            >
              Google Maps
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={SHOP_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F3EF] underline underline-offset-4"
            >
              {SHOP_INFO.instagramHandle}
            </a>
            <span aria-hidden="true">·</span>
            <span>Acima lease-to-own accepted in shop</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
