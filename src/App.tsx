import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap, initScrollChoreography, registerMotionPlugins, ScrollTrigger } from './animations/gsapEngine';
import { AboutSection } from './components/AboutSection';
import { EducationContactSection } from './components/EducationContactSection';
import { FaqSection } from './components/FaqSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PortfolioChatbotShell } from './components/PortfolioChatbotShell';
import { ProjectShowcaseSection } from './components/ProjectShowcaseSection';
import { ToolkitSection } from './components/ToolkitSection';

const PortfolioWorld3D = lazy(() =>
  import('./components/PortfolioWorld3D').then((m) => ({ default: m.PortfolioWorld3D })),
);

export default function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [activeSection, setActiveSection] = useState<string>('top');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>(() => {
    if (typeof window === 'undefined') return '2d';
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === '3d' || params.get('studio') === '1' ? '3d' : '2d';
  });

  const handleNavigate = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 0.85 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64, duration: 0.85 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const enter3D = useCallback(() => {
    setViewMode('3d');
  }, []);

  const exit3D = useCallback(() => {
    setViewMode('2d');
  }, []);

  useEffect(() => {
    if (viewMode === '3d') return undefined;

    registerMotionPlugins();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let lenis: Lenis | null = null;
    let rafCallback: ((time: number) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const root = rootRef.current;
    const ctx = root ? initScrollChoreography(root) : null;

    const bar = progressBarRef.current;
    const progressTrigger = bar
      ? ScrollTrigger.create({
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            bar.style.transform = `scaleX(${self.progress})`;
          },
        })
      : null;

    const sectionIds = ['top', 'about', 'toolkit', 'work', 'faq', 'contact'];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px' },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    return () => {
      ctx?.revert();
      progressTrigger?.kill();
      sectionObserver.disconnect();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [viewMode]);

  if (viewMode === '3d') {
    return (
      <div data-view-mode="3d" className="min-h-screen bg-[#010A03] text-[#E6FFE6]">
        <Suspense
          fallback={
            <div className="w-screen h-[100dvh] bg-[#010A03] flex flex-col items-center justify-center gap-4">
              <span className="font-mono-tech text-xs uppercase tracking-widest text-[#00FF7F]">
                Loading 3D Portfolio Environment…
              </span>
            </div>
          }
        >
          <PortfolioWorld3D onExit3D={exit3D} />
        </Suspense>
      </div>
    );
  }

  return (
    <div ref={rootRef} data-view-mode="2d" className="relative min-h-screen bg-[#010A03]">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {/* GPU-composited emerald reading progress line */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none"
      >
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
          className="w-full h-full bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B]"
        />
      </div>

      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onEnter3D={enter3D}
      />

      <main id="main">
        <HeroSection onContact={() => handleNavigate('contact')} onEnter3D={enter3D} />
        <AboutSection />
        <ToolkitSection />
        <ProjectShowcaseSection />
        <FaqSection />
        <EducationContactSection onBackToTop={() => handleNavigate('top')} />
      </main>

      <PortfolioChatbotShell onNavigate={handleNavigate} />
    </div>
  );
}
