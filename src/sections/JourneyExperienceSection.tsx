import { useState } from 'react';
import { usePortfolioContent } from '../context/PortfolioContentContext';
import { EditorialReveal, SectionHeader } from '../components/EditorialPrimitives';

/**
 * Renders one seamless S-curve road segment inside a dedicated center column so
 * milestone pins stay mathematically locked to each experience stop at every height
 * (even when users edit text inside the live preview editor).
 */
function RoadSegment({
  side,
  isFirst,
  isLast,
  isActive,
}: {
  side: 'left' | 'right';
  isFirst: boolean;
  isLast: boolean;
  isActive: boolean;
}) {
  // Center lane coordinate space: 140w x 100h stretched vertically per row
  // Every segment starts/ends at x=70 so adjacent rows join invisibly into one continuous winding road.
  const pinX = side === 'left' ? 32 : 108;
  const startY = isFirst ? 10 : 0;
  const endY = isLast ? 94 : 100;

  const d = `M 70 ${startY} C 70 ${22}, ${pinX} ${28}, ${pinX} 50 C ${pinX} ${72}, 70 ${78}, 70 ${endY}`;

  return (
    <div className="hidden lg:block relative w-full h-full min-h-[180px]" aria-hidden="true">
      <svg
        viewBox="0 0 140 100"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
      >
        {/* Outer soft champagne curb border */}
        <path
          d={d}
          fill="none"
          stroke="#C5A46D"
          strokeOpacity="0.2"
          strokeWidth="38"
          strokeLinecap={isFirst || isLast ? 'round' : 'butt'}
          vectorEffect="non-scaling-stroke"
        />
        {/* Main dark plum-burgundy winding road surface */}
        <path
          d={d}
          fill="none"
          stroke="#391A28"
          strokeWidth="34"
          strokeLinecap={isFirst || isLast ? 'round' : 'butt'}
          vectorEffect="non-scaling-stroke"
        />
        {/* Fine gold road centerline dashes */}
        <path
          d={d}
          fill="none"
          stroke="#DFC89D"
          strokeOpacity={isActive ? '0.9' : '0.45'}
          strokeWidth="1.6"
          strokeDasharray="6 8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="transition-all duration-300"
        />
      </svg>

      {/* Milestone Pin aligned precisely at the apex of each curve bend */}
      <div
        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center"
        style={{ left: side === 'left' ? `${(32 / 140) * 100}%` : `${(108 / 140) * 100}%` }}
      >
        <span
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
            isActive
              ? 'border-[#DFC89D] bg-[#C5A46D] scale-115 shadow-[0_0_20px_rgba(223,200,157,0.5)]'
              : 'border-[#C5A46D]/80 bg-[#291923]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isActive ? 'bg-[#291923]' : 'bg-[#DFC89D]'
            }`}
          />
        </span>
      </div>
    </div>
  );
}

export function JourneyExperienceSection() {
  const { content } = usePortfolioContent();
  const [activeRoleIdx, setActiveRoleIdx] = useState<number>(0);

  return (
    <section
      id="journey"
      className="surface-plum-gradient text-[#F7F1E9] py-16 sm:py-20 relative overflow-hidden"
    >
      <div className="editorial-container relative z-10">
        {/* Clean Editorial Heading */}
        <div className="max-w-[680px]">
          <EditorialReveal>
            <SectionHeader
              number="04"
              label="Professional Experience"
              title="Experience Built Across Technology & Business."
              tone="dark"
            />
            <p className="mt-4 text-[14.5px] sm:text-[15px] leading-[1.68] text-[#E6DDD1]/85 max-w-[54ch]">
              A chronological roadmap progressing from hands-on software engineering to leading IT
              operations, ERP product enhancements, and cross-functional delivery.
            </p>
          </EditorialReveal>
        </div>

        {/* Winding S-Curve Experience Roadmap */}
        <div className="mt-12 relative">
          {/* Mobile vertical subtle road line */}
          <div
            className="lg:hidden absolute left-[11px] top-4 bottom-8 w-[18px] rounded-full bg-[#391A28] border border-[#C5A46D]/20 flex justify-center"
            aria-hidden="true"
          >
            <div className="h-full border-l border-dashed border-[#DFC89D]/45" />
          </div>

          <div className="flex flex-col">
            {content.experiences.map((exp, idx) => {
              const side: 'left' | 'right' = idx % 2 === 0 ? 'left' : 'right';
              const isFirst = idx === 0;
              const isLast = idx === content.experiences.length - 1;
              const isActive = activeRoleIdx === idx;
              const isCurrent = idx === 0;
              const isSameCompanyAsPrev =
                idx > 0 && content.experiences[idx - 1].company === exp.company;

              const textBlock = (
                <article
                  onMouseEnter={() => setActiveRoleIdx(idx)}
                  onFocus={() => setActiveRoleIdx(idx)}
                  tabIndex={0}
                  className={`py-5 lg:py-6 outline-none transition-opacity duration-200 ${
                    side === 'left' ? 'lg:text-right lg:pr-3' : 'lg:text-left lg:pl-3'
                  } ${isActive ? 'opacity-100' : 'opacity-85 hover:opacity-100'}`}
                >
                  <div
                    className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 ${
                      side === 'left' ? 'lg:justify-end' : 'lg:justify-start'
                    }`}
                  >
                    <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#DFC89D] tabular-nums">
                      {exp.period}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] tracking-[0.16em] uppercase text-[#C5A46D]">
                        · Current Role
                      </span>
                    )}
                    {isSameCompanyAsPrev && (
                      <span className="text-[10px] tracking-[0.14em] uppercase text-[#B7A99B]">
                        · Earlier Role
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 font-serif text-[25px] sm:text-[28px] leading-[1.14] text-[#F7F1E9] font-normal">
                    {exp.role}
                  </h3>
                  <p className="mt-0.5 text-[13.5px] font-medium text-[#C5A46D]">{exp.company}</p>

                  <ul
                    className={`mt-3 space-y-1.5 text-[13px] leading-[1.6] text-[#E6DDD1]/88 ${
                      side === 'left' ? 'lg:items-end' : 'lg:items-start'
                    }`}
                  >
                    {exp.highlights.map((h) => (
                      <li
                        key={h}
                        className={`flex items-start gap-2.5 ${
                          side === 'left' ? 'lg:flex-row-reverse' : ''
                        }`}
                      >
                        <span
                          className="mt-[8px] w-1 h-1 rounded-full bg-[#C5A46D] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  {exp.technologies && exp.technologies.length > 0 && (
                    <p className="mt-2.5 text-[11px] tracking-[0.06em] text-[#B7A99B]">
                      {exp.technologies.join('  ·  ')}
                    </p>
                  )}
                </article>
              );

              return (
                <div
                  key={exp.id}
                  className="relative grid grid-cols-1 lg:grid-cols-[1fr_140px_1fr] items-stretch pl-12 lg:pl-0"
                >
                  {/* Mobile milestone dot */}
                  <span
                    className={`lg:hidden absolute left-[10px] top-7 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isActive ? 'border-[#DFC89D] bg-[#C5A46D]' : 'border-[#C5A46D]/75 bg-[#291923]'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive ? 'bg-[#291923]' : 'bg-[#DFC89D]'
                      }`}
                    />
                  </span>

                  {/* Left Column */}
                  <div className="hidden lg:flex flex-col justify-center">
                    {side === 'left' ? textBlock : null}
                  </div>

                  {/* Center Curvy Road Lane */}
                  <RoadSegment
                    side={side}
                    isFirst={isFirst}
                    isLast={isLast}
                    isActive={isActive}
                  />

                  {/* Right Column (also renders content on mobile) */}
                  <div className="flex flex-col justify-center">
                    <div className="lg:hidden">{textBlock}</div>
                    <div className="hidden lg:block">{side === 'right' ? textBlock : null}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Starting Foundation Anchor at the base of the winding road */}
          <div className="mt-3 pl-12 lg:pl-0 lg:text-center">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#C5A46D]/60 mb-2 lg:mx-auto lg:block" aria-hidden="true" />
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#C5A46D]">
              2018 – 2022 · Foundation
            </p>
            <p className="mt-0.5 font-serif text-[20px] text-[#E6DDD1]">
              Bachelor of Engineering in Computer Engineering
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
