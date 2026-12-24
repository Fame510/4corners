import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { CHECKLIST_ITEMS, getShopStatusPT, TIRE_PRESETS, WEEKLY_HOURS } from '../data/shop';

type GuideTab = 'decoder' | 'checklist' | 'hours';

interface TireGuideProps {
  onUseTireSize: (sizeCode: string) => void;
}

const CHECKLIST_STORAGE_KEY = 'four_corners_checklist_v1';

export function TireGuide({ onUseTireSize }: TireGuideProps) {
  const [activeTab, setActiveTab] = useState<GuideTab>('decoder');
  const [width, setWidth] = useState<number>(265);
  const [aspect, setAspect] = useState<number>(70);
  const [rim, setRim] = useState<number>(17);

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // ignore storage errors
    }
  }, [checkedIds]);

  const sizeCode = `${width}/${aspect}R${rim}`;
  const sidewallMm = width * (aspect / 100);
  const sidewallIn = sidewallMm / 25.4;
  const widthIn = width / 25.4;
  const overallDiameterIn = rim + sidewallIn * 2;
  const circumferenceIn = overallDiameterIn * Math.PI;
  const revsPerMile = 63360 / circumferenceIn;

  const outerRadius = 92;
  const ratio = Math.min(0.76, Math.max(0.46, rim / overallDiameterIn));
  const rimRadius = outerRadius * ratio;
  const status = getShopStatusPT();

  const toggleChecklistItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleCopyChecklist = async () => {
    const text = CHECKLIST_ITEMS.map(
      (item) => `${checkedIds.includes(item.id) ? '[x]' : '[ ]'} ${item.title}`,
    ).join('\n');
    try {
      await navigator.clipboard.writeText(
        `4 Corners Wheels & Tires — Quote Prep Checklist\n${text}\nCall: (951) 399-0002`,
      );
      setCopiedChecklist(true);
      setTimeout(() => setCopiedChecklist(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <section id="tire-guide" className="py-20 sm:py-28 border-b border-white/[0.08] bg-[#0B0C0E]">
      <div className="mx-auto max-w-[1340px] px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[13px] font-medium text-[#C9A96E] mb-2">Interactive Fitment Tool</p>
            <h2
              className="font-display text-[clamp(2.25rem,3.8vw,3.35rem)] font-bold leading-[1.03] text-[#F4F3EF]"
              style={{ textWrap: 'balance' }}
            >
              Decode your sidewall before you call.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Tire guide sections"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#131519] border border-white/[0.08] self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'decoder'}
              onClick={() => setActiveTab('decoder')}
              className={`px-4 py-2 rounded-md text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                activeTab === 'decoder'
                  ? 'bg-[#C9A96E] text-[#0B0C0E]'
                  : 'text-[#A9AEB9] hover:text-[#F4F3EF]'
              }`}
            >
              Tire Size Decoder
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'checklist'}
              onClick={() => setActiveTab('checklist')}
              className={`px-4 py-2 rounded-md text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                activeTab === 'checklist'
                  ? 'bg-[#C9A96E] text-[#0B0C0E]'
                  : 'text-[#A9AEB9] hover:text-[#F4F3EF]'
              }`}
            >
              Quote Checklist
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'hours'}
              onClick={() => setActiveTab('hours')}
              className={`px-4 py-2 rounded-md text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                activeTab === 'hours'
                  ? 'bg-[#C9A96E] text-[#0B0C0E]'
                  : 'text-[#A9AEB9] hover:text-[#F4F3EF]'
              }`}
            >
              Shop Hours
            </button>
          </div>
        </div>

        {activeTab === 'decoder' && (
          <div className="rounded-xl border border-white/[0.09] bg-[#131519] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-[13px] font-medium text-[#9EA3AE] mb-3">Popular sizes</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {TIRE_PRESETS.map((preset) => {
                  const active =
                    width === preset.width && aspect === preset.aspect && rim === preset.rim;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setWidth(preset.width);
                        setAspect(preset.aspect);
                        setRim(preset.rim);
                      }}
                      className={`px-3.5 py-2 rounded-md border text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                        active
                          ? 'bg-[#F4F3EF] border-[#F4F3EF] text-[#0B0C0E]'
                          : 'bg-[#0B0C0E] border-white/[0.1] text-[#F4F3EF] hover:border-[#C9A96E]/60'
                      }`}
                    >
                      <span className="font-mono tabular-nums font-medium">{preset.label}</span>
                      <span
                        className={`ml-2 text-[12px] ${
                          active ? 'text-[#0B0C0E]/70' : 'text-[#9EA3AE]'
                        }`}
                      >
                        {preset.vehicle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-4 mb-7">
                <label className="block">
                  <span className="text-[12px] font-medium text-[#9EA3AE] block mb-1.5">
                    Width (mm)
                  </span>
                  <select
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-md bg-[#0B0C0E] border border-white/[0.14] text-[15px] font-mono font-medium text-[#F4F3EF] tabular-nums"
                  >
                    {[185, 195, 205, 215, 225, 235, 245, 255, 265, 275, 285, 295, 305].map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[12px] font-medium text-[#9EA3AE] block mb-1.5">
                    Aspect ratio (%)
                  </span>
                  <select
                    value={aspect}
                    onChange={(e) => setAspect(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-md bg-[#0B0C0E] border border-white/[0.14] text-[15px] font-mono font-medium text-[#F4F3EF] tabular-nums"
                  >
                    {[35, 40, 45, 50, 55, 60, 65, 70, 75, 80].map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-[12px] font-medium text-[#9EA3AE] block mb-1.5">
                    Wheel diameter (in)
                  </span>
                  <select
                    value={rim}
                    onChange={(e) => setRim(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-md bg-[#0B0C0E] border border-white/[0.14] text-[15px] font-mono font-medium text-[#F4F3EF] tabular-nums"
                  >
                    {[14, 15, 16, 17, 18, 19, 20, 21, 22].map((r) => (
                      <option key={r} value={r}>
                        {r}"
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 border border-white/[0.09] rounded-lg bg-[#0B0C0E] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
                <div className="p-4">
                  <p className="text-[12px] text-[#9EA3AE]">Overall Diameter</p>
                  <p className="mt-1 font-mono text-[18px] font-medium text-[#F4F3EF] tabular-nums">
                    {overallDiameterIn.toFixed(1)}"
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[12px] text-[#9EA3AE]">Sidewall Height</p>
                  <p className="mt-1 font-mono text-[18px] font-medium text-[#F4F3EF] tabular-nums">
                    {sidewallIn.toFixed(1)}"
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[12px] text-[#9EA3AE]">Section Width</p>
                  <p className="mt-1 font-mono text-[18px] font-medium text-[#F4F3EF] tabular-nums">
                    {widthIn.toFixed(1)}"
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-[12px] text-[#9EA3AE]">Revs / Mile</p>
                  <p className="mt-1 font-mono text-[18px] font-medium text-[#F4F3EF] tabular-nums">
                    {Math.round(revsPerMile)}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p className="text-[13px] text-[#9EA3AE]">
                  Selected code:{' '}
                  <span className="font-mono font-medium text-[#C9A96E] tabular-nums">
                    {sizeCode}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => onUseTireSize(sizeCode)}
                  className="inline-flex items-center gap-2 bg-[#C9A96E] hover:bg-[#D8BA80] text-[#0B0C0E] text-[13px] font-semibold px-5 py-2.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
                >
                  Use {sizeCode} in Quote
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-6 sm:p-8">
              <svg
                viewBox="0 0 260 220"
                className="w-full max-w-[280px] h-auto"
                role="img"
                aria-label={`Proportional profile diagram for tire size ${sizeCode}`}
              >
                <line
                  x1="14"
                  y1={110 - outerRadius}
                  x2="246"
                  y2={110 - outerRadius}
                  stroke="rgba(255,255,255,0.12)"
                  strokeDasharray="3 3"
                />
                <line
                  x1="14"
                  y1={110 + outerRadius}
                  x2="246"
                  y2={110 + outerRadius}
                  stroke="rgba(255,255,255,0.12)"
                  strokeDasharray="3 3"
                />
                <line
                  x1="232"
                  y1={110 - outerRadius}
                  x2="232"
                  y2={110 + outerRadius}
                  stroke="#C9A96E"
                  strokeWidth="1.5"
                />
                <text
                  x="224"
                  y="114"
                  textAnchor="end"
                  fill="#C9A96E"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {overallDiameterIn.toFixed(1)}"
                </text>

                <circle cx="114" cy="110" r={outerRadius} fill="#1B1E24" />
                <circle
                  cx="114"
                  cy="110"
                  r={outerRadius - 5}
                  fill="none"
                  stroke="#323742"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />

                <circle
                  cx="114"
                  cy="110"
                  r={rimRadius}
                  fill="#2B2F38"
                  stroke="#C9A96E"
                  strokeWidth="1.75"
                />
                <circle cx="114" cy="110" r={rimRadius * 0.85} fill="#0F1115" />

                {[0, 72, 144, 216, 288].map((deg) => {
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const x2 = 114 + Math.cos(rad) * (rimRadius * 0.86);
                  const y2 = 110 + Math.sin(rad) * (rimRadius * 0.86);
                  return (
                    <line
                      key={deg}
                      x1="114"
                      y1="110"
                      x2={x2}
                      y2={y2}
                      stroke="#C9A96E"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  );
                })}

                <circle cx="114" cy="110" r={Math.max(10, rimRadius * 0.24)} fill="#181B20" />
                <circle cx="114" cy="110" r={4} fill="#F4F3EF" />

                <line
                  x1="114"
                  y1={110 - outerRadius}
                  x2="114"
                  y2={110 - rimRadius}
                  stroke="#F4F3EF"
                  strokeWidth="1.25"
                />
              </svg>

              <p className="mt-4 font-mono text-[22px] font-medium text-[#F4F3EF] tabular-nums">
                {sizeCode}
              </p>
              <p className="mt-1 text-[13px] text-[#9EA3AE] text-center">
                {width} mm wide <span aria-hidden="true">·</span> {aspect}% sidewall{' '}
                <span aria-hidden="true">·</span> {rim}-inch wheel
              </p>
            </div>
          </div>
        )}

        {activeTab === 'checklist' && (
          <div className="rounded-xl border border-white/[0.09] bg-[#131519] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <h3 className="font-display text-[26px] font-bold text-[#F4F3EF]">
                  What to have ready before calling
                </h3>
                <p className="mt-1 text-[14px] text-[#9EA3AE] tabular-nums">
                  {checkedIds.length} of {CHECKLIST_ITEMS.length} items checked
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyChecklist}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-white/[0.15] bg-[#0B0C0E] hover:bg-[#1C2027] text-[13px] font-semibold text-[#F4F3EF] transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {copiedChecklist ? (
                  <>
                    <Check className="h-4 w-4 text-[#C9A96E]" aria-hidden="true" />
                    Copied checklist
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy checklist
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleChecklistItem(item.id)}
                    className={`text-left p-4 rounded-lg border transition-colors flex items-start gap-3.5 cursor-pointer ${
                      checked
                        ? 'bg-[#0B0C0E] border-[#C9A96E]/60'
                        : 'bg-[#0B0C0E] border-white/[0.08] hover:border-white/25'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#C9A96E] border-[#C9A96E] text-[#0B0C0E]'
                          : 'border-white/25 bg-[#131519]'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </span>
                    <span>
                      <span
                        className={`block text-[15px] font-semibold ${
                          checked ? 'text-[#9EA3AE] line-through' : 'text-[#F4F3EF]'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="mt-1 block text-[13px] leading-[1.5] text-[#9EA3AE]">
                        {item.note}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'hours' && (
          <div className="rounded-xl border border-white/[0.09] bg-[#131519] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-[13px] font-medium text-[#9EA3AE]">
                Verified Google Maps hours (Pacific Time)
              </p>
              <p className="mt-2 font-display text-[40px] font-bold leading-none text-[#F4F3EF]">
                {status.headline}
              </p>
              <p className="mt-2 text-[15px] text-[#C9A96E] tabular-nums">{status.detail}</p>
              <p className="mt-5 text-[14px] leading-[1.6] text-[#9EA3AE]">
                Walk-ins are welcome daily for flat inspections, repairs, and tire checks. Holiday
                hours may differ — call ahead to confirm before arriving late.
              </p>
            </div>

            <div className="lg:col-span-7 rounded-lg border border-white/[0.08] bg-[#0B0C0E] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#181B21] border-b border-white/[0.08]">
                  <tr>
                    <th className="py-3 px-5 text-[12px] font-semibold text-[#9EA3AE]">Day</th>
                    <th className="py-3 px-5 text-[12px] font-semibold text-[#9EA3AE] text-right">
                      Hours
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {WEEKLY_HOURS.map((row) => {
                    const isToday = row.dayIndex === status.todayIndex;
                    return (
                      <tr key={row.day} className={isToday ? 'bg-[#C9A96E]/10' : ''}>
                        <td className="py-3.5 px-5 text-[14px] font-medium text-[#F4F3EF]">
                          {row.day}
                          {isToday && (
                            <span className="ml-2 text-[12px] font-semibold text-[#C9A96E]">
                              Today
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-[14px] font-mono text-[#F4F3EF] text-right tabular-nums">
                          {row.label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
