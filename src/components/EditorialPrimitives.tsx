import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SectionHeaderProps {
  number: string;
  label: string;
  title: string;
  tone: 'dark' | 'light';
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({
  number,
  label,
  title,
  tone,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  const isDark = tone === 'dark';
  const alignClass = align === 'center' ? 'text-center items-center mx-auto max-w-3xl' : 'text-left items-start max-w-3xl';

  return (
    <div className={`flex flex-col ${alignClass} ${className}`}>
      <div
        className={`flex items-center gap-3 section-kicker ${
          isDark ? 'text-[#DFC89D]' : 'text-[#7A5D31]'
        }`}
      >
        <span className="section-numeral text-sm">{number}</span>
        <span
          className={`h-px w-8 ${isDark ? 'bg-[#C5A46D]/60' : 'bg-[#9B7C4B]/50'}`}
          aria-hidden="true"
        />
        <span>{label}</span>
      </div>
      <h2
        className={`mt-5 font-serif font-normal leading-[1.08] tracking-[-0.015em] ${
          isDark ? 'text-[#F7F1E9]' : 'text-[#291923]'
        }`}
        style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.4rem)' }}
      >
        {title}
      </h2>
    </div>
  );
}

interface EditorialRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function EditorialReveal({
  children,
  delay = 0,
  className = '',
}: EditorialRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.62,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface LazySceneMountProps {
  children: ReactNode;
  className?: string;
  rootMargin?: string;
}

export function LazySceneMount({
  children,
  className = '',
  rootMargin = '240px 0px',
}: LazySceneMountProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldMount) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount, rootMargin]);

  return (
    <div ref={ref} className={className}>
      {shouldMount ? children : null}
    </div>
  );
}

export function EditorialDivider({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <div
      className={tone === 'dark' ? 'editorial-divider-dark' : 'editorial-divider-light'}
      aria-hidden="true"
    />
  );
}
