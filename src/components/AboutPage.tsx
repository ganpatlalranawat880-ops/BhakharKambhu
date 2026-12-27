import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  Mail,
  Music2,
  Play,
} from 'lucide-react';
import type { SiteData } from '../types';
import { EASE_APPLE, itemReveal, sectionReveal } from '../lib/motion';
import { AmbientBackground } from './AmbientBackground';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { OfficialLinksDirectory } from './OfficialLinksDirectory';

interface AboutPageProps {
  data: SiteData;
  onNavigate: (page: 'home' | 'about', sectionId?: string) => void;
}

const EASE_IOS = EASE_APPLE;
const fadeSlideUp = sectionReveal;

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export const AboutPage: React.FC<AboutPageProps> = ({ data, onNavigate }) => {
  const { profile, milestones, gallery, testimonials } = data;

  const bioParagraphs = useMemo(
    () =>
      profile.biography
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    [profile.biography],
  );

  const aboutFacts = [
    { label: 'Full Name', value: profile.fullName },
    { label: 'Artist Name', value: profile.artistName },
    { label: 'Born', value: profile.bornDate },
    { label: 'From', value: profile.location },
    { label: 'Profession', value: profile.profession },
    { label: 'Label Association', value: profile.musicLabel },
  ];

  const previewPhotos = useMemo(
    () =>
      gallery
        .filter((g) => !g.imageUrl.includes('logo-hd') && !g.imageUrl.includes('transparent'))
        .slice(0, 3),
    [gallery],
  );

  const exploreCards = [
    {
      title: 'Music & Discography',
      subtitle: 'Stream singles and devotional releases across Spotify & YouTube.',
      section: 'music',
      icon: Music2,
    },
    {
      title: 'Featured Video',
      subtitle: 'Watch the official music video and explore the YouTube channel.',
      section: 'videos',
      icon: Play,
    },
    {
      title: 'Photo Gallery',
      subtitle: 'View HD studio portraits, devotional moments, and official artwork.',
      section: 'gallery',
      icon: ImageIcon,
    },
    {
      title: 'Contact & Booking',
      subtitle: 'Connect on WhatsApp or email for live shows and collaborations.',
      section: 'contact',
      icon: Mail,
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-[#1D1D1F] relative">
      <AmbientBackground />
      <Navbar profile={profile} currentPage="about" onNavigate={onNavigate} />

      <main>
        {/* Top Breadcrumb & Editorial Hero */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24">
          <motion.button
            type="button"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: EASE_IOS }}
            onClick={() => onNavigate('home', 'home')}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6E6E73] hover:text-[#007AFF] transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </motion.button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_IOS }}
              className="lg:col-span-5 lg:sticky lg:top-24 space-y-5"
            >
              <div className="aspect-[4/5] rounded-[28px] overflow-hidden bg-[#F5F5F7] shadow-[0_24px_56px_-24px_rgba(0,0,0,0.18)]">
                <img
                  src={profile.aboutImageUrl}
                  alt={`Portrait of ${profile.artistName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="flex items-center gap-3 px-1">
                <img
                  src={profile.logoUrl}
                  alt={`${profile.artistName} emblem`}
                  className="w-10 h-10 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-semibold text-[#1D1D1F] truncate">
                    {profile.artistName}
                  </p>
                  <p className="text-[12px] text-[#6E6E73] truncate">
                    {profile.location}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_IOS, delay: 0.06 }}
              className="lg:col-span-7 space-y-10"
            >
              <div className="space-y-3">
                <p className="text-[13px] font-medium text-[#007AFF]">Biography</p>
                <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.5rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#1D1D1F]">
                  About {profile.artistName}
                </h1>
                <p className="font-display text-[17px] text-[#6E6E73] font-medium">
                  {profile.tagline}
                </p>
              </div>

              <div className="space-y-5 text-[16px] sm:text-[17px] leading-[1.75] text-[#1D1D1F]/88 max-w-[62ch]">
                {bioParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-2">
                <h2 className="font-display text-[15px] font-semibold text-[#1D1D1F] mb-5">
                  Personal &amp; Artistic Details
                </h2>
                <dl className="border-t border-black/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 pt-5">
                  {aboutFacts.map((fact) => (
                    <div key={fact.label} className="pb-4 border-b border-black/[0.06]">
                      <dt className="text-[12px] font-medium text-[#6E6E73]">{fact.label}</dt>
                      <dd className="mt-1 text-[15px] font-medium text-[#1D1D1F]">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'music')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#007AFF] text-white text-[14px] font-medium hover:bg-[#0062CC] transition-colors"
                >
                  Explore Music
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F5F5F7] text-[#1D1D1F] text-[14px] font-medium hover:bg-[#EAEAEF] transition-colors"
                >
                  Contact for Booking
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Artistic Journey & Associations */}
        <section className="bg-[#FBFBFD]/86 border-y border-black/[0.06] py-20 lg:py-24">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <motion.div {...fadeSlideUp} className="max-w-xl space-y-2.5 mb-12">
              <p className="text-[13px] font-medium text-[#007AFF]">Musical Path</p>
              <h2 className="font-display text-[clamp(1.8rem,3.2vw,2.45rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
                Highlights &amp; Associations
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {milestones.map((item, idx) => (
                <motion.div
                  key={item.id}
                  {...itemReveal(idx)}
                  className="bg-white rounded-[20px] p-6 border border-black/[0.07] space-y-3"
                >
                  <p className="text-[12px] font-medium text-[#007AFF]">{item.label}</p>
                  <h3 className="font-display text-[17px] font-semibold text-[#1D1D1F] tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[#6E6E73]">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Portrait Strip linking to Full Gallery */}
        {previewPhotos.length > 0 && (
          <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-24">
            <motion.div
              {...fadeSlideUp}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
            >
              <div className="space-y-2">
                <p className="text-[13px] font-medium text-[#007AFF]">Visual Glimpse</p>
                <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
                  Behind the Voice
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('home', 'gallery')}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#007AFF] hover:text-[#0062CC] transition-colors self-start sm:self-auto"
              >
                Open Full Gallery
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {previewPhotos.map((photo, idx) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => onNavigate('home', 'gallery')}
                  whileTap={{ scale: 0.985 }}
                  {...itemReveal(idx)}
                  className="group aspect-[4/5] rounded-[22px] overflow-hidden bg-[#F5F5F7] border border-black/[0.06] text-left relative"
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/68 via-black/25 to-transparent">
                    <p className="font-display text-[14px] font-semibold text-white">
                      {photo.title}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {/* People's Words */}
        {testimonials.length > 0 && (
          <section className="bg-[#FBFBFD]/86 border-y border-black/[0.06] py-20 lg:py-24">
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
              <motion.div {...fadeSlideUp} className="max-w-2xl space-y-2 mb-10">
                <p className="text-[13px] font-medium text-[#007AFF]">People&apos;s Words</p>
                <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
                  Reflections on the Journey
                </h2>
                {profile.testimonialsNotice && (
                  <p className="text-[13px] text-[#6E6E73] pt-1">
                    {profile.testimonialsNotice}
                  </p>
                )}
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((t, idx) => (
                  <motion.blockquote
                    key={t.id}
                    {...itemReveal(idx)}
                    className="bg-white rounded-[22px] p-7 border border-black/[0.07] flex flex-col justify-between gap-6"
                  >
                    <p className="text-[15px] leading-[1.7] text-[#1D1D1F]/90">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <footer className="flex items-center gap-3 pt-4 border-t border-black/[0.06]">
                      {t.avatarUrl ? (
                        <img
                          src={t.avatarUrl}
                          alt={t.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover object-top shrink-0"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="w-10 h-10 rounded-full bg-[#F5F5F7] text-[#1D1D1F] font-display text-[12px] font-semibold flex items-center justify-center shrink-0"
                        >
                          {getInitials(t.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <cite className="not-italic font-display text-[14px] font-semibold text-[#1D1D1F] block truncate">
                          {t.name}
                        </cite>
                        {t.role && (
                          <p className="text-[12px] text-[#6E6E73] truncate">{t.role}</p>
                        )}
                      </div>
                    </footer>
                  </motion.blockquote>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Verified Profiles & Official Identifiers */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-20 lg:pt-24">
          <OfficialLinksDirectory compact />
        </section>

        {/* Connected Navigation Strip to All Sections */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <motion.div {...fadeSlideUp} className="space-y-2 mb-10">
            <p className="text-[13px] font-medium text-[#007AFF]">Continue Exploring</p>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
              More from {profile.artistName}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {exploreCards.map((card) => {
              const Icon = card.icon;
              return (
                <motion.button
                  key={card.section}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => onNavigate('home', card.section)}
                  className="group bg-white rounded-[22px] p-6 border border-black/[0.07] hover:border-[#007AFF]/40 hover:shadow-[0_18px_38px_-22px_rgba(0,122,255,0.22)] transition-[border-color,box-shadow,transform] duration-200 text-left flex flex-col justify-between gap-6 hover:-translate-y-0.5"
                >
                  <div className="space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-display text-[16px] font-semibold text-[#1D1D1F]">
                        {card.title}
                      </h3>
                      <p className="text-[13px] leading-relaxed text-[#6E6E73]">
                        {card.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[#007AFF] group-hover:translate-x-0.5 transition-transform">
                    Open
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </section>
      </main>

      <Footer profile={profile} onNavigate={onNavigate} />
    </div>
  );
};
