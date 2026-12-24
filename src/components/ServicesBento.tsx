import { useState } from 'react';
import { ArrowRight, Phone } from 'lucide-react';
import { SHOP_INFO, ServiceId, TIRE_CATEGORIES } from '../data/shop';
import { SafeImage } from './SafeImage';

interface ServicesBentoProps {
  onSelectService: (service: ServiceId, presetSize?: string) => void;
}

export function ServicesBento({ onSelectService }: ServicesBentoProps) {
  const [activeCategory, setActiveCategory] = useState<string>('passenger');
  const currentCategory =
    TIRE_CATEGORIES.find((c) => c.id === activeCategory) ?? TIRE_CATEGORIES[0];

  return (
    <section id="services" className="py-20 sm:py-28 border-b border-white/[0.08] bg-[#101216]">
      <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="text-[13px] font-medium text-[#C9A96E] mb-2">Shop Capabilities</p>
            <h2
              className="font-display text-[clamp(2.25rem,3.8vw,3.35rem)] font-bold leading-[1.03] text-[#F4F3EF]"
              style={{ textWrap: 'balance' }}
            >
              Everyday tire care and bespoke wheel fitment.
            </h2>
          </div>
          <p className="text-[15px] leading-[1.6] text-[#9EA3AE] max-w-[44ch]">
            Straightforward pricing and fast bay turnaround whether you need a quick puncture patch
            or a complete set of forged wheels and tires.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 01. New & Used Tires */}
          <article className="lg:col-span-2 rounded-xl bg-[#131519] border border-white/[0.09] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[360px]">
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="pb-4 border-b border-white/[0.09]">
                  <p className="font-mono text-[12px] text-[#C9A96E] mb-1 tabular-nums">01.</p>
                  <h3 className="font-display text-[30px] sm:text-[34px] font-bold leading-none text-[#F4F3EF]">
                    New &amp; Used Tires
                  </h3>
                  <p className="mt-2 text-[13px] text-[#9EA3AE]">
                    Single replacements <span aria-hidden="true">·</span> Matched pairs{' '}
                    <span aria-hidden="true">·</span> Full sets
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Tire categories"
                  className="mt-5 inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0B0C0E] border border-white/[0.08]"
                >
                  {TIRE_CATEGORIES.map((category) => {
                    const selected = category.id === activeCategory;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveCategory(category.id)}
                        className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                          selected
                            ? 'bg-[#C9A96E] text-[#0B0C0E] font-semibold'
                            : 'text-[#A9AEB9] hover:text-[#F4F3EF]'
                        }`}
                      >
                        {category.label}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-5 text-[15px] leading-[1.6] text-[#D7DBE3] max-w-[46ch]">
                  {currentCategory.summary}
                </p>

                <p className="mt-3 font-mono text-[13px] text-[#C9A96E] tabular-nums">
                  {currentCategory.examples}
                </p>
              </div>

              <div className="mt-7 pt-5 border-t border-white/[0.09] flex flex-wrap items-center justify-between gap-4">
                <p className="text-[12px] text-[#9EA3AE]">
                  Acima lease-to-own available on full sets.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectService('tires', currentCategory.typicalSize)}
                  className="inline-flex items-center gap-2 bg-[#F4F3EF] hover:bg-white text-[#0B0C0E] text-[13px] font-semibold px-4 py-2.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                >
                  Check {currentCategory.label} Stock
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="md:col-span-5 min-h-[240px] md:min-h-full bg-[#0B0C0E] overflow-hidden">
              <SafeImage
                src={SHOP_INFO.images.luxuryTruck}
                alt="Matte black truck showcasing satin bronze off-road wheel and all-terrain tire"
                fallbackLabel="New & Used Tires"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </article>

          {/* 03. Flat Repair & Patches */}
          <article className="rounded-xl bg-[#131519] border border-white/[0.09] overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#0B0C0E] overflow-hidden">
              <SafeImage
                src={SHOP_INFO.images.flatRepair}
                alt="Technician inspecting tire pressure and tread condition with an analog gauge"
                fallbackLabel="Flat Repair & Patch Inspection"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="font-mono text-[12px] text-[#C9A96E] mb-1 tabular-nums">03.</p>
                <h3 className="font-display text-[26px] font-bold text-[#F4F3EF]">
                  Flat Repair &amp; Patches
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[#9EA3AE]">
                  Fast puncture inspections, internal patching, leaking valve stems, and spare tire
                  mounting to get you safely back on the road.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectService('repair')}
                className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#C9A96E] hover:text-[#D8BA80] self-start cursor-pointer min-h-[36px]"
              >
                Request repair quote
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* 04. Mounting & Balancing */}
          <article className="rounded-xl bg-[#131519] border border-white/[0.09] overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#0B0C0E] overflow-hidden">
              <SafeImage
                src={SHOP_INFO.images.luxuryCaliper}
                alt="Macro detail of brushed gunmetal forged wheel spokes and bronze brake caliper"
                fallbackLabel="Mounting & Balancing"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="font-mono text-[12px] text-[#C9A96E] mb-1 tabular-nums">04.</p>
                <h3 className="font-display text-[26px] font-bold text-[#F4F3EF]">
                  Mounting &amp; Balancing
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.6] text-[#9EA3AE]">
                  Careful bead seating, computer spin balancing, lug torque verification, and
                  tire rotations for smooth highway driving and longer tread life.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectService('balance')}
                className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#C9A96E] hover:text-[#D8BA80] self-start cursor-pointer min-h-[36px]"
              >
                Book mounting &amp; balance
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* 02. Custom Wheels & Rims */}
          <article className="lg:col-span-2 rounded-xl bg-[#131519] border border-white/[0.09] overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 min-h-[250px] md:min-h-full bg-[#0B0C0E] overflow-hidden">
              <SafeImage
                src={SHOP_INFO.images.wheelsWall}
                alt="Minimalist showroom wall showcasing matte black, satin bronze, and gunmetal alloy wheels"
                fallbackLabel="Custom Wheels & Rims"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="font-mono text-[12px] text-[#C9A96E] mb-1 tabular-nums">02.</p>
                <h3 className="font-display text-[30px] font-bold leading-[1.06] text-[#F4F3EF]">
                  Custom Wheels &amp; Rims
                </h3>
                <p className="mt-3 text-[14px] leading-[1.6] text-[#9EA3AE]">
                  Elevate stance and clearance for your car, SUV, or truck. Every order is checked
                  for bolt pattern, offset, hub bore, and brake caliper fitment.
                </p>
                <div className="mt-5 pt-4 border-t border-white/[0.09] space-y-2 text-[13px] text-[#D7DBE3]">
                  <p>Matte black, satin bronze &amp; machined finishes</p>
                  <p>Vision, off-road &amp; OEM replacement wheels</p>
                  <p>Complete mounted wheel-and-tire packages</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectService('wheels')}
                className="mt-6 inline-flex items-center justify-center gap-2 bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[13px] font-semibold px-4 py-2.5 rounded-md transition-colors self-start whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                Ask About Wheel Fitment
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[14px] text-[#9EA3AE]">
          <p>
            Need <strong className="font-semibold text-[#F4F3EF]">direct TPMS programming</strong>,{' '}
            <strong className="font-semibold text-[#F4F3EF]">alignment confirmation</strong>, or{' '}
            <strong className="font-semibold text-[#F4F3EF]">Acima leasing details</strong>? Call
            the counter directly before driving in.
          </p>
          <a
            href={SHOP_INFO.phoneHref}
            className="inline-flex items-center gap-1.5 font-semibold text-[#F4F3EF] hover:text-[#C9A96E] whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="h-4 w-4 text-[#C9A96E]" aria-hidden="true" />
            {SHOP_INFO.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
