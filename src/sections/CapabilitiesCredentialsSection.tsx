import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolioContent } from '../context/PortfolioContentContext';
import { CapabilitiesSculpture3D } from '../three/CapabilitiesSculpture3D';
import { DomainEcosystemDiagram } from '../components/Representations';
import { EditorialImage } from '../components/EditorialImage';
import { EditorialReveal, LazySceneMount, SectionHeader } from '../components/EditorialPrimitives';

const MODEL_CAPTIONS: Record<string, string> = {
  product: 'Roadmap Gantt Model',
  project: 'Milestone Gate Model',
  technology: 'Modular ERP Model',
  technical: 'Stack Layer Model',
  leadership: 'Aligned Team Model',
};

export function CapabilitiesCredentialsSection() {
  const { content } = usePortfolioContent();
  const [selectedId, setSelectedId] = useState<string>('product');

  return (
    <section
      id="capabilities"
      className="surface-ivory-gradient text-[#291923] py-14 sm:py-16 lg:py-20"
    >
      <div className="editorial-container space-y-12">
        <EditorialReveal>
          <SectionHeader
            number="05"
            label="Capabilities, Education & Direction"
            title="Where My Strengths Come Together."
            tone="light"
          />
        </EditorialReveal>

        {/* Open layout: Floating 3D model + hairline domain list | open 2-col capability matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 flex flex-col gap-5">
            <div className="w-full h-[250px] sm:h-[270px]">
              <LazySceneMount className="w-full h-full">
                <CapabilitiesSculpture3D selectedId={selectedId} className="w-full h-full" />
              </LazySceneMount>
            </div>
            <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#7A5D31] text-center -mt-2">
              {MODEL_CAPTIONS[selectedId] ?? MODEL_CAPTIONS.product}
            </p>
            <DomainEcosystemDiagram />
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7">
            {content.capabilityGroups.map((grp, idx) => {
              const isSelected = selectedId === grp.id;
              const isWide = idx === content.capabilityGroups.length - 1;
              return (
                <article
                  key={grp.id}
                  onMouseEnter={() => setSelectedId(grp.id)}
                  onFocus={() => setSelectedId(grp.id)}
                  onClick={() => setSelectedId(grp.id)}
                  tabIndex={0}
                  className={`pt-4 border-t transition-colors cursor-pointer outline-none ${
                    isWide ? 'sm:col-span-2' : ''
                  } ${
                    isSelected
                      ? 'border-[#481C2B]'
                      : 'border-[#481C2B]/18 hover:border-[#9B7C4B]'
                  }`}
                >
                  <h3 className="font-serif text-[23px] leading-tight text-[#291923]">
                    {grp.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-[1.55] text-[#4C3B43]">
                    {grp.summary}
                  </p>
                  <p className="mt-2.5 text-[12.5px] font-medium leading-[1.65] text-[#291923]">
                    {grp.items.join('  ·  ')}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Open Education columns + clean Next Chapter photo pairing */}
        <div className="pt-10 border-t border-[#481C2B]/14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {content.education.map((edu, idx) => (
            <article key={`${edu.degree}-${idx}`} className="lg:col-span-4 space-y-1.5">
              <p className="text-[10.5px] tracking-[0.16em] uppercase text-[#7A5D31] tabular-nums">
                {edu.period}
                {edu.detail ? `  ·  ${edu.detail}` : ''}
              </p>
              <h4 className="font-serif text-[23px] leading-tight text-[#291923]">
                {edu.degree} — {edu.specialization}
              </h4>
              <p className="text-[12.5px] font-medium text-[#481C2B]">{edu.institution}</p>
              <p className="text-[12.5px] text-[#4C3B43] leading-relaxed pt-1">
                {edu.perspective}
              </p>
            </article>
          ))}

          <div className="lg:col-span-4 space-y-3">
            <EditorialImage
              src={content.images.architectureLight}
              alt={`${content.profile.name} presenting a modular ERP workflow architecture on screen`}
              aspectClass="aspect-[16/9]"
              imgClassName="object-cover object-top"
              fallbackLabel="Modular Enterprise Systems"
              loading="lazy"
            />
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A5D31]">
                The Next Chapter
              </p>
              <p className="text-[12.5px] leading-[1.6] text-[#382A31]">
                {content.focusAreas.join('  ·  ')}
              </p>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#481C2B] hover:text-[#7A5D31] transition-colors"
              >
                <span>Start a Conversation</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
