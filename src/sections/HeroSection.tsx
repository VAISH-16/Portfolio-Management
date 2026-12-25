import { useEffect, useState } from 'react';
import { ArrowDownRight, Download, Linkedin } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePortfolioContent } from '../context/PortfolioContentContext';
import { HeroSculpture } from '../three/HeroSculpture';
import { Monogram } from '../components/Monogram';
import { downloadResume } from '../utils/resumeGenerator';

export function HeroSection() {
  const { content } = usePortfolioContent();
  const profile = content.profile;
  const [portraitError, setPortraitError] = useState(false);

  useEffect(() => {
    setPortraitError(false);
  }, [content.images.portrait]);

  return (
    <section
      id="top"
      className="relative lg:min-h-[84vh] surface-plum-gradient text-[#F7F1E9] pt-20 sm:pt-24 lg:pt-24 pb-6 flex flex-col justify-between overflow-hidden"
    >
      {/* Soft warm glow behind portrait & R3F installation */}
      <div
        className="pointer-events-none absolute top-6 right-0 w-[760px] h-[540px] rounded-full opacity-28"
        style={{
          background:
            'radial-gradient(circle at 60% 45%, rgba(197,164,109,0.22) 0%, rgba(72,28,43,0.16) 44%, rgba(41,25,35,0) 74%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 editorial-container my-auto py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left column: Calm, spacious headline & primary actions */}
          <div className="order-last lg:order-first lg:col-span-6 flex flex-col items-start">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="section-kicker text-[#DFC89D]"
            >
              {profile.role}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 font-serif font-normal leading-[1.03] tracking-[-0.02em] text-[#F7F1E9] max-w-[14ch]"
              style={{ fontSize: 'clamp(2.75rem, 5vw, 4.55rem)' }}
            >
              {profile.heroHeadline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-[15.5px] leading-[1.7] text-[#E6DDD1]/92 max-w-[50ch] font-light"
            >
              {profile.heroCopy}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-5"
            >
              <a
                href="#journey"
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#C5A46D] text-[#291923] text-[12px] font-semibold tracking-[0.14em] uppercase hover:bg-[#DFC89D] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Experience</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => downloadResume(content)}
                className="inline-flex items-center gap-2 py-2 text-[12px] font-medium tracking-[0.14em] uppercase text-[#F7F1E9]/90 hover:text-[#DFC89D] transition-colors nav-link-editorial whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                <span>Resume</span>
              </button>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 py-2 text-[12px] font-medium tracking-[0.14em] uppercase text-[#F7F1E9]/90 hover:text-[#DFC89D] transition-colors nav-link-editorial whitespace-nowrap shrink-0"
              >
                <Linkedin className="w-3.5 h-3.5 text-[#C5A46D]" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            </motion.div>
          </div>

          {/* Right column: Unframed foreground cutout portrait in front of subtle R3F armillary sculpture */}
          <div className="order-first lg:order-last lg:col-span-6 relative z-20 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[500px] h-[340px] sm:h-[420px] lg:h-[470px] xl:h-[500px] flex items-end justify-center">
              <div className="absolute -inset-4 sm:-inset-8 z-0">
                <HeroSculpture activePillar={null} className="w-full h-full" />
              </div>

              <div
                className="pointer-events-none absolute inset-x-4 top-8 bottom-2 portrait-halo z-[1]"
                aria-hidden="true"
              />

              <motion.div
                initial={{ opacity: 1, scale: 0.97, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-30 h-[96%] max-w-[90%] flex items-end justify-center"
              >
                {!portraitError ? (
                  <img
                    key={content.images.portrait}
                    src={content.images.portrait}
                    alt={`${profile.name} — ${profile.role}`}
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onError={() => setPortraitError(true)}
                    className="h-full w-auto max-w-full object-contain object-bottom portrait-mask-bottom select-none"
                    style={{
                      filter: 'drop-shadow(0 24px 44px rgba(14, 5, 11, 0.65))',
                    }}
                  />
                ) : (
                  <div className="w-full aspect-[3/4] flex flex-col items-center justify-center gap-4 surface-plum-gradient border border-[#C5A46D]/30 p-8 text-center">
                    <Monogram className="w-12 h-12" tone="light" />
                    <span className="font-serif text-lg tracking-wide text-[#F7F1E9]">
                      {profile.name}
                    </span>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet single-line credential footer */}
      <div className="relative z-10 editorial-container pt-4">
        <div className="editorial-divider-dark mb-4" aria-hidden="true" />
        <p className="text-[12px] tracking-[0.06em] text-[#B7A99B] flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>B.E. Computer Engineering</span>
          <span className="text-[#C5A46D]/50" aria-hidden="true">·</span>
          <span>MBA · Data Science &amp; Operations</span>
          <span className="text-[#C5A46D]/50" aria-hidden="true">·</span>
          <span>{profile.location}</span>
        </p>
      </div>
    </section>
  );
}
