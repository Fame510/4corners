import { FormEvent, useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, MapPin, Phone, Trash2 } from 'lucide-react';
import { ServiceId, SHOP_INFO } from '../data/shop';

interface VisitAndQuoteProps {
  selectedService: ServiceId;
  prefilledSize: string;
  onServiceChange: (service: ServiceId) => void;
  onSizeChange: (size: string) => void;
}

interface SavedInquiry {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  service: ServiceId;
  condition: string;
  vehicle: string;
  tireSize: string;
  notes: string;
}

const SERVICE_LABELS: Record<ServiceId, string> = {
  tires: 'New & Used Tires',
  wheels: 'Custom Wheels & Rims',
  repair: 'Flat Repair & Patch',
  balance: 'Mounting, Balancing & Rotation',
};

const INQUIRIES_STORAGE_KEY = 'four_corners_quote_inquiries_v1';

export function VisitAndQuote({
  selectedService,
  prefilledSize,
  onServiceChange,
  onSizeChange,
}: VisitAndQuoteProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [condition, setCondition] = useState<'new' | 'used' | 'repair' | 'unsure'>('new');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [latestSummary, setLatestSummary] = useState<SavedInquiry | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [savedList, setSavedList] = useState<SavedInquiry[]>(() => {
    try {
      const raw = window.localStorage.getItem(INQUIRIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(savedList));
    } catch {
      // ignore storage errors
    }
  }, [savedList]);

  const formatSummaryText = (item: SavedInquiry) =>
    [
      '4 Corners Wheels & Tires — Quote Request',
      `Name: ${item.name}`,
      `Callback / Contact: ${item.contact}`,
      `Service: ${SERVICE_LABELS[item.service]}`,
      `Preference: ${item.condition}`,
      item.vehicle ? `Vehicle: ${item.vehicle}` : null,
      item.tireSize ? `Tire Size: ${item.tireSize}` : null,
      item.notes ? `Notes: ${item.notes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();

    if (!trimmedName) {
      setError('Please enter your name so the shop knows who is calling.');
      return;
    }
    const phoneDigits = trimmedContact.replace(/\D/g, '');
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedContact);
    if (phoneDigits.length < 7 && !isValidEmail) {
      setError('Please enter a valid phone number or email address.');
      return;
    }

    setError(null);
    const entry: SavedInquiry = {
      id: `${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
      name: trimmedName,
      contact: trimmedContact,
      service: selectedService,
      condition,
      vehicle: vehicle.trim(),
      tireSize: prefilledSize.trim().toUpperCase(),
      notes: notes.trim(),
    };

    setLatestSummary(entry);
    setSavedList((prev) => [entry, ...prev].slice(0, 5));
    setName('');
    setContact('');
    setVehicle('');
    setNotes('');
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_INFO.fullAddress);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleCopySummary = async (item: SavedInquiry) => {
    try {
      await navigator.clipboard.writeText(formatSummaryText(item));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const removeSaved = (id: string) => {
    setSavedList((prev) => prev.filter((item) => item.id !== id));
    if (latestSummary?.id === id) {
      setLatestSummary(null);
    }
  };

  return (
    <section id="visit" className="py-20 sm:py-28 bg-[#0B0C0E]">
      <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left column: Visit & Contact */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[13px] font-medium text-[#C9A96E] mb-2">Visit &amp; Contact</p>
              <h2
                className="font-display text-[clamp(2.25rem,3.8vw,3.35rem)] font-bold leading-[1.03] text-[#F4F3EF]"
                style={{ textWrap: 'balance' }}
              >
                Stop by Lakeshore Drive.
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#9EA3AE]">
                Located minutes off I-15 and Highway 74 in Lake Elsinore. Walk-ins are welcome seven
                days a week.
              </p>
            </div>

            <div className="rounded-xl bg-[#131519] border border-white/[0.09] p-6 space-y-5">
              <div>
                <p className="text-[12px] font-medium text-[#9EA3AE]">Street Address</p>
                <p className="mt-1 text-[18px] font-semibold text-[#F4F3EF]">{SHOP_INFO.street}</p>
                <p className="text-[14px] text-[#9EA3AE]">{SHOP_INFO.cityStateZip}</p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a
                    href={SHOP_INFO.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[13px] font-semibold px-4 py-2 rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Google Maps Directions
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-white/[0.15] bg-[#0B0C0E] hover:bg-[#1C2027] text-[13px] font-medium text-[#F4F3EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#C9A96E]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy address
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-5 border-t border-white/[0.08]">
                <p className="text-[12px] font-medium text-[#9EA3AE]">Direct Phone</p>
                <a
                  href={SHOP_INFO.phoneHref}
                  className="mt-1 inline-flex items-center gap-2 text-[22px] font-display font-bold text-[#F4F3EF] hover:text-[#C9A96E] transition-colors tabular-nums"
                >
                  <Phone className="h-4 w-4 text-[#C9A96E]" aria-hidden="true" />
                  {SHOP_INFO.phoneDisplay}
                </a>
              </div>

              <div className="pt-5 border-t border-white/[0.08] grid grid-cols-3 gap-3 text-[13px]">
                <div>
                  <p className="font-semibold text-[#F4F3EF]">Mon – Fri</p>
                  <p className="mt-0.5 text-[#9EA3AE] tabular-nums">7:30 – 5:30 PM</p>
                </div>
                <div>
                  <p className="font-semibold text-[#F4F3EF]">Saturday</p>
                  <p className="mt-0.5 text-[#9EA3AE] tabular-nums">7:45 – 3:00 PM</p>
                </div>
                <div>
                  <p className="font-semibold text-[#F4F3EF]">Sunday</p>
                  <p className="mt-0.5 text-[#9EA3AE] tabular-nums">8:00 – 2:00 PM</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.09] bg-[#131519] p-5">
              <p className="text-[13px] font-semibold text-[#F4F3EF]">
                Flexible lease-to-own options
              </p>
              <p className="mt-1 text-[13px] leading-[1.55] text-[#9EA3AE]">
                4 Corners Wheels &amp; Tires Inc. is listed with Acima Leasing. Ask our counter team
                about eligibility for full wheel and tire packages.
              </p>
            </div>
          </div>

          {/* Right column: Quote sheet builder */}
          <div id="quote" className="lg:col-span-7 scroll-mt-24">
            <div className="rounded-xl bg-[#131519] border border-white/[0.09] p-6 sm:p-8">
              <div className="pb-5 border-b border-white/[0.08]">
                <h3 className="font-display text-[30px] font-bold text-[#F4F3EF]">
                  Build a Quick Quote Sheet
                </h3>
                <p className="mt-1 text-[14px] text-[#9EA3AE]">
                  Save your vehicle and size details here, then copy or read them when calling{' '}
                  <a
                    href={SHOP_INFO.phoneHref}
                    className="font-semibold text-[#C9A96E] hover:text-[#D8BA80] tabular-nums"
                  >
                    {SHOP_INFO.phoneDisplay}
                  </a>{' '}
                  for live inventory and pricing.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-[13px] font-medium text-[#D7DBE3] block mb-1.5">
                      Your name
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full h-11 px-3.5 rounded-md bg-[#0B0C0E] border border-white/[0.12] text-[14px] text-[#F4F3EF] placeholder:text-[#6B707B]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-medium text-[#D7DBE3] block mb-1.5">
                      Phone or email
                    </span>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="(951) 555-0148"
                      className="w-full h-11 px-3.5 rounded-md bg-[#0B0C0E] border border-white/[0.12] text-[14px] text-[#F4F3EF] placeholder:text-[#6B707B]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-[13px] font-medium text-[#D7DBE3] block mb-1.5">
                      Service needed
                    </span>
                    <select
                      value={selectedService}
                      onChange={(e) => onServiceChange(e.target.value as ServiceId)}
                      className="w-full h-11 px-3 rounded-md bg-[#0B0C0E] border border-white/[0.12] text-[14px] text-[#F4F3EF]"
                    >
                      <option value="tires">New &amp; Used Tires</option>
                      <option value="wheels">Custom Wheels &amp; Rims</option>
                      <option value="repair">Flat Repair &amp; Patch</option>
                      <option value="balance">Mounting, Balancing &amp; Rotation</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-[13px] font-medium text-[#D7DBE3] block mb-1.5">
                      Tire size (optional)
                    </span>
                    <input
                      type="text"
                      value={prefilledSize}
                      onChange={(e) => onSizeChange(e.target.value)}
                      placeholder="e.g. 265/70R17"
                      className="w-full h-11 px-3.5 rounded-md bg-[#0B0C0E] border border-white/[0.12] text-[14px] font-mono text-[#F4F3EF] placeholder:text-[#6B707B] tabular-nums"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[13px] font-medium text-[#D7DBE3] block mb-1.5">
                    Vehicle year, make &amp; model
                  </span>
                  <input
                    type="text"
                    value={vehicle}
                    onChange={(e) => setVehicle(e.target.value)}
                    placeholder="e.g. 2022 Ford F-150 XLT 4WD"
                    className="w-full h-11 px-3.5 rounded-md bg-[#0B0C0E] border border-white/[0.12] text-[14px] text-[#F4F3EF] placeholder:text-[#6B707B]"
                  />
                </label>

                <div>
                  <span className="text-[13px] font-medium text-[#D7DBE3] block mb-2">
                    Option preference
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'new', label: 'New tires' },
                        { id: 'used', label: 'Used option' },
                        { id: 'repair', label: 'Patch / repair' },
                        { id: 'unsure', label: 'Not sure yet' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCondition(opt.id)}
                        className={`px-3 py-2.5 rounded-md border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap min-h-[40px] ${
                          condition === opt.id
                            ? 'bg-[#F4F3EF] border-[#F4F3EF] text-[#0B0C0E] font-semibold'
                            : 'bg-[#0B0C0E] border-white/[0.12] text-[#D7DBE3] hover:border-[#C9A96E]/60'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="text-[13px] font-medium text-[#D7DBE3] block mb-1.5">
                    Notes (optional)
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tell us how many tires, wheel finish preference, or flat-repair details."
                    className="w-full p-3.5 rounded-md bg-[#0B0C0E] border border-white/[0.12] text-[14px] text-[#F4F3EF] placeholder:text-[#6B707B] resize-y"
                  />
                </label>

                {error && (
                  <p role="alert" className="text-[13px] font-medium text-[#E58D82]">
                    {error}
                  </p>
                )}

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[14px] font-semibold px-6 py-3 rounded-md transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                  >
                    Prepare Quote Sheet
                  </button>
                  <a
                    href={SHOP_INFO.phoneHref}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md border border-white/[0.16] bg-[#0B0C0E] hover:bg-[#1C2027] text-[#F4F3EF] text-[14px] font-semibold transition-colors whitespace-nowrap tabular-nums min-h-[44px]"
                  >
                    <Phone className="h-4 w-4 text-[#C9A96E]" aria-hidden="true" />
                    Call Shop Now
                  </a>
                </div>
              </form>

              {latestSummary && (
                <div
                  role="status"
                  className="mt-6 rounded-lg border border-[#C9A96E]/40 bg-[#0B0C0E] p-5"
                >
                  <p className="text-[14px] font-semibold text-[#F4F3EF]">
                    Quote sheet saved on this device
                  </p>
                  <p className="mt-1 text-[13px] text-[#9EA3AE]">
                    This page does not transmit messages directly to the shop. Copy the summary
                    below or dial {SHOP_INFO.phoneDisplay} with these details ready.
                  </p>
                  <pre className="mt-3 p-3.5 rounded-md bg-[#131519] border border-white/[0.08] text-[12px] font-mono text-[#F4F3EF] whitespace-pre-wrap leading-[1.6]">
                    {formatSummaryText(latestSummary)}
                  </pre>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleCopySummary(latestSummary)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[13px] font-semibold transition-colors cursor-pointer min-h-[38px]"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Copied details
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Copy quote details
                        </>
                      )}
                    </button>
                    <a
                      href={SHOP_INFO.phoneHref}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-white/[0.15] bg-[#131519] hover:bg-[#1E222A] text-[#F4F3EF] text-[13px] font-semibold transition-colors tabular-nums min-h-[38px]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#C9A96E]" aria-hidden="true" />
                      Dial {SHOP_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>
              )}

              {savedList.length > 0 && (
                <div className="mt-6 pt-5 border-t border-white/[0.08]">
                  <p className="text-[12px] font-semibold text-[#9EA3AE] mb-3">
                    Saved quote sheets ({savedList.length})
                  </p>
                  <ul className="space-y-2">
                    {savedList.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-md bg-[#0B0C0E] border border-white/[0.08] text-[13px]"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#F4F3EF] truncate">
                            {SERVICE_LABELS[item.service]}
                            {item.tireSize ? ` · ${item.tireSize}` : ''}
                            {item.vehicle ? ` · ${item.vehicle}` : ''}
                          </p>
                          <p className="text-[12px] text-[#9EA3AE] tabular-nums">
                            {item.name} · {item.createdAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopySummary(item)}
                            aria-label={`Copy quote for ${item.name}`}
                            className="p-2 rounded hover:bg-[#1A1D23] text-[#9EA3AE] hover:text-[#F4F3EF] cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSaved(item.id)}
                            aria-label={`Remove quote for ${item.name}`}
                            className="p-2 rounded hover:bg-[#1A1D23] text-[#9EA3AE] hover:text-[#E58D82] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
