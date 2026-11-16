import React, { useState, useEffect } from 'react';
import { 
  Hexagon, 
  Github, 
  Menu, 
  X, 
  Play,
  Film
} from 'lucide-react';
import { PageId } from '../types';

interface NavbarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  activePage, 
  onSelectPage
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (page: PageId) => {
    onSelectPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: PageId; label: string; isLive?: boolean }[] = [
    { id: 'home', label: 'HOME' },
    { id: 'dashboard', label: 'LIVE 3D MAP', isLive: true },
    { id: 'pipeline', label: 'HOW IT WORKS' },
    { id: 'case-studies', label: 'CASE STUDIES' },
    { id: 'gallery', label: 'RESEARCH' },
    { id: 'team', label: 'TEAM' }
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled || activePage !== 'home'
          ? 'bg-[#050d1a]/95 backdrop-blur-md border-b-2 border-[#00e676] shadow-[0_4px_25px_rgba(0,0,0,0.8)] py-3'
          : 'bg-[#050d1a]/80 backdrop-blur-sm border-b border-[#00e676]/40 py-4'
      }`}
    >
      {/* Decorative top gold micro-accent line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#00e676]/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo in Rotated Diamond Frame */}
        <div
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-4 cursor-pointer group shrink-0 select-none"
        >
          <div className="w-8 h-8 deco-diamond bg-[#0a1628] border border-[#00e676] shadow-[0_0_15px_rgba(0,230,118,0.3)]">
            <div className="deco-diamond-inner">
              <Hexagon className="w-4 h-4 text-[#00e676]" />
            </div>
          </div>
          <div>
            <span className="font-display font-bold text-lg sm:text-xl tracking-[0.2em] text-[#e0f4ff] flex items-center gap-1.5">
              STRATAGRID <span className="text-[#00e676]">AI</span>
            </span>
            <span className="hidden sm:block text-[9px] font-body uppercase tracking-[0.25em] text-[#4a7a9b] -mt-1">
              PUNE METROPOLITAN DIGITAL TWIN
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 text-[11px] font-body tracking-[0.2em]">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative px-3.5 py-1.5 transition-all duration-300 flex items-center gap-2 cursor-pointer uppercase font-semibold ${
                  isActive
                    ? 'text-[#00e676] bg-[#0a1628] border border-[#00e676] shadow-[0_0_12px_rgba(0,230,118,0.2)]'
                    : 'text-[#e0f4ff]/80 hover:text-[#00e676] hover:bg-[#0a1628]/60 border border-transparent'
                }`}
              >
                {item.isLive && (
                  <span className="w-1.5 h-1.5 bg-[#00e676] rotate-45 animate-pulse" />
                )}
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-[-1px] left-2 right-2 h-[2px] bg-[#00e676]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="/video_showcase.html"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#0a1628] border border-[#00e5ff]/50 text-[11px] font-body tracking-[0.15em] text-[#00e5ff] hover:text-[#00e676] hover:border-[#00e676] transition-all flex items-center gap-1.5 uppercase"
            title="Open 3-Minute Explanatory Video Showcase"
          >
            <Film className="w-3.5 h-3.5 text-[#00e5ff]" />
            <span>3-MIN VIDEO</span>
          </a>

          <a
            href="https://github.com/12karthikpra-dev/Strata_Grid"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-[#0a1628] border border-[#00e676]/50 text-[11px] font-body tracking-[0.15em] text-[#e0f4ff] hover:text-[#00e676] hover:border-[#00e676] transition-all flex items-center gap-1.5 uppercase"
          >
            <Github className="w-3.5 h-3.5 text-[#00e676]" />
            <span>ARCHIVE</span>
          </a>

          <button
            onClick={() => handleNavClick('dashboard')}
            className="px-4 py-2 bg-[#00e676] hover:bg-[#bbf7d0] text-[#050d1a] font-body font-bold text-[11px] tracking-[0.2em] transition-all shadow-[0_0_15px_rgba(0,230,118,0.35)] flex items-center gap-2 uppercase cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-[#050d1a]" />
            <span>LAUNCH MAP</span>
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#00e676] bg-[#0a1628] border border-[#00e676]/60"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#050d1a] border-b-2 border-[#00e676] px-4 py-6 space-y-2 font-body text-xs tracking-[0.2em] animate-in fade-in duration-200">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left py-2.5 px-3 flex items-center justify-between transition-colors ${
                  isActive
                    ? 'bg-[#0a1628] text-[#00e676] font-bold border-l-2 border-[#00e676]'
                    : 'text-[#e0f4ff]/80 hover:bg-[#0a1628] hover:text-[#00e676]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.isLive && (
                    <span className="w-1.5 h-1.5 bg-[#00e676] rotate-45 animate-pulse" />
                  )}
                  <span>{item.label}</span>
                </div>
                {isActive && <span className="text-[10px] text-[#00e676]">ACTIVE</span>}
              </button>
            );
          })}

          <div className="pt-4 border-t border-[#00e676]/30 space-y-2">
            <a
              href="/video_showcase.html"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 bg-[#0a1628] border border-[#00e5ff]/50 text-[#00e5ff] font-bold text-center flex items-center justify-center gap-2 tracking-[0.2em] uppercase"
            >
              <Film className="w-4 h-4 text-[#00e5ff]" />
              <span>3-MIN VIDEO SHOWCASE</span>
            </a>

            <button
              onClick={() => handleNavClick('dashboard')}
              className="w-full py-3 bg-[#00e676] text-[#050d1a] font-bold text-center flex items-center justify-center gap-2 tracking-[0.2em] uppercase"
            >
              <Play className="w-4 h-4 fill-[#050d1a]" />
              <span>OPEN 3D MAP</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
