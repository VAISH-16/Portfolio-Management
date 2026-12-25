/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { ContentEditorDrawer } from './components/ContentEditorDrawer';
import { PortfolioContentProvider } from './context/PortfolioContentContext';
import { HeroSection } from './sections/HeroSection';
import { IdentityPhilosophySection } from './sections/IdentityPhilosophySection';
import { ThinkingSection } from './sections/ThinkingSection';
import { JourneyExperienceSection } from './sections/JourneyExperienceSection';
import { CapabilitiesCredentialsSection } from './sections/CapabilitiesCredentialsSection';
import { ContactSection } from './sections/ContactSection';
import { prefersReducedMotion } from './three/sceneUtils';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const bar = document.getElementById('scroll-progress-bar');
      if (bar) {
        gsap.to(bar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25,
          },
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioContentProvider>
        <div className="relative min-h-screen bg-[#291923] text-[#F7F1E9]">
          {/* Refined gold hairline reading progress indicator */}
          <div
            id="scroll-progress-bar"
            className="fixed top-0 left-0 right-0 h-[2px] z-[60] gold-rule origin-left pointer-events-none"
            style={{ transform: 'scaleX(0)' }}
            aria-hidden="true"
          />

          <CustomCursor />
          <Navbar />

          <main>
            <HeroSection />
            <IdentityPhilosophySection />
            <ThinkingSection />
            <JourneyExperienceSection />
            <CapabilitiesCredentialsSection />
            <ContactSection />
          </main>

          <ContentEditorDrawer />
        </div>
      </PortfolioContentProvider>
    </MotionConfig>
  );
}
