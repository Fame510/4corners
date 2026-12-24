import { ArrowUpRight } from 'lucide-react';
import { SHOP_INFO, VERIFIED_GOOGLE_QUOTES } from '../data/shop';

export function Reputation() {
  return (
    <section id="reviews" className="py-20 sm:py-28 border-b border-white/[0.08] bg-[#101216]">
      <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Ratings summary */}
          <div className="lg:col-span-5">
            <p className="text-[13px] font-medium text-[#C9A96E] mb-2">Verified Reputation</p>
            <h2
              className="font-display text-[clamp(2.25rem,3.8vw,3.35rem)] font-bold leading-[1.03] text-[#F4F3EF]"
              style={{ textWrap: 'balance' }}
            >
              Rated {SHOP_INFO.googleRating} stars by Lake Elsinore drivers.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[#9EA3AE] max-w-[44ch]">
              Consistent feedback across Google Maps, Yelp, and CARFAX reflects honest work,
              welcoming service, and fair everyday pricing.
            </p>

            <div className="mt-8 border border-white/[0.09] rounded-xl bg-[#131519] divide-y divide-white/[0.08]">
              <div className="p-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#F4F3EF]">Google Maps</p>
                  <p className="text-[13px] text-[#9EA3AE] tabular-nums">
                    {SHOP_INFO.googleReviewCount} public customer reviews
                  </p>
                </div>
                <p className="font-display text-[36px] font-bold leading-none text-[#C9A96E] tabular-nums">
                  {SHOP_INFO.googleRating}
                  <span className="text-[18px] font-semibold text-[#9EA3AE]">/5</span>
                </p>
              </div>

              <div className="p-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#F4F3EF]">Yelp</p>
                  <p className="text-[13px] text-[#9EA3AE]">Lake Elsinore local listing</p>
                </div>
                <a
                  href={SHOP_INFO.yelpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#F4F3EF] hover:text-[#C9A96E]"
                >
                  View Listing
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="p-5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[14px] font-semibold text-[#F4F3EF]">CARFAX Service Network</p>
                  <p className="text-[13px] text-[#9EA3AE]">Recorded tire &amp; rotation history</p>
                </div>
                <p className="text-[13px] font-semibold text-[#F4F3EF]">Participating Shop</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <a
                href={SHOP_INFO.googleShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#C9A96E] hover:text-[#D8BA80] underline underline-offset-4"
              >
                Read all {SHOP_INFO.googleReviewCount} Google reviews
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SHOP_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#F4F3EF] hover:text-[#C9A96E] underline underline-offset-4"
              >
                {SHOP_INFO.instagramHandle}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Verbatim Google Maps review quotes */}
          <div className="lg:col-span-7 space-y-5">
            {VERIFIED_GOOGLE_QUOTES.map((item) => (
              <blockquote
                key={item.index}
                className="rounded-xl bg-[#131519] border border-white/[0.09] p-7 sm:p-8"
              >
                <p className="font-mono text-[12px] text-[#C9A96E] mb-3 tabular-nums">
                  {item.index}.
                </p>
                <p className="font-display text-[26px] sm:text-[30px] font-semibold leading-[1.18] text-[#F4F3EF]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-4 text-[13px] text-[#9EA3AE]">{item.source}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
