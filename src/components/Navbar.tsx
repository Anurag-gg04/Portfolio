import { useEffect, useState } from 'react';
import { Box, Menu, X } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';

interface NavbarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
  onEnter3D: () => void;
}

const NAV_ITEMS = [
  { id: 'about', label: 'Journey' },
  { id: 'toolkit', label: 'Skills' },
  { id: 'work', label: 'Projects' },
  { id: 'faq', label: 'FAQs' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activeSection, onNavigate, onEnter3D }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-[#010A03]/80 backdrop-blur-sm border-b border-[#4FFF4B]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('top');
            }}
            className="text-[#00FF7F] font-bold text-xl tracking-tight whitespace-nowrap shrink-0"
            aria-label={PORTFOLIO_PROFILE.name}
          >
            {PORTFOLIO_PROFILE.monogram}
          </a>

          {/* Zone 2: Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center space-x-8" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  data-active={isActive ? 'true' : 'false'}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#00FF7F]'
                      : 'text-[#E6FFE6] hover:text-[#00FF7F]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-px left-0 right-0 h-0.5 bg-[#00FF7F]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action ("3D Portfolio" Switcher) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onEnter3D}
              aria-label="Switch to 3D portfolio"
              className="hidden md:inline-flex group relative items-center gap-2 overflow-hidden rounded-md border border-[#00FF7F]/60 bg-[#010A03]/60 px-3.5 py-2 text-sm font-medium text-[#00FF7F] transition-colors duration-200 hover:text-[#010A03] cta-glow-pulse cta-glow-hover whitespace-nowrap shrink-0"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[120%]"
              />
              <Box className="w-4 h-4 relative spin-slow shrink-0" aria-hidden="true" />
              <span className="relative">3D Portfolio</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#4FFF4B]/20 text-[#E6FFE6] hover:text-[#00FF7F] transition-colors"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-[#010A03]/95 border-b border-[#4FFF4B]/15 px-4 pt-3 pb-5 space-y-2"
        >
          <nav className="flex flex-col space-y-1" aria-label="Mobile links">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#00FF7F]/10 text-[#00FF7F]'
                      : 'text-[#E6FFE6] hover:text-[#00FF7F] hover:bg-[#00FF7F]/5'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onEnter3D();
            }}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-md border border-[#00FF7F]/60 bg-gradient-to-r from-[#00FF7F] to-[#4FFF4B] px-4 py-2.5 text-sm font-semibold text-[#010A03]"
          >
            <Box className="w-4 h-4" aria-hidden="true" />
            <span>3D Portfolio</span>
          </button>
        </div>
      )}
    </header>
  );
}
