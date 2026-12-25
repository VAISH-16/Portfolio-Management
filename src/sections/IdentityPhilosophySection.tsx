import { usePortfolioContent } from '../context/PortfolioContentContext';
import { EditorialImage } from '../components/EditorialImage';
import { EditorialReveal, SectionHeader } from '../components/EditorialPrimitives';
import { ProductDeliveryLifecycle } from '../components/Representations';

export function IdentityPhilosophySection() {
  const { content } = usePortfolioContent();

  return (
    <section
      id="about"
      className="surface-ivory-gradient text-[#291923] py-14 sm:py-16 lg:py-20"
    >
      <div className="editorial-container space-y-12">
        <EditorialReveal>
          <SectionHeader
            number="02"
            label="Identity & Philosophy"
            title={content.story.sectionTitle}
            tone="light"
          />
        </EditorialReveal>

        {/* Row 1: Open Story + Roadmap Working Photo (no heavy card mat/borders) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-3.5 text-[15px] leading-[1.72] text-[#382A31]">
              {content.story.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <blockquote className="font-serif italic text-[22px] sm:text-[24px] leading-[1.3] text-[#481C2B]">
              &ldquo;{content.profile.differentiator}&rdquo;
            </blockquote>

            <ProductDeliveryLifecycle />
          </div>

          <figure className="lg:col-span-6 flex flex-col gap-2">
            <EditorialImage
              src={content.images.editorialDesk}
              alt={`${content.profile.name} reviewing a product roadmap on her laptop and sketching a system workflow`}
              aspectClass="aspect-[4/3]"
              imgClassName="object-cover object-top"
              fallbackLabel="Product Roadmaps & Workflows"
              loading="lazy"
            />
            <figcaption className="text-[11px] tracking-[0.14em] uppercase text-[#635059]">
              Roadmap &amp; workflow planning
            </figcaption>
          </figure>
        </div>

        {/* Row 2: Conference Room Strategy Meeting Photo + Open Hairline Working Style Grid */}
        <div className="pt-10 border-t border-[#481C2B]/14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <figure className="lg:col-span-6 flex flex-col gap-2 order-first">
            <EditorialImage
              src={content.images.strategyBoard}
              alt={`${content.profile.name} presenting product strategy to eight colleagues seated around a conference room table`}
              aspectClass="aspect-[4/3]"
              imgClassName="object-cover object-center"
              fallbackLabel="Product Strategy Meeting"
              loading="lazy"
            />
            <figcaption className="text-[11px] tracking-[0.14em] uppercase text-[#635059]">
              Presenting product strategy to the team
            </figcaption>
          </figure>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A5D31]">
                Working Style
              </p>
              <h3 className="mt-1.5 font-serif text-[28px] sm:text-[32px] leading-tight text-[#481C2B]">
                {content.story.styleHeadline}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              {content.workingStyle.map((item) => (
                <article
                  key={item.number}
                  className="pt-3 border-t border-[#481C2B]/14"
                >
                  <h4 className="font-serif text-[20px] leading-snug text-[#291923]">
                    <span className="text-[12px] font-sans text-[#7A5D31] mr-2 tabular-nums">
                      {item.number}
                    </span>
                    {item.title}
                  </h4>
                  <p className="mt-1 text-[13px] leading-[1.58] text-[#4C3B43]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Calm Typographic Team Values Band */}
        <div className="pt-8 border-t border-[#481C2B]/14">
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#7A5D31] mb-4">
            Team Values
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-4">
            {content.teamValues.map((item, idx) => (
              <div key={`${item.primary}-${idx}`}>
                <p className="font-serif text-[25px] leading-none text-[#481C2B]">
                  {item.primary}
                </p>
                <p className="mt-1 text-[10.5px] tracking-[0.14em] uppercase text-[#635059]">
                  over {item.over}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
