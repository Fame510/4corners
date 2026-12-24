import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { GALLERY_ITEMS, GalleryCategory, GalleryItem, SHOP_INFO } from '../data/shop';
import { SafeImage } from './SafeImage';

const FILTER_TABS: { id: GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All Photos' },
  { id: 'google', label: 'From Google Listing' },
  { id: 'wheels', label: 'Wheels & Builds' },
  { id: 'service', label: 'Service Bay' },
];

export function PhotoGallery() {
  const [filter, setFilter] = useState<GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleItems =
    filter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === filter);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((curr) => {
      if (curr === null) return null;
      return (curr - 1 + visibleItems.length) % visibleItems.length;
    });
  }, [visibleItems.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((curr) => {
      if (curr === null) return null;
      return (curr + 1) % visibleItems.length;
    });
  }, [visibleItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activePhoto: GalleryItem | null =
    lightboxIndex !== null && visibleItems[lightboxIndex]
      ? visibleItems[lightboxIndex]
      : null;

  return (
    <section id="gallery" className="py-20 sm:py-28 border-b border-white/[0.08] bg-[#0B0C0E]">
      <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <p className="text-[13px] font-medium text-[#C9A96E] mb-2">
              Shop &amp; Showroom Gallery
            </p>
            <h2
              className="font-display text-[clamp(2.25rem,3.8vw,3.35rem)] font-bold leading-[1.03] text-[#F4F3EF]"
              style={{ textWrap: 'balance' }}
            >
              Real photos from Lakeshore Drive &amp; finish inspiration.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Gallery filter"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#131519] border border-white/[0.08] self-start lg:self-auto"
          >
            {FILTER_TABS.map((tab) => {
              const selected = filter === tab.id;
              const count =
                tab.id === 'all'
                  ? GALLERY_ITEMS.length
                  : GALLERY_ITEMS.filter((i) => i.category === tab.id).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setFilter(tab.id);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                    selected
                      ? 'bg-[#C9A96E] text-[#0B0C0E] font-semibold'
                      : 'text-[#AEB3BE] hover:text-[#F4F3EF]'
                  }`}
                >
                  {tab.label}
                  <span
                    className={`ml-1.5 text-[12px] tabular-nums ${
                      selected ? 'text-[#0B0C0E]/75' : 'text-[#6F7582]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated responsive gallery grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative text-left rounded-xl overflow-hidden bg-[#131519] border border-white/[0.08] hover:border-[#C9A96E]/55 transition-colors cursor-pointer flex flex-col"
            >
              <div
                className={`relative w-full overflow-hidden bg-[#181B20] ${
                  item.aspect === 'portrait' ? 'aspect-[4/5]' : 'aspect-[4/3]'
                }`}
              >
                <SafeImage
                  src={item.src}
                  alt={item.caption}
                  fallbackLabel={item.title}
                  className={`w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                    item.isGoogleReal ? 'contrast-[1.04] saturate-[0.94]' : ''
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0B0C0E]/70 border border-white/15 flex items-center justify-center text-[#F4F3EF] opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[11px] font-medium text-[#C9A96E] mb-1">
                    {item.sourceLabel}
                  </p>
                  <h3 className="font-display text-[20px] font-bold leading-tight text-[#F4F3EF]">
                    {item.title}
                  </h3>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-[#9EA3AE]">
          <p>
            Four photos above are pulled directly from the{' '}
            <span className="text-[#F4F3EF] font-medium">
              4 Corners Wheels &amp; Tires Inc. Google Maps listing
            </span>
            ; studio showcase shots illustrate wheel finishes and bay services.
          </p>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <a
              href={SHOP_INFO.googleShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#C9A96E] hover:text-[#D8BA80] whitespace-nowrap"
            >
              More on Google
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={SHOP_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#F4F3EF] hover:text-[#C9A96E] whitespace-nowrap"
            >
              {SHOP_INFO.instagramHandle}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Full-screen keyboard-accessible Lightbox */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-[#050608]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[1040px] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-[#C9A96E]">
                  {activePhoto.sourceLabel} <span aria-hidden="true" className="text-white/30 mx-1">·</span>{' '}
                  <span className="tabular-nums text-[#9EA3AE]">
                    {lightboxIndex + 1} / {visibleItems.length}
                  </span>
                </p>
                <h3 className="font-display text-[26px] font-bold text-[#F4F3EF] leading-tight truncate">
                  {activePhoto.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo viewer"
                className="w-11 h-11 rounded-md border border-white/15 bg-[#131519] hover:bg-[#1E2128] text-[#F4F3EF] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-white/[0.1] bg-[#0B0C0E] flex items-center justify-center max-h-[72vh]">
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />

              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B0C0E]/80 hover:bg-[#0B0C0E] border border-white/20 text-[#F4F3EF] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B0C0E]/80 hover:bg-[#0B0C0E] border border-white/20 text-[#F4F3EF] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <p className="text-[14px] text-[#C7CBD4] max-w-[70ch]">{activePhoto.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
}
