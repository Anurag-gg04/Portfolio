import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from '../animations/gsapEngine';

const PortfolioChatbot = lazy(() =>
  import('./PortfolioChatbot').then((m) => ({ default: m.PortfolioChatbot })),
);

interface PortfolioChatbotShellProps {
  onNavigate: (sectionId: string) => void;
}

export function PortfolioChatbotShell({ onNavigate }: PortfolioChatbotShellProps) {
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  // Trigger a gentle spring-based scale-in animation strictly once when mounted
  useEffect(() => {
    const launcher = launcherRef.current;
    if (!launcher) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        launcher,
        { scale: 0.72, y: 18, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'elastic.out(1, 0.72)',
          clearProps: 'transform,opacity',
        },
      );
    });
    return () => ctx.revert();
  }, []);

  const prefetchAssistant = useCallback(() => {
    void import('./PortfolioChatbot');
  }, []);

  const handleOpen = useCallback(() => {
    setHasLoaded(true);
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    window.setTimeout(() => {
      launcherRef.current?.focus();
    }, 40);
  }, []);

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
          <button
            ref={launcherRef}
            type="button"
            onClick={handleOpen}
            onMouseEnter={prefetchAssistant}
            onFocus={prefetchAssistant}
            aria-label="Open portfolio assistant"
            aria-expanded={isOpen}
            className="group inline-flex items-center gap-3 pl-2.5 pr-4 py-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md text-[var(--text-primary)] shadow-[0_0_25px_-8px_rgba(0,255,127,0.35)] hover:border-[var(--accent-primary)] transition-colors duration-200 whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-[var(--accent-primary)] text-[var(--accent-ink)] font-mono-tech text-[11px] font-bold flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.05]"
            >
              AT
            </span>
            <span className="flex flex-col items-start text-left leading-tight">
              <span className="font-display text-xs font-bold tracking-wide">
                Ask Portfolio Guide
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                Projects · Java · Security
              </span>
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
            />
          </button>
        </div>
      )}

      {hasLoaded && (
        <Suspense fallback={null}>
          <PortfolioChatbot open={isOpen} onClose={handleClose} onNavigate={onNavigate} />
        </Suspense>
      )}
    </>
  );
}
