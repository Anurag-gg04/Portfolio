import { type FormEvent, type MouseEvent, useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Send } from 'lucide-react';
import { attachMagneticEffect } from '../animations/gsapEngine';
import { PORTFOLIO_PROFILE, RECOGNITION_ITEMS } from '../data/portfolioData';
import { HeroParticlesCanvas } from './HeroParticlesCanvas';

interface EducationContactSectionProps {
  onBackToTop: () => void;
}

export function EducationContactSection({ onBackToTop }: EducationContactSectionProps) {
  const emailCtaRef = useRef<HTMLAnchorElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [showQuietDetail, setShowQuietDetail] = useState(false);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subjectLine, setSubjectLine] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [contactStatus, setContactStatus] = useState<string | null>(null);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const cleanMagnetic = emailCtaRef.current ? attachMagneticEffect(emailCtaRef.current, 0.14) : () => {};
    return () => cleanMagnetic();
  }, []);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleCopyEmail = async () => {
    let success = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const temp = document.createElement('textarea');
        temp.value = PORTFOLIO_PROFILE.email;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      } catch {
        // Ignore fallback failure
      }
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 2600);
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = senderName.trim();
    const cleanEmail = senderEmail.trim();
    const cleanSubject = subjectLine.trim();
    const cleanBody = messageBody.trim();
    if (!cleanName || !cleanEmail || !cleanBody) {
      setContactStatus('Please fill in your name, email, and message before opening your mail draft.');
      return;
    }

    const subject = encodeURIComponent(cleanSubject || `Portfolio inquiry from ${cleanName}`);
    const body = encodeURIComponent(`Name: ${cleanName}\nReply-To: ${cleanEmail}\n\n${cleanBody}`);
    const mailtoHref = `mailto:${PORTFOLIO_PROFILE.email}?subject=${subject}&body=${body}`;

    const anchor = document.createElement('a');
    anchor.href = mailtoHref;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setContactStatus(
      `Mail draft prepared for ${PORTFOLIO_PROFILE.email}. You can also copy the email address directly.`,
    );
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="min-h-screen w-full bg-[#010A03] relative flex flex-col items-center justify-center py-20 overflow-hidden"
    >
      {/* Subtle emerald constellation particles mirroring Hero */}
      <HeroParticlesCanvas />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4">
        {/* Centered SectionHeading ("Get In Touch") */}
        <div className="text-center space-y-4 mb-16">
          <div className="relative p-2">
            <h2
              id="contact-title"
              data-contact-title
              className="relative text-3xl md:text-5xl font-bold mb-4 tracking-tight"
            >
              <span className="text-[#E6FFE6]">Get</span>{' '}
              <span className="text-emerald-gradient">In Touch</span>
            </h2>
            <p className="text-[#A0BFA0] text-base md:text-lg max-w-2xl mx-auto">
              Let&apos;s build something reliable together — open to entry-level software engineering roles and Java backend collaborations.
            </p>
          </div>
        </div>

        {/* 2-Column Split matching abbasraza.dev */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12 mx-2 sm:mx-4">
          {/* Left: Send a Message Spotlight Card */}
          <div
            onMouseMove={handleCardMouseMove}
            className="group relative w-full rounded-xl border border-[#4FFF4B]/10 bg-[#010A03]/90 shadow-2xl h-full p-6 sm:p-8 overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100"
              style={{
                background: `radial-gradient(350px circle at ${spotlight.x}px ${spotlight.y}px, rgba(0, 255, 127, 0.1), transparent 80%)`,
              }}
            />

            <div className="relative z-10">
              <h3 className="text-2xl font-bold text-[#E6FFE6] mb-6">Send a Message</h3>

              <form onSubmit={handleContactSubmit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#E6FFE6] mb-2">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-lg bg-[#010A03] border border-[#4FFF4B]/20 text-[#E6FFE6] placeholder-[#A0BFA0]/70 focus:border-[#00FF7F] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#E6FFE6] mb-2">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="w-full px-4 py-3 rounded-lg bg-[#010A03] border border-[#4FFF4B]/20 text-[#E6FFE6] placeholder-[#A0BFA0]/70 focus:border-[#00FF7F] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-[#E6FFE6] mb-2">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={subjectLine}
                    onChange={(e) => setSubjectLine(e.target.value)}
                    placeholder="What's this about?"
                    className="w-full px-4 py-3 rounded-lg bg-[#010A03] border border-[#4FFF4B]/20 text-[#E6FFE6] placeholder-[#A0BFA0]/70 focus:border-[#00FF7F] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[#E6FFE6] mb-2">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={messageBody}
                    onChange={(e) => setMessageBody(e.target.value)}
                    placeholder="Your message..."
                    className="w-full px-4 py-3 rounded-lg bg-[#010A03] border border-[#4FFF4B]/20 text-[#E6FFE6] placeholder-[#A0BFA0]/70 focus:border-[#00FF7F] focus:outline-none transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B] text-[#010A03] font-semibold hover:opacity-95 transition-all shadow-[0_0_24px_-6px_rgba(0,255,127,0.45)]"
                >
                  <Send className="w-5 h-5" aria-hidden="true" />
                  <span>Prepare email draft</span>
                </button>

                {contactStatus && (
                  <p aria-live="polite" className="font-mono-tech text-xs text-[#00FF7F] leading-relaxed">
                    {contactStatus}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Right: Or reach out directly */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-[#E6FFE6] mb-6">Or reach out directly</h3>

            {/* Email Card */}
            <div className="group relative overflow-hidden rounded-2xl border border-[#4FFF4B]/10 bg-[#010A03]/85 p-6 hover:border-[#00FF7F]/30 transition-all duration-300">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-xl font-medium text-[#E6FFE6] group-hover:text-[#00FF7F] transition-colors mb-1">
                    Email
                  </h4>
                  <p className="text-[#A0BFA0] text-sm mb-3">Direct email</p>
                  <a
                    ref={emailCtaRef}
                    href={`mailto:${PORTFOLIO_PROFILE.email}`}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-sm text-[#00FF7F] hover:underline break-all"
                  >
                    <span>{PORTFOLIO_PROFILE.email}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#4FFF4B]/20 bg-[#051308] font-mono-tech text-xs text-[#E6FFE6] hover:border-[#00FF7F] hover:text-[#00FF7F] transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00FF7F]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy email</span>
                    </>
                  )}
                </button>
              </div>
              <span className="sr-only" aria-live="polite" aria-atomic="true">
                {copied ? 'Email address copied to clipboard.' : ''}
              </span>
            </div>

            {/* GitHub Card */}
            <a
              href={PORTFOLIO_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start justify-between relative overflow-hidden rounded-2xl border border-[#4FFF4B]/10 bg-[#010A03]/85 p-6 hover:border-[#00FF7F]/30 transition-all duration-300 w-full"
            >
              <div>
                <h4 className="text-xl font-medium text-[#E6FFE6] group-hover:text-[#00FF7F] transition-colors mb-1">
                  GitHub
                </h4>
                <p className="text-[#A0BFA0] text-sm">Check out my repositories and source code</p>
              </div>
              <ArrowUpRight
                className="w-5 h-5 text-[#4FFF4B] group-hover:text-[#00FF7F] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300 shrink-0"
                aria-hidden="true"
              />
            </a>

            {/* DIT University & Credentials Card */}
            <div
              id="education"
              className="rounded-2xl border border-[#4FFF4B]/10 bg-[#010A03]/85 p-6"
            >
              <h4 className="text-xl font-medium text-[#E6FFE6] mb-1">
                {PORTFOLIO_PROFILE.university}
              </h4>
              <p className="text-[#A0BFA0] text-sm mb-4">
                {PORTFOLIO_PROFILE.degree} · {PORTFOLIO_PROFILE.expectedGraduation}
              </p>
              <div className="pt-4 border-t border-[#4FFF4B]/10 space-y-2 text-xs text-[#C8ECC8]">
                {RECOGNITION_ITEMS.map((item) => (
                  <div key={item.index} className="flex items-baseline justify-between gap-2">
                    <span className="truncate">{item.title}</span>
                    <span className="font-mono-tech text-[11px] text-[#A0BFA0] shrink-0">
                      {item.issuer}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Unobstructed Bottom-Left Footer */}
        <footer className="mt-16 pt-6 pb-16 sm:pb-6 mx-2 sm:mx-4 border-t border-[#4FFF4B]/10 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-xs font-mono-tech text-[#A0BFA0]">
            <span>© {new Date().getFullYear()} {PORTFOLIO_PROFILE.name}</span>
            <span>{PORTFOLIO_PROFILE.location}</span>

            <button
              type="button"
              onClick={() => setShowQuietDetail((prev) => !prev)}
              aria-expanded={showQuietDetail}
              className="hover:text-[#00FF7F] transition-colors"
            >
              A quiet detail
            </button>

            <button
              type="button"
              onClick={onBackToTop}
              className="inline-flex items-center gap-1.5 hover:text-[#00FF7F] transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {showQuietDetail && (
            <p className="font-mono-tech text-xs italic text-[#00FF7F]">
              {PORTFOLIO_PROFILE.quietDetail}
            </p>
          )}
        </footer>
      </div>
    </section>
  );
}
