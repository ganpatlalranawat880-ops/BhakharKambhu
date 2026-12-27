import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Play,
  Send,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  EMAIL_REGEX,
  extractYouTubeVideoId,
  type GalleryItem,
  type SiteData,
  type Song,
  type SongCategory,
} from '../types';
import { submitEnquiry } from '../lib/firebase';
import { AlbumArtwork } from './AlbumArtwork';
import { AmbientBackground } from './AmbientBackground';
import {
  AppleMusicIcon,
  FacebookIcon,
  InstagramIcon,
  JioSaavnIcon,
  MailIcon,
  SpotifyIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './BrandIcons';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { OfficialLinksDirectory } from './OfficialLinksDirectory';
import { EASE_APPLE, itemReveal, sectionReveal, SPRING_SNAPPY } from '../lib/motion';

interface ArtistWebsiteProps {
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

export const ArtistWebsite: React.FC<ArtistWebsiteProps> = ({ data, onNavigate }) => {
  const { profile, songs, gallery, testimonials, milestones } = data;

  const [activeSection, setActiveSection] = useState<string>('home');
  const [musicFilter, setMusicFilter] = useState<'All' | SongCategory>('All');
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxDir, setLightboxDir] = useState<1 | -1>(1);

  // Subtle GPU-composited scroll parallax for the hero portrait
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], ['0%', '8%']);
  const heroImageScale = useTransform(heroScroll, [0, 1], [1.02, 1.08]);

  // Contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  const videoId = useMemo(
    () => extractYouTubeVideoId(profile.featuredVideoUrl),
    [profile.featuredVideoUrl],
  );
  const embedSrc = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
  const thumbnailSrc =
    profile.featuredVideoThumbUrl ||
    (!thumbFailed
      ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      : profile.heroImageUrl);

  const whatsAppHref = useMemo(
    () => buildWhatsAppUrl(profile.whatsappNumber, profile.whatsappPrefill),
    [profile.whatsappNumber, profile.whatsappPrefill],
  );
  const mailHref = profile.officialEmail ? `mailto:${profile.officialEmail}` : '';

  const filteredSongs = useMemo(() => {
    if (musicFilter === 'All') return songs;
    return songs.filter((s) => s.category === musicFilter);
  }, [songs, musicFilter]);

  const categories = useMemo(() => {
    const present = new Set(songs.map((s) => s.category));
    return ['All', ...(['Devotional', 'Folk', 'Single'] as SongCategory[]).filter((c) => present.has(c))];
  }, [songs]);

  const bioTeaser = useMemo(() => {
    const first = profile.biography
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)[0];
    return first ?? profile.heroIntro;
  }, [profile.biography, profile.heroIntro]);

  // Track visible section to keep slim sticky navbar synced
  useEffect(() => {
    const ids = ['home', 'music', 'videos', 'gallery', 'achievements', 'contact'];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxDir(1);
        setLightboxIndex((i) => (i === null ? null : (i + 1) % gallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxDir(-1);
        setLightboxIndex((i) => (i === null ? null : (i - 1 + gallery.length) % gallery.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, gallery.length]);

  useEffect(() => {
    if (!selectedSong) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSong(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedSong]);

  // Prevent background scrolling while song sheet or gallery lightbox is open
  useEffect(() => {
    if (!selectedSong && lightboxIndex === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedSong, lightboxIndex]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    const name = formName.trim();
    const email = formEmail.trim();
    const subject = formSubject.trim();
    const message = formMessage.trim();

    if (name.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (subject.length < 2) {
      setFormError('Please add a brief subject for your enquiry.');
      return;
    }
    if (message.length < 10) {
      setFormError('Please include a short message (at least 10 characters).');
      return;
    }

    setFormSubmitting(true);
    try {
      await submitEnquiry({ name, email, subject, message });
      setFormSuccess(true);
      setFormName('');
      setFormEmail('');
      setFormSubject('');
      setFormMessage('');
    } catch {
      setFormError(
        'Could not send your message right now. Please reach out directly via WhatsApp or Email.',
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  const socialPlatforms = [
    {
      name: 'Instagram',
      handle: '@bhakharkhambhu',
      url: profile.instagramUrl,
      icon: InstagramIcon,
      colorClass: 'text-[#E1306C]',
    },
    {
      name: 'YouTube',
      handle: '@BhakharKhambhu',
      url: profile.youtubeChannelUrl,
      icon: YouTubeIcon,
      colorClass: 'text-[#FF0000]',
    },
    {
      name: 'Facebook',
      handle: 'bhakhar.khambhu',
      url: profile.facebookUrl,
      icon: FacebookIcon,
      colorClass: 'text-[#1877F2]',
    },
    {
      name: 'Spotify',
      handle: 'Listen on Spotify',
      url: profile.spotifyUrl,
      icon: SpotifyIcon,
      colorClass: 'text-[#1DB954]',
    },
    {
      name: 'Apple Music',
      handle: 'Stream on Apple Music',
      url: profile.appleMusicUrl,
      icon: AppleMusicIcon,
      colorClass: 'text-[#FA243C]',
    },
    {
      name: 'JioSaavn',
      handle: 'Listen on JioSaavn',
      url: profile.jiosaavnUrl,
      icon: JioSaavnIcon,
      colorClass: 'text-[#2BC5B4]',
    },
  ].filter((p) => Boolean(p.url));

  const aboutFacts = [
    { label: 'Full Name', value: profile.fullName },
    { label: 'Artist Name', value: profile.artistName },
    { label: 'Born', value: profile.bornDate },
    { label: 'From', value: profile.location },
    { label: 'Profession', value: profile.profession },
    { label: 'Label Association', value: profile.musicLabel },
  ];

  const activeLightboxItem: GalleryItem | null =
    lightboxIndex !== null && gallery[lightboxIndex] ? gallery[lightboxIndex] : null;

  return (
    <div id="home" className="min-h-screen bg-transparent text-[#1D1D1F] relative">
      <AmbientBackground />
      <Navbar
        profile={profile}
        currentPage="home"
        activeSection={activeSection}
        onNavigate={onNavigate}
      />

      <main>
        {/* 1. HERO SECTION */}
        <section
          ref={heroRef}
          className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_IOS }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex items-center gap-3">
                <img
                  src={profile.logoUrl}
                  alt={`${profile.artistName} transparent emblem`}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 object-contain"
                />
                <p className="text-[13px] font-medium text-[#6E6E73]">
                  {profile.location}
                  <span className="mx-2 text-black/20" aria-hidden="true">·</span>
                  {profile.musicLabel}
                </p>
              </div>

              <div className="space-y-3">
                <h1 className="font-display text-[clamp(2.5rem,5.4vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.035em] text-[#1D1D1F] uppercase">
                  {profile.artistName}
                </h1>
                <p className="font-display text-lg sm:text-xl font-medium text-[#007AFF] tracking-tight">
                  {profile.tagline}
                </p>
              </div>

              <p className="text-[16px] sm:text-[18px] leading-[1.65] text-[#6E6E73] max-w-[54ch]">
                {profile.heroIntro}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <motion.a
                  whileTap={{ scale: 0.96 }}
                  href="#music"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#007AFF] text-white text-[14px] font-medium hover:bg-[#0062CC] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  Explore Music
                </motion.a>
                <motion.a
                  whileTap={{ scale: 0.96 }}
                  href="#contact"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#F5F5F7] text-[#1D1D1F] text-[14px] font-medium hover:bg-[#EAEAEF] transition-colors duration-200 whitespace-nowrap"
                >
                  Contact for Booking
                </motion.a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.72, ease: EASE_IOS, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="relative mx-auto max-w-[420px] lg:max-w-none aspect-[3/4] rounded-[28px] overflow-hidden bg-[#F5F5F7] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.18)]">
                <motion.img
                  src={profile.heroImageUrl}
                  alt={`${profile.artistName} — ${profile.fullName}`}
                  referrerPolicy="no-referrer"
                  style={{ y: heroImageY, scale: heroImageScale }}
                  className="w-full h-full object-cover object-top will-change-transform"
                />
              </div>
            </motion.div>
          </div>

          {/* Minimal full-width quick facts strip below the split */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-14 pt-8 border-t border-black/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <div>
              <p className="text-[12px] font-medium text-[#6E6E73]">Full Name</p>
              <p className="mt-1 font-display text-[15px] font-semibold text-[#1D1D1F]">
                {profile.fullName}
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-[#6E6E73]">Origin</p>
              <p className="mt-1 font-display text-[15px] font-semibold text-[#1D1D1F]">
                Sanchore, Rajasthan
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-[#6E6E73]">Genre</p>
              <p className="mt-1 font-display text-[15px] font-semibold text-[#1D1D1F]">
                Folk &amp; Devotional
              </p>
            </div>
            <div>
              <p className="text-[12px] font-medium text-[#6E6E73]">Label Association</p>
              <p className="mt-1 font-display text-[15px] font-semibold text-[#1D1D1F]">
                {profile.musicLabel}
              </p>
            </div>
          </motion.div>
        </section>

        {/* 2. ABOUT PREVIEW BAND (links to dedicated About page) */}
        <section className="bg-[#FBFBFD]/86 border-y border-black/[0.06] py-16 lg:py-22">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <motion.div
              {...fadeSlideUp}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
            >
              <div className="lg:col-span-4">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="group block w-full max-w-[320px] mx-auto lg:max-w-none aspect-[4/5] rounded-[24px] overflow-hidden bg-[#F5F5F7] shadow-[0_16px_40px_-20px_rgba(0,0,0,0.14)]"
                >
                  <img
                    src={profile.aboutImageUrl}
                    alt={`Portrait of ${profile.artistName}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </button>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <div className="space-y-2.5">
                  <p className="text-[13px] font-medium text-[#007AFF]">Biography</p>
                  <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.55rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
                    About {profile.artistName}
                  </h2>
                </div>

                <p className="text-[16px] leading-[1.72] text-[#1D1D1F]/80 max-w-[60ch]">
                  {bioTeaser}
                </p>

                <dl className="pt-2 border-t border-black/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-5">
                  {aboutFacts.slice(0, 4).map((fact) => (
                    <div key={fact.label}>
                      <dt className="text-[12px] font-medium text-[#6E6E73]">{fact.label}</dt>
                      <dd className="mt-1 text-[14px] font-medium text-[#1D1D1F]">{fact.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D1D1F] text-white text-[14px] font-medium hover:bg-[#007AFF] transition-colors"
                  >
                    Read Full Biography
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#music"
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white border border-black/[0.1] text-[14px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors"
                  >
                    View Discography
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3. MUSIC & DISCOGRAPHY */}
        <section id="music" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <motion.div
            {...fadeSlideUp}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12"
          >
            <div className="space-y-2.5">
              <p className="text-[13px] font-medium text-[#007AFF]">Selected Releases</p>
              <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.65rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
                Music &amp; Discography
              </h2>
            </div>

            {categories.length > 2 && (
              <div
                role="tablist"
                aria-label="Filter songs by category"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F5F7] self-start sm:self-auto"
              >
                {categories.map((cat) => {
                  const active = musicFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMusicFilter(cat as 'All' | SongCategory)}
                      className={`relative px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors duration-200 whitespace-nowrap ${
                        active ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="music-filter-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={musicFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_IOS }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7"
            >
              {filteredSongs.map((song, idx) => (
                <motion.article
                  key={song.id}
                  {...itemReveal(idx)}
                  className="group flex flex-col bg-white rounded-[22px] border border-black/[0.07] overflow-hidden transition-[box-shadow,transform,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_20px_44px_-22px_rgba(0,0,0,0.14)] hover:-translate-y-0.5"
                >
                  <div className="aspect-square w-full overflow-hidden bg-[#F5F5F7] relative">
                    <AlbumArtwork song={song} />
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() => setSelectedSong(song)}
                      aria-label={`Listen to ${song.title}`}
                      className="absolute bottom-4 right-4 w-11 h-11 rounded-full bg-white/94 text-[#1D1D1F] flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.14)] transition-[transform,background-color,color] duration-200 hover:scale-105 hover:bg-[#007AFF] hover:text-white"
                    >
                      <Play className="w-4 h-4 ml-0.5 fill-current" />
                    </motion.button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-[12px] text-[#6E6E73]">
                        {song.category}
                        {song.releaseYear ? (
                          <>
                            <span className="mx-1.5 text-black/20" aria-hidden="true">·</span>
                            <span className="tabular-nums">{song.releaseYear}</span>
                          </>
                        ) : null}
                      </p>
                      <h3 className="font-display text-[17px] font-semibold tracking-tight text-[#1D1D1F] leading-snug">
                        {song.title}
                      </h3>
                      {song.credit && (
                        <p className="text-[13px] text-[#6E6E73] line-clamp-2">{song.credit}</p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedSong(song)}
                        className="text-[13px] font-medium text-[#007AFF] hover:text-[#0062CC] transition-colors inline-flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Listen
                      </button>

                      <div className="flex items-center gap-1.5">
                        {(song.spotifyUrl || profile.spotifyUrl) && (
                          <a
                            href={song.spotifyUrl || profile.spotifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${song.title} on Spotify`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium text-[#1D1D1F] hover:bg-[#EAEAEF] transition-colors"
                          >
                            <SpotifyIcon className="w-3.5 h-3.5 text-[#1DB954]" />
                            Spotify
                          </a>
                        )}
                        {(song.youtubeUrl || profile.youtubeChannelUrl) && (
                          <a
                            href={song.youtubeUrl || profile.youtubeChannelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${song.title} on YouTube`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium text-[#1D1D1F] hover:bg-[#EAEAEF] transition-colors"
                          >
                            <YouTubeIcon className="w-3.5 h-3.5 text-[#FF0000]" />
                            YouTube
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* 4. FEATURED VIDEO */}
        <section id="videos" className="bg-[#FBFBFD]/86 border-y border-black/[0.06] py-20 lg:py-28">
          <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
            <motion.div {...fadeSlideUp} className="text-center max-w-2xl mx-auto space-y-3 mb-10">
              <p className="text-[13px] font-medium text-[#007AFF]">Featured Video</p>
              <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.65rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
                {profile.featuredVideoTitle}
              </h2>
              {profile.featuredVideoSubtitle && (
                <p className="text-[15px] sm:text-[16px] text-[#6E6E73] leading-relaxed">
                  {profile.featuredVideoSubtitle}
                </p>
              )}
            </motion.div>

            <motion.div
              {...fadeSlideUp}
              className="aspect-video w-full rounded-[24px] overflow-hidden bg-[#1D1D1F] shadow-[0_28px_60px_-28px_rgba(0,0,0,0.28)] relative"
            >
              {videoPlaying ? (
                <iframe
                  src={embedSrc}
                  title={`${profile.artistName} — ${profile.featuredVideoTitle}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setVideoPlaying(true)}
                  aria-label="Play featured YouTube video"
                  className="w-full h-full relative group block focus-visible:outline-offset-[-3px]"
                >
                  <img
                    src={thumbnailSrc}
                    alt={`${profile.artistName} featured video thumbnail`}
                    referrerPolicy="no-referrer"
                    onError={() => setThumbFailed(true)}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent transition-opacity duration-300" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full bg-white/92 backdrop-blur-md text-[#1D1D1F] flex items-center justify-center shadow-[0_14px_34px_rgba(0,0,0,0.28)] transition-transform duration-300 group-hover:scale-110">
                      <Play className="w-7 h-7 sm:w-8 sm:h-8 ml-1 fill-current" />
                    </span>
                  </div>
                  <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between text-white text-left">
                    <div>
                      <p className="font-display text-base sm:text-lg font-semibold leading-tight">
                        {profile.artistName}
                      </p>
                      <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                        Click to watch official video
                      </p>
                    </div>
                  </div>
                </button>
              )}
            </motion.div>

            {profile.youtubeChannelUrl && (
              <div className="mt-8 text-center">
                <a
                  href={profile.youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-black/[0.1] text-[14px] font-medium text-[#1D1D1F] hover:border-black/25 hover:bg-[#F5F5F7] transition-colors"
                >
                  <YouTubeIcon className="w-4 h-4 text-[#FF0000]" />
                  Explore More Videos
                  <ArrowUpRight className="w-4 h-4 text-[#6E6E73]" />
                </a>
              </div>
            )}
          </div>
        </section>

        {/* 5. PHOTO GALLERY */}
        <section id="gallery" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <motion.div {...fadeSlideUp} className="space-y-2.5 mb-12">
            <p className="text-[13px] font-medium text-[#007AFF]">Visual Archive</p>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.65rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
              Photo Gallery
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((item, idx) => {
              const isLogo =
                item.imageUrl.includes('transparent') || item.imageUrl.includes('logo-hd');
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    setLightboxDir(1);
                    setLightboxIndex(idx);
                  }}
                  {...itemReveal(idx)}
                  aria-label={`View full size: ${item.title}`}
                  className="group relative aspect-[4/5] rounded-[22px] overflow-hidden bg-[#F5F5F7] text-left border border-black/[0.06] focus-visible:outline-offset-2"
                >
                  {isLogo ? (
                    <div className="w-full h-full flex items-center justify-center p-10 bg-white">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/72 via-black/30 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300">
                    <p className="font-display text-[15px] font-semibold text-white">
                      {item.title}
                    </p>
                    {item.caption && (
                      <p className="text-[12px] text-white/80 mt-0.5">{item.caption}</p>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* 6. ARTISTIC JOURNEY & HIGHLIGHTS (Verified, no invented awards) */}
        <section id="achievements" className="bg-[#FBFBFD]/86 border-y border-black/[0.06] py-20 lg:py-24">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <motion.div {...fadeSlideUp} className="max-w-xl space-y-2.5 mb-12">
              <p className="text-[13px] font-medium text-[#007AFF]">Artistic Journey</p>
              <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.65rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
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

        {/* 7. PEOPLE'S WORDS (Testimonials) */}
        <section id="words" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <motion.div {...fadeSlideUp} className="max-w-2xl space-y-2.5 mb-12">
            <p className="text-[13px] font-medium text-[#007AFF]">People&apos;s Words</p>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.65rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
              Reflections on the Music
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
                className="bg-[#F5F5F7] rounded-[24px] p-7 flex flex-col justify-between gap-7"
              >
                <p className="text-[15px] leading-[1.7] text-[#1D1D1F]/90">
                  &ldquo;{t.quote}&rdquo;
                </p>

                <footer className="flex items-center gap-3.5 pt-4 border-t border-black/[0.06]">
                  {t.avatarUrl ? (
                    <img
                      src={t.avatarUrl}
                      alt={t.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover object-top shrink-0"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-11 h-11 rounded-full bg-white text-[#1D1D1F] font-display text-[13px] font-semibold flex items-center justify-center border border-black/[0.08] shrink-0"
                    >
                      {getInitials(t.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <cite className="not-italic font-display text-[15px] font-semibold text-[#1D1D1F] block truncate">
                      {t.name}
                    </cite>
                    {t.role && (
                      <p className="text-[13px] text-[#6E6E73] truncate">{t.role}</p>
                    )}
                  </div>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </section>

        {/* 8. SOCIAL MEDIA & STREAMING PLATFORMS */}
        <section className="bg-[#FBFBFD]/86 border-y border-black/[0.06] py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <motion.div {...fadeSlideUp} className="space-y-2 mb-9">
              <p className="text-[13px] font-medium text-[#007AFF]">Listen &amp; Follow</p>
              <h2 className="font-display text-[clamp(1.65rem,2.8vw,2.15rem)] font-bold tracking-[-0.02em] text-[#1D1D1F]">
                Official Platforms
              </h2>
            </motion.div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {socialPlatforms.map((platform) => {
                const Icon = platform.icon;
                return (
                  <motion.a
                    key={platform.name}
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{ scale: 0.97 }}
                    className="group bg-white rounded-[18px] p-5 border border-black/[0.07] hover:border-black/20 hover:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.12)] transition-[border-color,box-shadow,transform] duration-200 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-6 h-6 ${platform.colorClass}`} />
                      <ArrowUpRight className="w-4 h-4 text-[#6E6E73]/60 group-hover:text-[#1D1D1F] transition-colors" />
                    </div>
                    <div>
                      <p className="font-display text-[14px] font-semibold text-[#1D1D1F]">
                        {platform.name}
                      </p>
                      <p className="text-[12px] text-[#6E6E73] truncate mt-0.5">
                        {platform.handle}
                      </p>
                    </div>
                  </motion.a>
                );
              })}
            </div>

            <OfficialLinksDirectory />
          </div>
        </section>

        {/* 9. CONTACT & BOOKING (WhatsApp + Email ONLY — NO phone call button!) */}
        <section id="contact" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <motion.div {...fadeSlideUp} className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <p className="text-[13px] font-medium text-[#007AFF]">Contact &amp; Booking</p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,2.85rem)] font-bold tracking-[-0.025em] text-[#1D1D1F]">
              Get In Touch
            </h2>
            <p className="text-[16px] text-[#6E6E73] leading-relaxed">
              {profile.contactSubtitle ||
                'For Live Shows, Musical Collaborations and Professional Enquiries.'}
            </p>
          </motion.div>

          {/* Two Minimalist Contact Cards: WhatsApp & Email ONLY */}
          <motion.div
            {...fadeSlideUp}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-14"
          >
            {/* WhatsApp Contact Card */}
            <div className="group bg-[#FBFBFD] rounded-[24px] p-8 border border-black/[0.08] hover:border-[#25D366]/45 hover:bg-white hover:shadow-[0_20px_44px_-22px_rgba(37,211,102,0.22)] transition-all duration-300 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#25D366]/12 flex items-center justify-center">
                  <WhatsAppIcon className="w-6 h-6 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1D1D1F]">
                    WhatsApp Contact
                  </h3>
                  <p className="mt-1 text-[15px] text-[#6E6E73]">
                    Quick enquiry via official WhatsApp
                  </p>
                </div>
              </div>

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 rounded-full bg-[#25D366] text-white text-[14px] font-medium hover:bg-[#1EBE5D] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>

            {/* Email Contact Card */}
            <div className="group bg-[#FBFBFD] rounded-[24px] p-8 border border-black/[0.08] hover:border-[#007AFF]/45 hover:bg-white hover:shadow-[0_20px_44px_-22px_rgba(0,122,255,0.2)] transition-all duration-300 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#007AFF]/10 flex items-center justify-center">
                  <MailIcon className="w-6 h-6 text-[#007AFF]" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1D1D1F]">
                    Email Contact
                  </h3>
                  <p className="mt-1 text-[15px] text-[#6E6E73] break-all">
                    {profile.officialEmail}
                  </p>
                </div>
              </div>

              {mailHref ? (
                <a
                  href={mailHref}
                  className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 rounded-full bg-[#007AFF] text-white text-[14px] font-medium hover:bg-[#0062CC] transition-colors"
                >
                  <MailIcon className="w-4 h-4" />
                  Send an Email
                </a>
              ) : (
                <span className="inline-flex items-center justify-center w-full px-6 py-3 rounded-full bg-[#F5F5F7] text-[#6E6E73] text-[14px] font-medium">
                  Email Not Configured
                </span>
              )}
            </div>
          </motion.div>

          {/* Direct Booking & Enquiry Form (Saved to Firestore) */}
          <motion.div
            {...fadeSlideUp}
            className="max-w-4xl mx-auto bg-white rounded-[24px] border border-black/[0.08] p-7 sm:p-10"
          >
            <div className="mb-7 space-y-1">
              <h3 className="font-display text-xl font-semibold text-[#1D1D1F]">
                Send an Enquiry
              </h3>
              <p className="text-[14px] text-[#6E6E73]">
                Write directly to Bhakhar Khambhu&apos;s team regarding live shows, collaborations, or media requests.
              </p>
            </div>

            {formSuccess ? (
              <div
                role="status"
                className="rounded-2xl bg-[#F5F5F7] p-7 text-center space-y-3"
              >
                <CheckCircle2 className="w-9 h-9 text-[#007AFF] mx-auto" />
                <p className="font-display text-lg font-semibold text-[#1D1D1F]">
                  Thank you for reaching out
                </p>
                <p className="text-[14px] text-[#6E6E73] max-w-md mx-auto">
                  Your enquiry has been received and recorded safely. We will get back to you soon.
                </p>
                <button
                  type="button"
                  onClick={() => setFormSuccess(false)}
                  className="mt-2 px-5 py-2 rounded-full bg-white border border-black/[0.1] text-[13px] font-medium text-[#1D1D1F] hover:bg-[#EAEAEF] transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-[13px] font-medium text-[#1D1D1F]">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={120}
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F5F7] border border-transparent text-[15px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:bg-white focus:border-[#007AFF] focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-[13px] font-medium text-[#1D1D1F]">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={160}
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F5F7] border border-transparent text-[15px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:bg-white focus:border-[#007AFF] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="text-[13px] font-medium text-[#1D1D1F]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={160}
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    placeholder="Live show booking, collaboration, or enquiry"
                    className="w-full px-4 py-3 rounded-xl bg-[#F5F5F7] border border-transparent text-[15px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:bg-white focus:border-[#007AFF] focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="text-[13px] font-medium text-[#1D1D1F]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    maxLength={2000}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Share your event date, location, or collaboration details..."
                    className="w-full px-4 py-3 rounded-xl bg-[#F5F5F7] border border-transparent text-[15px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:bg-white focus:border-[#007AFF] focus:outline-none transition-colors resize-y"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-[13px] text-red-600 font-medium">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-end pt-1">
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#1D1D1F] text-white text-[14px] font-medium hover:bg-[#007AFF] transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {formSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </section>
      </main>

      {/* 10. SHARED FOOTER */}
      <Footer profile={profile} onNavigate={onNavigate} />

      {/* Song Listen Sheet Modal */}
      <AnimatePresence>
        {selectedSong && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedSong(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Listen to ${selectedSong.title}`}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.22, ease: EASE_IOS }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[26px] max-w-md w-full overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.28)]"
            >
              <div className="aspect-square max-h-[300px] w-full overflow-hidden bg-[#F5F5F7] relative">
                <AlbumArtwork song={selectedSong} />
                <button
                  type="button"
                  onClick={() => setSelectedSong(null)}
                  aria-label="Close"
                  className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur text-[#1D1D1F] flex items-center justify-center hover:bg-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div className="space-y-1">
                  <p className="text-[12px] text-[#6E6E73]">
                    {selectedSong.category}
                    {selectedSong.releaseYear ? ` · ${selectedSong.releaseYear}` : ''}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#1D1D1F]">
                    {selectedSong.title}
                  </h3>
                  {selectedSong.credit && (
                    <p className="text-[13px] text-[#6E6E73]">{selectedSong.credit}</p>
                  )}
                </div>

                <div className="space-y-2.5">
                  {(selectedSong.spotifyUrl || profile.spotifyUrl) && (
                    <a
                      href={selectedSong.spotifyUrl || profile.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#F5F5F7] hover:bg-[#EAEAEF] transition-colors text-[14px] font-medium text-[#1D1D1F]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <SpotifyIcon className="w-5 h-5 text-[#1DB954]" />
                        Stream on Spotify
                      </span>
                      <ExternalLink className="w-4 h-4 text-[#6E6E73]" />
                    </a>
                  )}
                  {(selectedSong.youtubeUrl || profile.youtubeChannelUrl) && (
                    <a
                      href={selectedSong.youtubeUrl || profile.youtubeChannelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#F5F5F7] hover:bg-[#EAEAEF] transition-colors text-[14px] font-medium text-[#1D1D1F]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <YouTubeIcon className="w-5 h-5 text-[#FF0000]" />
                        Watch on YouTube
                      </span>
                      <ExternalLink className="w-4 h-4 text-[#6E6E73]" />
                    </a>
                  )}
                  {profile.appleMusicUrl && (
                    <a
                      href={profile.appleMusicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#F5F5F7] hover:bg-[#EAEAEF] transition-colors text-[14px] font-medium text-[#1D1D1F]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <AppleMusicIcon className="w-5 h-5 text-[#FA243C]" />
                        Listen on Apple Music
                      </span>
                      <ExternalLink className="w-4 h-4 text-[#6E6E73]" />
                    </a>
                  )}
                  {profile.jiosaavnUrl && (
                    <a
                      href={profile.jiosaavnUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-[#F5F5F7] hover:bg-[#EAEAEF] transition-colors text-[14px] font-medium text-[#1D1D1F]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <JioSaavnIcon className="w-5 h-5 text-[#2BC5B4]" />
                        Play on JioSaavn
                      </span>
                      <ExternalLink className="w-4 h-4 text-[#6E6E73]" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gallery Fullscreen Lightbox with smooth directional slide */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_IOS }}
            className="fixed inset-0 z-50 bg-black/94 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="fixed top-5 right-5 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </motion.button>

            {gallery.length > 1 && (
              <>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxDir(-1);
                    setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length);
                  }}
                  aria-label="Previous image"
                  className="fixed left-4 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxDir(1);
                    setLightboxIndex((lightboxIndex + 1) % gallery.length);
                  }}
                  aria-label="Next image"
                  className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeLightboxItem.id}
                initial={{ opacity: 0, x: lightboxDir * 28, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: lightboxDir * -28, scale: 0.97 }}
                transition={{ duration: 0.24, ease: EASE_IOS }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-4xl w-full flex flex-col items-center gap-4"
              >
                <img
                  src={activeLightboxItem.imageUrl}
                  alt={activeLightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[76vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl"
                />
                <div className="text-center text-white space-y-1">
                  <p className="font-display text-base font-semibold">{activeLightboxItem.title}</p>
                  {activeLightboxItem.caption && (
                    <p className="text-sm text-white/75">{activeLightboxItem.caption}</p>
                  )}
                  <p className="text-xs text-white/50 tabular-nums">
                    {lightboxIndex + 1} / {gallery.length}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
