import React, { useState, useEffect } from 'react';
import { 
  Hexagon, 
  Github, 
  Menu, 
  X, 
  Play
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

  const handleLaunchMap = () => {
    const alreadyOnDashboard = activePage === 'dashboard';
    onSelectPage('dashboard');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.dispatchEvent(
      new CustomEvent('stratagrid_launch_map', {
        detail: { openPlanner: alreadyOnDashboard }
      })
    );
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
          ? 'bg-white/95 backdrop-blur-md border-b-2 border-[#059669] shadow-[0_4px_20px_rgba(15,23,42,0.08)] py-3'
          : 'bg-white/90 backdrop-blur-sm border-b border-[#059669]/30 py-4'
      }`}
    >
      {/* Decorative top emerald micro-accent line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#059669]/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
        {/* Brand Logo in Rotated Diamond Frame */}
        <div
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-3 cursor-pointer group shrink-0 select-none"
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 deco-diamond bg-emerald-50 border border-[#059669] shadow-[0_0_12px_rgba(5,150,105,0.2)]">
            <div className="deco-diamond-inner">
              <Hexagon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#059669]" />
            </div>
          </div>
          <div>
            <span className="font-display font-bold text-base sm:text-lg xl:text-xl tracking-[0.16em] text-slate-900 flex items-center gap-1.5 whitespace-nowrap">
              STRATAGRID <span className="text-[#059669]">AI</span>
            </span>
            <span className="hidden xl:block text-[9px] font-body uppercase tracking-[0.22em] text-slate-500 -mt-1 whitespace-nowrap">
              PUNE METROPOLITAN DIGITAL TWIN
            </span>
          </div>
        </div>

        {/* Desktop Nav Links (lg+ single-row, never wraps) */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-[10px] xl:text-[11px] font-body tracking-[0.12em] xl:tracking-[0.16em]">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative px-2.5 xl:px-3 py-1.5 transition-all duration-300 flex items-center gap-1.5 cursor-pointer uppercase font-semibold whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#047857] bg-emerald-50 border border-[#059669] shadow-sm'
                    : 'text-slate-700 hover:text-[#047857] hover:bg-emerald-50/60 border border-transparent'
                }`}
              >
                {item.isLive && (
                  <span className="w-1.5 h-1.5 bg-[#059669] rotate-45 animate-pulse shrink-0" />
                )}
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-[-1px] left-2 right-2 h-[2px] bg-[#059669]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://github.com/12karthikpra-dev/Strata_Grid"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex px-2.5 py-1.5 bg-white border border-slate-300 text-[10px] xl:text-[11px] font-body tracking-[0.12em] text-slate-700 hover:text-[#047857] hover:border-[#059669] transition-all items-center gap-1.5 uppercase whitespace-nowrap"
          >
            <Github className="w-3.5 h-3.5 text-[#059669]" />
            <span>ARCHIVE</span>
          </a>

          <button
            onClick={handleLaunchMap}
            className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#059669] hover:bg-[#047857] text-white font-body font-bold text-[10px] sm:text-[11px] tracking-[0.14em] transition-all shadow-[0_2px_12px_rgba(5,150,105,0.3)] flex items-center gap-1.5 uppercase cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white" />
            <span>LAUNCH MAP</span>
          </button>

          {/* Mobile/Tablet Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex lg:hidden p-1.5 text-[#047857] bg-white border border-[#059669]/60 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b-2 border-[#059669] px-4 py-5 space-y-2 font-body text-xs tracking-[0.18em] animate-in fade-in duration-200">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left py-2.5 px-3 flex items-center justify-between transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-[#047857] font-bold border-l-2 border-[#059669]'
                    : 'text-slate-700 hover:bg-emerald-50/70 hover:text-[#047857]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.isLive && (
                    <span className="w-1.5 h-1.5 bg-[#059669] rotate-45 animate-pulse" />
                  )}
                  <span>{item.label}</span>
                </div>
                {isActive && <span className="text-[10px] text-[#047857]">ACTIVE</span>}
              </button>
            );
          })}

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <button
              onClick={handleLaunchMap}
              className="w-full py-3 bg-[#059669] text-white font-bold text-center flex items-center justify-center gap-2 tracking-[0.2em] uppercase cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>LAUNCH MAP</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
