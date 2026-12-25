import { useState } from 'react';
import { usePortfolioContent } from '../context/PortfolioContentContext';
import { ThinkingConstellation } from '../three/ThinkingConstellation';
import { EditorialReveal, LazySceneMount, SectionHeader } from '../components/EditorialPrimitives';

const ARTIFACT_LABELS = [
  'Discovery Lens',
  'Outcome Bars',
  'Balance Beam',
  'Workflow Stack',
  'Iteration Loop',
];

export function ThinkingSection() {
  const { content } = usePortfolioContent();
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="thinking"
      className="surface-burgundy-gradient text-[#F7F1E9] py-14 sm:py-16 lg:py-20 relative overflow-hidden"
    >
      <div className="editorial-container relative z-10">
        <EditorialReveal>
          <SectionHeader
            number="03"
            label="The Way I Think"
            title={content.thinkingTitle}
            tone="dark"
          />
        </EditorialReveal>

        <div className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Open hairline principle list */}
          <div className="lg:col-span-7 divide-y divide-[#C5A46D]/20 border-t border-b border-[#C5A46D]/20">
            {content.thinkingPrinciples.map((principle, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={principle.number}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className="w-full text-left py-3.5 transition-opacity duration-200 flex items-start gap-5 cursor-pointer group"
                >
                  <span
                    className={`font-serif text-[20px] tabular-nums pt-0.5 transition-colors ${
                      isActive ? 'text-[#DFC89D]' : 'text-[#C5A46D]/50 group-hover:text-[#DFC89D]/80'
                    }`}
                  >
                    {principle.number}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-serif text-[23px] leading-tight transition-colors ${
                        isActive ? 'text-[#F7F1E9]' : 'text-[#E6DDD1]/75 group-hover:text-[#F7F1E9]'
                      }`}
                    >
                      {principle.title}
                    </h3>
                    <p
                      className={`mt-1 text-[13.5px] leading-[1.6] transition-colors ${
                        isActive ? 'text-[#E6DDD1]' : 'text-[#B7A99B]/80'
                      }`}
                    >
                      {principle.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Unboxed floating 3D sculpture */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full h-[290px] sm:h-[340px] max-w-[400px]">
              <LazySceneMount className="w-full h-full">
                <ThinkingConstellation activeIndex={activeIndex} className="w-full h-full" />
              </LazySceneMount>
            </div>
            <p className="mt-2 text-[11px] tracking-[0.18em] uppercase text-[#DFC89D]/90">
              {ARTIFACT_LABELS[activeIndex]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
