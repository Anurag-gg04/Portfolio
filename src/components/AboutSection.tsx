import { Calendar, MapPin } from 'lucide-react';
import { ABOUT_SECTION, JOURNEY_MILESTONES, PORTFOLIO_PROFILE } from '../data/portfolioData';

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-20 bg-[#010A03] overflow-hidden"
    >
      {/* Subtle Ambient Corner Glows */}
      <div className="pointer-events-none absolute inset-0 opacity-5" aria-hidden="true">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#00FF7F] rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#00FF7F] rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-4 mb-16">
          <div className="relative p-2">
            <h2
              id="about-heading"
              className="relative text-3xl md:text-5xl font-bold mb-4 tracking-tight"
            >
              <span className="text-[#E6FFE6]">My</span>{' '}
              <span className="text-emerald-gradient">Journey</span>
            </h2>
            <p className="text-[#A0BFA0] text-base md:text-lg max-w-2xl mx-auto">
              Pursuing B.Tech CSE at {PORTFOLIO_PROFILE.university}, specialising in Cyber Security and Privacy.
            </p>
          </div>
        </div>

        {/* Vertical Timeline Spine */}
        <div className="relative mx-2 sm:mx-4 space-y-10">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 w-[2px] h-full bg-[#0A0F0A] rounded-full"
          />
          <div
            data-journey-spine
            aria-hidden="true"
            style={{
              backgroundColor: 'rgba(0, 255, 127, 0.35)',
              boxShadow: '0 0 19px rgba(0, 255, 127, 0.35)',
            }}
            className="absolute left-0 top-0 w-[2px] h-full rounded-full origin-top"
          />

          {/* Engineering Approach Lead Card */}
          <div data-reveal className="relative flex flex-col gap-8 pl-8 sm:pl-10 md:pl-14">
            <article className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#010A03]/90 to-[#051308]/65 backdrop-blur-md border border-[#4FFF4B]/10 transition-all duration-500 shadow-[0_0_15px_-5px_rgba(0,255,127,0.12)]">
              <div className="mb-5">
                <h3 className="text-2xl font-bold text-[#00FF7F] mb-2 tracking-tight">
                  Engineering Approach
                </h3>
                <h4 className="text-lg text-[#4FFF4B]">
                  {ABOUT_SECTION.headingLead} {ABOUT_SECTION.headingAccent} {ABOUT_SECTION.headingTail}
                </h4>
              </div>

              <p className="text-[#E6FFE6]/80 leading-relaxed mb-4">
                {ABOUT_SECTION.paragraphs[0]}
              </p>
              <p className="text-[#E6FFE6]/90 leading-relaxed">
                {ABOUT_SECTION.paragraphs[1]}
              </p>
            </article>

            <span
              aria-hidden="true"
              className="absolute left-0 top-10 -translate-x-1/2 w-4 h-4 rounded-full bg-[#00FF7F] shadow-[0_0_25px_#00FF7F]"
            />
          </div>

          {JOURNEY_MILESTONES.map((milestone) => (
            <div
              key={milestone.id}
              data-reveal
              className="relative flex flex-col gap-8 pl-8 sm:pl-10 md:pl-14"
            >
              <article className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#010A03]/90 to-[#051308]/65 backdrop-blur-md border border-[#4FFF4B]/10 transition-all duration-500 shadow-[0_0_15px_-5px_rgba(0,255,127,0.12)]">
                <div className="mb-5">
                  <h3 className="text-2xl font-bold text-[#00FF7F] mb-2 tracking-tight">
                    {milestone.role}
                  </h3>
                  <h4 className="text-lg text-[#4FFF4B]">{milestone.organization}</h4>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[#A0BFA0] text-sm mb-5 font-mono-tech">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#00FF7F]" aria-hidden="true" />
                    <span>{milestone.period}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#00FF7F]" aria-hidden="true" />
                    <span>{milestone.location}</span>
                  </span>
                </div>

                <p className="text-[#E6FFE6]/80 leading-relaxed mb-4">{milestone.summary}</p>

                <ul className="space-y-2.5 text-[#E6FFE6]/90 leading-relaxed">
                  {milestone.highlights.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3">
                      <span className="text-[#00FF7F] mt-0.5 shrink-0" aria-hidden="true">
                        ▹
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 pt-4 border-t border-[#4FFF4B]/10 font-mono-tech text-xs text-[#A0BFA0]">
                  Focus: {milestone.stack.join(' · ')}
                </p>
              </article>

              <span
                aria-hidden="true"
                className="absolute left-0 top-10 -translate-x-1/2 w-4 h-4 rounded-full bg-[#00FF7F] shadow-[0_0_25px_#00FF7F]"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
