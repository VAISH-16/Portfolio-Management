import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePortfolioContent } from '../context/PortfolioContentContext';
import { Monogram } from './Monogram';

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#thinking', label: 'Thinking' },
  { href: '#journey', label: 'Experience' },
  { href: '#capabilities', label: 'Capabilities' },
];

export function Navbar() {
  const { content } = usePortfolioContent();
  const profile = content.profile;
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.href.slice(1)).concat('contact');
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#291923]/96 border-b border-[#C5A46D]/22'
            : 'bg-[#291923]/82 border-b border-[#F7F1E9]/8'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 h-16 lg:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark (single-line) */}
          <a
            href="#top"
            className="flex items-center gap-3 text-[#F7F1E9] hover:text-[#DFC89D] transition-colors whitespace-nowrap shrink-0"
            aria-label={`${profile.name} home`}
          >
            <Monogram className="w-8 h-8 shrink-0" tone="light" />
            <span className="font-serif text-[19px] tracking-[0.02em] font-medium whitespace-nowrap">
              {profile.name}
            </span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-[0.04em] text-[#E6DDD1]"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.href.slice(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`nav-link-editorial whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-[#DFC89D] is-active' : 'hover:text-[#F7F1E9]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-[12px] font-medium tracking-[0.12em] uppercase text-[#291923] bg-[#C5A46D] hover:bg-[#DFC89D] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#F7F1E9] hover:text-[#C5A46D] transition-colors"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 bg-[#1E1119] border-t border-[#C5A46D]/20 px-6 py-10 flex flex-col justify-between lg:hidden overflow-y-auto"
          >
            <nav className="flex flex-col divide-y divide-[#C5A46D]/18" aria-label="Mobile navigation">
              {NAV_LINKS.map((link, idx) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-5 flex items-baseline justify-between text-[#F7F1E9] hover:text-[#DFC89D] transition-colors"
                >
                  <span className="font-serif text-3xl font-normal">{link.label}</span>
                  <span className="text-xs tracking-[0.2em] text-[#C5A46D] tabular-nums">
                    0{idx + 2}
                  </span>
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="py-5 flex items-baseline justify-between text-[#DFC89D]"
              >
                <span className="font-serif text-3xl font-normal">Contact</span>
                <span className="text-xs tracking-[0.2em] text-[#C5A46D] tabular-nums">06</span>
              </a>
            </nav>

            <div className="pt-8 border-t border-[#C5A46D]/20 text-xs text-[#B7A99B] space-y-2">
              <p className="text-[#F7F1E9]/90">{profile.role}</p>
              <p>{profile.location}</p>
              <a
                href={`mailto:${profile.email}`}
                className="block text-[#DFC89D] hover:underline"
              >
                {profile.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
