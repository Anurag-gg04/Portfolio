import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { gsap } from '../animations/gsapEngine';
import type { PortfolioProject } from '../data/portfolioData';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { y: 20, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'power3.out' },
      );
    }

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] p-6 md:p-8 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
          <div>
            <p className="font-mono-tech text-xs text-[var(--accent-primary)]">
              {project.index} · {project.category} · {project.subtitle}
            </p>
            <h3
              id="modal-project-title"
              className="mt-2 font-display text-2xl md:text-3xl font-bold tracking-tight"
            >
              {project.title}{' '}
              {project.titleItalic && (
                <span className="text-emerald-gradient">{project.titleItalic}</span>
              )}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.title} details`}
            className="w-10 h-10 rounded-lg border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">{project.lede}</p>

        <div className="mt-6 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
          {[
            { heading: 'Problem', body: project.problem },
            { heading: 'Role', body: project.role },
            { heading: 'Process', body: project.process },
            { heading: 'Solution', body: project.solution },
          ].map((item) => (
            <div key={item.heading} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
              <h4 className="sm:col-span-3 font-mono-tech text-xs text-[var(--accent-primary)]">
                {item.heading}
              </h4>
              <p className="sm:col-span-9 text-sm leading-relaxed text-[var(--text-primary)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)] p-4">
          <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            {project.outcomeLabel}
          </span>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">{project.outcome}</p>
        </div>

        {project.securityNote && (
          <div className="mt-4 rounded-xl border border-[var(--accent-secondary)]/50 bg-[var(--accent-secondary)]/10 p-4">
            <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)]">
              Security note
            </span>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{project.securityNote}</p>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono-tech text-xs text-[var(--text-muted)]">
            {project.technologies.join(' · ')}
          </p>
          <a
            href={project.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] font-mono-tech text-xs font-semibold hover:bg-[var(--accent-highlight)] transition-colors whitespace-nowrap"
          >
            <span>{project.linkLabel}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
