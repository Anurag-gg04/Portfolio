import { useEffect, useRef, useState } from 'react';
import { Box } from 'lucide-react';
import { attachMagneticEffect, runHeroEntrance } from '../animations/gsapEngine';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import { HeroParticlesCanvas } from './HeroParticlesCanvas';

const KINETIC_ROLES = [
  'Java Backend Software Engineer',
  'Security-Aware Systems Builder',
  'Concurrency & REST API Developer',
];

interface HeroSectionProps {
  onContact: () => void;
  onEnter3D: () => void;
}

export function HeroSection({ onContact, onEnter3D }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const primaryCtaRef = useRef<HTMLButtonElement | null>(null);
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;
    const ctx = runHeroEntrance(el);

    const cleanupMagnetic = primaryCtaRef.current
      ? attachMagneticEffect(primaryCtaRef.current, 0.14)
      : () => {};

    return () => {
      ctx.revert();
      cleanupMagnetic();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % KINETIC_ROLES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      ref={heroRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative min-h-screen w-full bg-[#010A03] antialiased flex flex-col items-center justify-center pt-16 overflow-hidden"
    >
      {/* Interactive emerald constellation particle backdrop */}
      <HeroParticlesCanvas />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 py-16 md:py-20">
        <div className="max-w-4xl mx-auto space-y-9 md:space-y-12 text-center">
          {/* Monumental Title with Soft Ambient Halo */}
          <div className="space-y-6">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 blur-3xl bg-gradient-to-r from-[#00FF7F]/20 to-[#4FFF4B]/20 rounded-full"
              />
              <h1
                id="hero-title"
                className="relative text-5xl sm:text-6xl md:text-8xl font-bold tracking-tight text-balance"
              >
                <span data-hero-line className="inline-block">
                  <span className="text-[#E6FFE6]">Hi, I&apos;m </span>
                  <span className="text-emerald-gradient">{PORTFOLIO_PROFILE.name}</span>
                </span>
              </h1>
            </div>

            {/* Kinetic Role Statement */}
            <div className="relative flex justify-center items-center" data-hero-spec>
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 blur-2xl bg-gradient-to-r from-[#00FF7F]/10 to-[#4FFF4B]/10 rounded-full"
                />
                <p
                  key={KINETIC_ROLES[roleIndex]}
                  aria-live="polite"
                  className="relative text-xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#00FF7F]"
                >
                  {KINETIC_ROLES[roleIndex].split(' ').slice(0, -1).join(' ')}{' '}
                  <span className="text-[#4FFF4B]">
                    {KINETIC_ROLES[roleIndex].split(' ').slice(-1)[0]}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Hairline Gradient Separator */}
          <div className="flex justify-center items-center" aria-hidden="true">
            <div className="w-80 max-w-[75vw] h-[1px] bg-gradient-to-r from-transparent via-[#00FF7F]/50 to-transparent" />
          </div>

          {/* Centered Intro */}
          <div className="text-center max-w-2xl mx-auto space-y-3" data-hero-intro>
            <p className="text-lg sm:text-xl md:text-2xl leading-snug tracking-wide text-[#E6FFE6] font-normal">
              {PORTFOLIO_PROFILE.intro}
            </p>
            <p className="font-mono-tech text-xs text-[#A0BFA0]">
              {PORTFOLIO_PROFILE.location} · {PORTFOLIO_PROFILE.university} · {PORTFOLIO_PROFILE.expectedGraduation}
            </p>
          </div>

          {/* Dual Centered Action Buttons */}
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6">
            <button
              ref={primaryCtaRef}
              type="button"
              data-hero-cta
              onClick={onEnter3D}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B] text-[#010A03] font-semibold text-base sm:text-lg shadow-[0_0_28px_-4px_rgba(0,255,127,0.55)] hover:opacity-95 transition-all whitespace-nowrap shrink-0"
            >
              <Box className="w-5 h-5" aria-hidden="true" />
              <span>Enter 3D Website</span>
            </button>

            <button
              type="button"
              data-hero-cta
              onClick={onContact}
              className="px-8 py-4 rounded-full border border-[#00FF7F] text-[#00FF7F] font-medium text-base sm:text-lg hover:bg-[#00FF7F]/10 transition-colors whitespace-nowrap shrink-0"
            >
              Get in Touch
            </button>
          </div>

          {/* Bottom 3-Column Metrics Strip */}
          <div
            data-hero-cta
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 pt-4"
          >
            <div className="text-center">
              <span className="block text-3xl font-bold bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B] text-transparent bg-clip-text font-mono-tech">
                03
              </span>
              <span className="text-sm text-[#A0BFA0]">Engineered Systems Built</span>
            </div>
            <div className="text-center">
              <span className="block text-3xl font-bold bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B] text-transparent bg-clip-text font-mono-tech">
                Java 21
              </span>
              <span className="text-sm text-[#A0BFA0]">Spring Boot &amp; Security Stack</span>
            </div>
            <div className="text-center">
              <span className="block text-3xl font-bold bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B] text-transparent bg-clip-text font-mono-tech">
                2027
              </span>
              <span className="text-sm text-[#A0BFA0]">B.Tech CSE · DIT University</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
