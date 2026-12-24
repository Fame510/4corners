import { ArrowRight, ArrowUpRight, Phone, Play } from 'lucide-react';
import { getShopStatusPT, SHOP_INFO } from '../data/shop';
import { SafeImage } from './SafeImage';

interface HeroProps {
  onRequestQuote: () => void;
  onWatchIntro: () => void;
}

export function Hero({ onRequestQuote, onWatchIntro }: HeroProps) {
  const status = getShopStatusPT();

  return (
    <section id="top" className="relative bg-[#0B0C0E] border-b border-white/[0.08] overflow-hidden">
      {/* Full-bleed dark editorial backdrop */}
      <div className="relative min-h-[600px] lg:min-h-[680px] flex flex-col justify-between">
        <div className="absolute inset-0">
          <SafeImage
            src={SHOP_INFO.images.luxuryHero}
            alt="Forged satin bronze alloy wheel wrapped in a fresh performance tire inside a dark architectural concrete bay"
            fallbackLabel="4 Corners Wheels & Tires"
            loading="eager"
            className="w-full h-full object-cover object-center lg:object-[68%_50%]"
          />
          {/* Measured directional scrim ensuring WCAG AA contrast across the entire text field */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C0E] via-[#0B0C0E]/85 to-[#0B0C0E]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-transparent to-[#0B0C0E]/55" />
        </div>

        {/* Hero primary content */}
        <div className="relative z-10 mx-auto w-full max-w-[1340px] px-5 sm:px-8 pt-16 sm:pt-24 pb-12">
          <div className="max-w-[660px]">
            <p className="text-[13px] font-medium tracking-[0.02em] text-[#C9A96E] mb-4">
              Lake Elsinore, California <span aria-hidden="true" className="text-white/35 mx-1.5">·</span> Family-owned since day one
            </p>

            <h1
              className="font-display font-bold text-[#F4F3EF] tracking-[-0.015em] leading-[0.98] text-[clamp(3rem,6vw,5.25rem)]"
              style={{ textWrap: 'balance' }}
            >
              Precision wheels and tires. Built around honest service.
            </h1>

            <p className="mt-6 text-[16px] sm:text-[17px] leading-[1.65] text-[#C7CBD4] max-w-[50ch]">
              New and inspected used tires, custom forged and alloy wheels, fast flat repairs, and
              precision mounting at {SHOP_INFO.street}. Open seven days a week.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center justify-center gap-2 bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[14px] font-semibold px-6 py-3.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
              >
                Request a Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={SHOP_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md border border-white/20 bg-[#131519]/80 hover:bg-[#1D2128] backdrop-blur-sm text-[#F4F3EF] text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums min-h-[46px]"
              >
                <Phone className="h-4 w-4 text-[#C9A96E]" aria-hidden="true" />
                {SHOP_INFO.phoneDisplay}
              </a>

              <a
                href="#gallery"
                className="inline-flex items-center gap-1.5 px-2.5 py-3 text-[13px] font-medium text-[#D6D9E0] hover:text-[#C9A96E] transition-colors whitespace-nowrap shrink-0"
              >
                View Photos
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onWatchIntro}
                className="inline-flex items-center gap-1.5 px-2.5 py-3 text-[13px] font-medium text-[#C9A96E] hover:text-[#D8BA80] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Replay Intro
              </button>
            </div>
          </div>
        </div>

        {/* Anchored 4-column hairline metadata strip */}
        <div className="relative z-10 border-t border-white/[0.1] bg-[#0B0C0E]/75 backdrop-blur-md">
          <div className="mx-auto max-w-[1340px] px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/[0.08]">
            <div className="py-5 pr-4 lg:pr-6">
              <p className="text-[12px] text-[#9EA3AE]">Shop Hours</p>
              <p className="mt-1 text-[15px] font-semibold text-[#F4F3EF]">{status.headline}</p>
              <p className="text-[12px] text-[#B8BDC7] tabular-nums">{status.detail}</p>
            </div>

            <div className="py-5 pl-4 lg:px-6 border-l border-white/[0.08] lg:border-l-0">
              <p className="text-[12px] text-[#9EA3AE]">Direct Line</p>
              <a
                href={SHOP_INFO.phoneHref}
                className="mt-1 block text-[15px] font-semibold text-[#F4F3EF] hover:text-[#C9A96E] transition-colors tabular-nums"
              >
                {SHOP_INFO.phoneDisplay}
              </a>
              <p className="text-[12px] text-[#B8BDC7]">Live stock &amp; fitment</p>
            </div>

            <div className="py-5 pr-4 lg:px-6">
              <p className="text-[12px] text-[#9EA3AE]">Location</p>
              <p className="mt-1 text-[15px] font-semibold text-[#F4F3EF]">{SHOP_INFO.street}</p>
              <p className="text-[12px] text-[#B8BDC7]">{SHOP_INFO.cityStateZip}</p>
            </div>

            <div className="py-5 pl-4 lg:pl-6 border-l border-white/[0.08] lg:border-l-0">
              <p className="text-[12px] text-[#9EA3AE]">Google Rating</p>
              <p className="mt-1 text-[15px] font-semibold text-[#F4F3EF] tabular-nums">
                {SHOP_INFO.googleRating} / 5 stars
              </p>
              <p className="text-[12px] text-[#B8BDC7] tabular-nums">
                {SHOP_INFO.googleReviewCount} verified reviews
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
