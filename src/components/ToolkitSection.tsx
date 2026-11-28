import { useState } from 'react';
import { Code2, Cpu, Layers, Shield } from 'lucide-react';
import { SKILL_GROUPS, WORKFLOW_STEPS } from '../data/portfolioData';

const GROUP_ICONS: Record<string, typeof Code2> = {
  languages: Code2,
  backend: Layers,
  security: Shield,
  foundations: Cpu,
};

export function ToolkitSection() {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<number>(1);

  const visibleGroups =
    selectedGroupId === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === selectedGroupId);

  const activeGroup = SKILL_GROUPS.find((g) => g.id === selectedGroupId);

  return (
    <section
      id="toolkit"
      aria-labelledby="toolkit-title"
      className="relative py-20 bg-[#010A03] overflow-hidden"
    >
      {/* Subtle Ambient Corner Glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#00FF7F] rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#00FF7F] rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4">
        {/* Centered Heading ("My Skillset") */}
        <div className="text-center space-y-4 mb-14">
          <div className="relative p-2">
            <h2
              id="toolkit-title"
              className="relative text-3xl md:text-5xl font-bold mb-4 tracking-tight"
            >
              <span className="text-[#E6FFE6]">My</span>{' '}
              <span className="text-emerald-gradient">Skillset</span>
            </h2>
            <p className="text-[#A0BFA0] text-base md:text-lg max-w-2xl mx-auto">
              Core languages, Java backend tooling, security inspection, and engineering discipline.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
            role="group"
            aria-label="Filter toolkit categories"
          >
            <button
              type="button"
              onClick={() => setSelectedGroupId('all')}
              aria-pressed={selectedGroupId === 'all'}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                selectedGroupId === 'all'
                  ? 'bg-[#00FF7F] text-[#010A03] shadow-lg shadow-[#00FF7F]/30'
                  : 'bg-[#051308] text-[#E6FFE6]/65 hover:text-[#E6FFE6] hover:bg-[#E6FFE6]/5 border border-[#4FFF4B]/10'
              }`}
            >
              All
            </button>
            {SKILL_GROUPS.map((group) => {
              const shortLabel = group.id === 'foundations' ? 'Foundations' : group.title;
              const active = selectedGroupId === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    setSelectedGroupId(group.id);
                    if (group.relatedSteps.length > 0) {
                      setActiveWorkflowStep(group.relatedSteps[0]);
                    }
                  }}
                  aria-pressed={active}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#00FF7F] text-[#010A03] shadow-lg shadow-[#00FF7F]/30'
                      : 'bg-[#051308] text-[#E6FFE6]/65 hover:text-[#E6FFE6] hover:bg-[#E6FFE6]/5 border border-[#4FFF4B]/10'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Width Stacked Category Studio Cards matching abbasraza.dev */}
        <div className="grid grid-cols-1 gap-8 mx-2 sm:mx-4">
          {visibleGroups.map((group) => {
            const Icon = GROUP_ICONS[group.id] ?? Code2;
            return (
              <article
                key={group.id}
                data-skill-card
                className="relative group p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-[#010A03]/90 to-[#051308]/55 border border-[#4FFF4B]/10 hover:border-[#00FF7F]/25 transition-all duration-300 backdrop-blur-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-[#00FF7F]/5 text-[#00FF7F] group-hover:bg-[#00FF7F]/12 transition-colors duration-300">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold text-[#4FFF4B] group-hover:text-[#00FF7F] transition-colors duration-300">
                        {group.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#A0BFA0] mt-0.5">{group.summary}</p>
                    </div>
                  </div>
                  <span className="font-mono-tech text-xs text-[#A0BFA0]">
                    {group.items.length} tools
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {group.items.map((item) => (
                    <div
                      key={item}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#010A03] to-[#051308]/90 border border-[#4FFF4B]/15 hover:border-[#00FF7F]/35 transition-all duration-200"
                    >
                      <span className="text-[#E6FFE6] hover:text-[#00FF7F] transition-colors text-sm">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}

          {/* How I Build — Interactive 5-Step Process Strip */}
          <div className="rounded-2xl bg-gradient-to-b from-[#010A03]/90 to-[#051308]/55 border border-[#4FFF4B]/10 p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#4FFF4B]/10 mb-6">
              <div>
                <h3 className="text-xl font-semibold text-[#E6FFE6]">How I Build</h3>
                <p className="text-xs text-[#A0BFA0] mt-1">
                  Select a step to inspect its architectural deliverable
                </p>
              </div>
              <span className="font-mono-tech text-xs text-[#00FF7F]">01 → 05</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3" data-workflow-list>
              {WORKFLOW_STEPS.map((item) => {
                const isSelected = activeWorkflowStep === item.step;
                const isRelated = activeGroup ? activeGroup.relatedSteps.includes(item.step) : false;

                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveWorkflowStep(item.step)}
                    aria-expanded={isSelected}
                    className={`text-left p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'border-[#00FF7F] bg-[#051308] shadow-[0_0_20px_-8px_rgba(0,255,127,0.4)]'
                        : isRelated
                        ? 'border-[#4FFF4B]/30 bg-[#051308]/60'
                        : 'border-[#4FFF4B]/10 bg-[#010A03]/80 hover:border-[#4FFF4B]/25'
                    }`}
                  >
                    <div>
                      <span className="font-mono-tech text-xs text-[#00FF7F] block mb-1.5">
                        {item.code}
                      </span>
                      <span className="text-sm font-semibold text-[#E6FFE6] block leading-snug">
                        {item.title}
                      </span>
                      <span className="mt-1.5 text-xs text-[#A0BFA0] block leading-relaxed">
                        {item.detail}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="pt-2 border-t border-[#4FFF4B]/15 font-mono-tech text-[11px] text-[#00FF7F] block">
                        Output: {item.artifact}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
