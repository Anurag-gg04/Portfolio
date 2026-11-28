import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/portfolioData';
import { filterFaqsByCategory, type FaqFilter } from '../utils/portfolioLogic';

const FAQ_TABS: Array<{ id: FaqFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'projects', label: 'Projects' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'availability', label: 'Availability' },
];

export function FaqSection() {
  const [category, setCategory] = useState<FaqFilter>('all');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleFaqs = filterFaqsByCategory(FAQ_ITEMS, category);

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="py-20 bg-[#010A03] relative overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 opacity-5" aria-hidden="true">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#00FF7F] rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#00FF7F] rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 max-w-7xl relative z-10">
        <div className="text-center space-y-4 mb-14">
          <div className="relative p-2">
            <h2
              id="faq-title"
              className="relative text-3xl md:text-5xl font-bold mb-4 tracking-tight"
            >
              <span className="text-[#E6FFE6]">Frequently</span>{' '}
              <span className="text-emerald-gradient">Asked Questions</span>
            </h2>
            <p className="text-[#A0BFA0] text-base md:text-lg">
              Find answers to common questions about my work and engineering choices
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap justify-center gap-3 mb-12"
          role="group"
          aria-label="Filter frequently asked questions"
        >
          {FAQ_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCategory(tab.id);
                  const nextList = filterFaqsByCategory(FAQ_ITEMS, tab.id);
                  if (nextList.length > 0 && !nextList.some((f) => f.id === openId)) {
                    setOpenId(nextList[0].id);
                  }
                }}
                aria-pressed={active}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#00FF7F] text-[#010A03] shadow-lg shadow-[#00FF7F]/30'
                    : 'bg-[#051308] text-[#E6FFE6]/60 hover:text-[#E6FFE6] hover:bg-[#E6FFE6]/5 border border-[#4FFF4B]/10'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 mx-2 sm:mx-4">
          {visibleFaqs.map((item) => {
            const isExpanded = openId === item.id;
            return (
              <div
                key={item.id}
                className="bg-[#051308] border border-[#E6FFE6]/10 rounded-xl overflow-hidden hover:border-[#00FF7F]/30 transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isExpanded ? '' : item.id)}
                  aria-expanded={isExpanded}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#E6FFE6]/5 transition-colors duration-200"
                >
                  <span className="text-base sm:text-lg font-semibold text-[#E6FFE6] flex-1">
                    {item.question}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-5 h-5 text-[#00FF7F] shrink-0 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="px-6 pb-5 pt-2 text-sm sm:text-base leading-relaxed text-[#A0BFA0] border-t border-[#4FFF4B]/10">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
