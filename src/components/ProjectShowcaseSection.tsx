import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { PROJECTS, type PortfolioProject } from '../data/portfolioData';
import { filterProjectsByTrack, type ProjectTrackFilter } from '../utils/portfolioLogic';
import { CinebookVisual, NetSentryVisual, SecureBankVisual } from './ProjectInteractiveVisuals';

const ProjectModal = lazy(() =>
  import('./ProjectModal').then((m) => ({ default: m.ProjectModal })),
);

const TRACK_FILTERS: Array<{ id: ProjectTrackFilter; label: string }> = [
  { id: 'all', label: 'All (03)' },
  { id: 'backend', label: 'Backend & Concurrency' },
  { id: 'security', label: 'Security Tooling' },
  { id: 'core-java', label: 'Core Java' },
];

export function ProjectShowcaseSection() {
  const [track, setTrack] = useState<ProjectTrackFilter>('all');
  const [activeModalProject, setActiveModalProject] = useState<PortfolioProject | null>(null);

  const visibleProjects = filterProjectsByTrack(PROJECTS, track);

  const renderVisual = (id: PortfolioProject['id']) => {
    if (id === 'cinebook') return <CinebookVisual />;
    if (id === 'netsentry') return <NetSentryVisual />;
    return <SecureBankVisual />;
  };

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="relative border-b border-[var(--border-hairline)] overflow-hidden py-20 md:py-28"
    >
      {/* Subtle emerald studio atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20">
        <div className="absolute top-24 left-12 w-72 h-72 rounded-full bg-[var(--accent-primary)]/20 blur-3xl" />
        <div className="absolute bottom-24 right-12 w-96 h-96 rounded-full bg-[var(--accent-highlight)]/15 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-10">
        {/* Centered Two-Tone Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2
            id="work-title"
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[var(--text-primary)]"
          >
            Featured <span className="text-emerald-gradient">Projects</span>
          </h2>
          <p className="mt-4 text-base md:text-lg text-[var(--text-muted)] leading-relaxed">
            Three builds exploring database concurrency, network-flow detection rules, and authentication state persistence.
          </p>

          {/* Category Filter Buttons */}
          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="Filter projects by engineering track"
          >
            {TRACK_FILTERS.map((item) => {
              const isSelected = track === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTrack(item.id)}
                  aria-pressed={isSelected}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-ink)] font-semibold shadow-[0_0_20px_-6px_rgba(0,255,127,0.5)]'
                      : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Elevated Obsidian-Emerald Project Studio Cards */}
        <div className="flex flex-col gap-10">
          {visibleProjects.map((project) => {
            const isNetSentry = project.id === 'netsentry';

            return (
              <article
                key={project.id}
                aria-labelledby={`project-heading-${project.id}`}
                className="rounded-2xl border border-[var(--border-hairline)] bg-gradient-to-b from-[var(--bg-surface)]/95 to-[var(--bg-canvas)]/90 p-6 sm:p-8 lg:p-10 hover:border-[var(--border-strong)] transition-colors shadow-[0_0_28px_-14px_rgba(0,255,127,0.18)]"
              >
                {/* Project Card Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[var(--border-hairline)]">
                  <div>
                    <p className="font-mono-tech text-xs text-[var(--accent-primary)] mb-2">
                      {project.index} · {project.category} · {project.subtitle}
                    </p>
                    <h3
                      id={`project-heading-${project.id}`}
                      className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)]"
                    >
                      {project.title}{' '}
                      {project.titleItalic && (
                        <span className="text-emerald-gradient">{project.titleItalic}</span>
                      )}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveModalProject(project)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-void)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                      <span>Inspect spec</span>
                    </button>

                    <a
                      href={project.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-highlight)] text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>{project.linkLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Split Narrative + Interactive Workbench */}
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div
                    className={`min-w-0 ${
                      isNetSentry ? 'lg:col-span-7 lg:order-2' : 'lg:col-span-6 lg:order-2'
                    }`}
                  >
                    {renderVisual(project.id)}
                  </div>

                  <div
                    className={`min-w-0 flex flex-col gap-5 ${
                      isNetSentry ? 'lg:col-span-5 lg:order-1' : 'lg:col-span-6 lg:order-1'
                    }`}
                  >
                    <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                      {project.lede}
                    </p>

                    <div
                      data-case-grid
                      className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
                    >
                      {[
                        { label: 'Problem', body: project.problem },
                        { label: 'Role', body: project.role },
                        { label: 'Process', body: project.process },
                        { label: 'Solution', body: project.solution },
                      ].map((row) => (
                        <div
                          key={row.label}
                          data-case-cell
                          className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
                        >
                          <span className="sm:col-span-3 font-mono-tech text-xs text-[var(--accent-primary)]">
                            {row.label}
                          </span>
                          <p className="sm:col-span-9 text-sm leading-relaxed text-[var(--text-primary)]">
                            {row.body}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-void)]/80 p-4">
                      <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)] block">
                        {project.outcomeLabel}
                      </span>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.outcome}
                      </p>
                    </div>

                    {project.securityNote && (
                      <div className="rounded-xl border border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/10 p-4">
                        <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-secondary)] block">
                          Security Note
                        </span>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {project.securityNote}
                        </p>
                      </div>
                    )}

                    <div className="pt-2">
                      <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)] block mb-1">
                        Stack
                      </span>
                      <p className="font-mono-tech text-xs text-[var(--text-primary)] leading-relaxed">
                        {project.technologies.join(' · ')}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center font-mono-tech text-xs text-[var(--text-muted)]">
          Interactive workbenches above model seat row-locking, network rule filtering, and PIN lockout state transitions directly in the browser.
        </p>
      </div>

      <Suspense fallback={null}>
        <ProjectModal project={activeModalProject} onClose={() => setActiveModalProject(null)} />
      </Suspense>
    </section>
  );
}
