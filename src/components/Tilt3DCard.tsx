import { useRef, type MouseEvent, type ReactNode } from 'react';
import { prefersReducedMotion } from '../three/sceneUtils';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  glareTone?: 'light' | 'dark';
}

export function Tilt3DCard({
  children,
  className = '',
  intensity = 7,
  glareTone = 'dark',
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * intensity * 2;
    const rotateX = (0.5 - py) * intensity * 2;
    el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;

    if (glareRef.current) {
      const xPct = (px * 100).toFixed(1);
      const yPct = (py * 100).toFixed(1);
      glareRef.current.style.opacity = '1';
      glareRef.current.style.background =
        glareTone === 'dark'
          ? `radial-gradient(circle at ${xPct}% ${yPct}%, rgba(223,200,157,0.16) 0%, rgba(197,164,109,0) 62%)`
          : `radial-gradient(circle at ${xPct}% ${yPct}%, rgba(197,164,109,0.22) 0%, rgba(72,28,43,0) 62%)`;
    }
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative transition-transform duration-300 ease-out will-change-transform ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div
        ref={glareRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        aria-hidden="true"
      />
      {children}
    </div>
  );
}
