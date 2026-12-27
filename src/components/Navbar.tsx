import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import type { SiteProfile } from '../types';
import { EASE_APPLE, SPRING_SNAPPY } from '../lib/motion';
import { InstagramIcon, YouTubeIcon } from './BrandIcons';

interface NavbarProps {
  profile: SiteProfile;
  currentPage: 'home' | 'about';
  activeSection?: string;
  onNavigate: (page: 'home' | 'about', sectionId?: string) => void;
}

const NAV_ITEMS: { label: string; page: 'home' | 'about'; section?: string; href: string }[] = [
  { label: 'Home', page: 'home', section: 'home', href: '#home' },
  { label: 'About', page: 'about', href: '#about' },
  { label: 'Music', page: 'home', section: 'music', href: '#music' },
  { label: 'Videos', page: 'home', section: 'videos', href: '#videos' },
  { label: 'Gallery', page: 'home', section: 'gallery', href: '#gallery' },
  { label: 'Achievements', page: 'home', section: 'achievements', href: '#achievements' },
  { label: 'Contact', page: 'home', section: 'contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  currentPage,
  activeSection,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock page scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const isItemActive = (item: (typeof NAV_ITEMS)[number]) => {
    if (item.page === 'about') return currentPage === 'about';
    if (currentPage !== 'home') return false;
    if (item.section === 'home') return !activeSection || activeSection === 'home';
    return activeSection === item.section;
  };

  const handleNavClick = (
    e: React.MouseEvent,
    page: 'home' | 'about',
    section?: string,
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(page, section);
  };

  return (
    <header className={`sticky top-0 z-50 ios-glass-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
        {/* Left: Transparent circular logo + wordmark */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home', 'home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:rounded-lg"
          aria-label={`${profile.artistName} home`}
        >
          <img
            src={profile.logoUrl}
            alt={`${profile.artistName} logo`}
            referrerPolicy="no-referrer"
            className="w-8 h-8 object-contain transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
          <span className="font-display text-[15px] font-semibold tracking-tight text-[#1D1D1F]">
            {profile.artistName}
          </span>
        </a>

        {/* Center: Clean single-line navigation links with spring-sliding active underline */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.page, item.section)}
                aria-current={active ? 'page' : undefined}
                className={`text-[13px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 py-1.5 relative ${
                  active ? 'text-[#007AFF]' : 'text-[#1D1D1F]/72 hover:text-[#1D1D1F]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId={`nav-underline-${currentPage}`}
                    transition={SPRING_SNAPPY}
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] rounded-full bg-[#007AFF]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Social icons + Contact button */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {profile.instagramUrl && (
            <motion.a
              whileTap={{ scale: 0.92 }}
              href={profile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-8 h-8 flex items-center justify-center rounded-full text-[#1D1D1F]/70 hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-colors"
            >
              <InstagramIcon className="w-[17px] h-[17px]" />
            </motion.a>
          )}
          {profile.youtubeChannelUrl && (
            <motion.a
              whileTap={{ scale: 0.92 }}
              href={profile.youtubeChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-8 h-8 flex items-center justify-center rounded-full text-[#1D1D1F]/70 hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-colors"
            >
              <YouTubeIcon className="w-[18px] h-[18px]" />
            </motion.a>
          )}
          <motion.a
            whileTap={{ scale: 0.96 }}
            href="#contact"
            onClick={(e) => handleNavClick(e, 'home', 'contact')}
            className="ml-1 px-4 py-1.5 rounded-full bg-[#007AFF] text-white text-[13px] font-medium hover:bg-[#0062CC] transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </motion.a>
        </div>

        {/* Mobile menu button with smooth icon rotation */}
        <motion.button
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden w-10 h-10 -mr-2 flex items-center justify-center rounded-full text-[#1D1D1F] hover:bg-black/[0.05] transition-colors relative"
        >
          <AnimatePresence mode="wait" initial={false}>
            {mobileOpen ? (
              <motion.span
                key="close"
                initial={{ opacity: 0, rotate: -45, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.85 }}
                transition={{ duration: 0.16, ease: EASE_APPLE }}
                className="flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={{ opacity: 0, rotate: 45, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: -45, scale: 0.85 }}
                transition={{ duration: 0.16, ease: EASE_APPLE }}
                className="flex items-center justify-center"
              >
                <Menu className="w-5 h-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Whisper-thin scroll-linked progress hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#007AFF]/70 origin-left pointer-events-none"
      />

      {/* Animated mobile drawer with subtle backdrop & staggered links */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-x-0 top-14 bottom-0 bg-black/20 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: EASE_APPLE }}
              className="lg:hidden absolute inset-x-0 top-14 bg-white/98 backdrop-blur-xl border-b border-black/[0.08] shadow-[0_20px_44px_-16px_rgba(0,0,0,0.14)]"
            >
              <nav aria-label="Mobile navigation" className="max-w-[1200px] mx-auto px-5 py-4 flex flex-col">
                {NAV_ITEMS.map((item, idx) => {
                  const active = isItemActive(item);
                  return (
                    <motion.a
                      key={item.label}
                      href={item.href}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: idx * 0.025, ease: EASE_APPLE }}
                      onClick={(e) => handleNavClick(e, item.page, item.section)}
                      aria-current={active ? 'page' : undefined}
                      className={`py-3 text-[15px] font-medium border-b border-black/[0.05] last:border-b-0 flex items-center justify-between transition-colors ${
                        active ? 'text-[#007AFF]' : 'text-[#1D1D1F] hover:text-[#007AFF]'
                      }`}
                    >
                      {item.label}
                    </motion.a>
                  );
                })}
                <div className="pt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {profile.instagramUrl && (
                      <a
                        href={profile.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/[0.08] transition-colors"
                      >
                        <InstagramIcon className="w-[18px] h-[18px]" />
                      </a>
                    )}
                    {profile.youtubeChannelUrl && (
                      <a
                        href={profile.youtubeChannelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="YouTube"
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/[0.08] transition-colors"
                      >
                        <YouTubeIcon className="w-[19px] h-[19px]" />
                      </a>
                    )}
                  </div>
                  <a
                    href="#contact"
                    onClick={(e) => handleNavClick(e, 'home', 'contact')}
                    className="px-5 py-2.5 rounded-full bg-[#007AFF] text-white text-sm font-medium hover:bg-[#0062CC] transition-colors whitespace-nowrap"
                  >
                    Contact for Booking
                  </a>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
