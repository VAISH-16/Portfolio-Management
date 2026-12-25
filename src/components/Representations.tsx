/**
 * Minimal, open editorial schematics tailored to Product Management,
 * Enterprise Technology Systems, and Vaishnavi Salunkhe's career domains.
 * Uses hairline typography and clean spacing instead of boxed card clutter.
 */

const LIFECYCLE_STEPS = [
  { step: '01', title: 'Discovery' },
  { step: '02', title: 'Prioritise' },
  { step: '03', title: 'Architect' },
  { step: '04', title: 'Coordinate' },
  { step: '05', title: 'Release' },
  { step: '06', title: 'Outcome' },
];

export function ProductDeliveryLifecycle({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-full pt-4 border-t border-[#481C2B]/14 ${className}`}
      role="region"
      aria-label="Product and IT delivery lifecycle from Discovery to Outcome"
    >
      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A5D31] mb-2.5">
        Delivery Flow
      </p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[14px] text-[#291923]">
        {LIFECYCLE_STEPS.map((item, i) => (
          <div key={item.step} className="inline-flex items-center gap-3 whitespace-nowrap">
            <span className="font-serif text-[19px] leading-none text-[#291923]">
              <span className="text-[11px] font-sans text-[#7A5D31] tracking-[0.08em] mr-1.5 tabular-nums">
                {item.step}
              </span>
              {item.title}
            </span>
            {i < LIFECYCLE_STEPS.length - 1 && (
              <span className="text-[#C5A46D] text-xs" aria-hidden="true">
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const EXPERIENCE_DOMAINS = [
  {
    title: 'Enterprise ERP',
    detail: 'Operations · Inventory · Accounting',
  },
  {
    title: 'Healthcare CRM',
    detail: 'SaaS · Web · Android & iOS',
  },
  {
    title: 'IoT Telemetry',
    detail: 'Fleet · Mining Automation',
  },
];

export function DomainEcosystemDiagram({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-full ${className}`}
      role="region"
      aria-label="Core industry domains: Enterprise ERP, Healthcare CRM, and IoT Telemetry"
    >
      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A5D31] mb-2">
        Domains
      </p>
      <div className="divide-y divide-[#481C2B]/12 border-t border-b border-[#481C2B]/12">
        {EXPERIENCE_DOMAINS.map((domain) => (
          <div
            key={domain.title}
            className="py-2.5 flex items-baseline justify-between gap-4 flex-wrap"
          >
            <span className="font-serif text-[19px] text-[#291923] leading-snug">
              {domain.title}
            </span>
            <span className="text-[11px] text-[#5B454F]">{domain.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface HorizonProps {
  activeIndex: number;
  onSelect: (index: number) => void;
}

const HORIZON_NODES = [
  { year: '2018–22', label: 'B.E. Comp. Eng.', stage: 0 },
  { year: '2022–23', label: 'IoT & Telemetry', stage: 1 },
  { year: '2023–24', label: 'Healthcare CRM', stage: 1 },
  { year: '2024–26', label: 'SaaS ERP Dev', stage: 2 },
  { year: '2026+', label: 'IT Dept. Head', stage: 3 },
];

export function CareerHorizonRail({ activeIndex, onSelect }: HorizonProps) {
  return (
    <div className="w-full py-1 overflow-x-auto">
      <div className="relative grid grid-cols-5 min-w-[520px] gap-2">
        <div
          className="absolute left-[10%] right-[10%] top-[8px] h-px bg-[#C5A46D]/25"
          aria-hidden="true"
        />
        {HORIZON_NODES.map((node) => {
          const isCurrent = activeIndex === node.stage;

          return (
            <button
              key={node.year}
              type="button"
              onClick={() => onSelect(node.stage)}
              className="relative z-10 flex flex-col items-center gap-1.5 group cursor-pointer focus:outline-none px-1"
            >
              <span
                className={`w-[15px] h-[15px] rounded-full border transition-all duration-200 ${
                  isCurrent
                    ? 'border-[#DFC89D] bg-[#C5A46D]'
                    : 'border-[#C5A46D]/50 bg-[#291923] group-hover:border-[#DFC89D]'
                }`}
              />
              <span
                className={`text-[11px] font-semibold tracking-[0.12em] tabular-nums transition-colors whitespace-nowrap ${
                  isCurrent ? 'text-[#DFC89D]' : 'text-[#B7A99B] group-hover:text-[#F7F1E9]'
                }`}
              >
                {node.year}
              </span>
              <span className="text-[11px] text-[#E6DDD1]/80 whitespace-nowrap">
                {node.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
