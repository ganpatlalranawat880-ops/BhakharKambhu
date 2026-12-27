export type SongCategory = 'Devotional' | 'Folk' | 'Single';
export type GalleryAspect = 'portrait' | 'square' | 'landscape';
export type EnquiryStatus = 'new' | 'reviewed' | 'resolved';

export interface SiteProfile {
  artistName: string;
  fullName: string;
  tagline: string;
  heroIntro: string;
  heroImageUrl: string;
  aboutImageUrl: string;
  logoUrl: string;
  bornDate: string;
  location: string;
  profession: string;
  musicLabel: string;
  biography: string;
  featuredVideoUrl: string;
  featuredVideoTitle: string;
  featuredVideoSubtitle?: string;
  featuredVideoThumbUrl?: string;
  youtubeChannelUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  spotifyUrl?: string;
  appleMusicUrl?: string;
  jiosaavnUrl?: string;
  whatsappNumber: string;
  whatsappPrefill?: string;
  officialEmail: string;
  contactSubtitle?: string;
  footerDescription?: string;
  copyrightText: string;
  testimonialsNotice?: string;
}

export interface Song {
  id: string;
  title: string;
  category: SongCategory;
  releaseYear?: string;
  artworkUrl?: string;
  credit?: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
  order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption?: string;
  imageUrl: string;
  aspect: GalleryAspect;
  order: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role?: string;
  quote: string;
  avatarUrl?: string;
  approved: boolean;
  order: number;
}

export interface Milestone {
  id: string;
  label: string;
  title: string;
  description: string;
  order: number;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt?: Date | null;
}

export interface SiteData {
  profile: SiteProfile;
  songs: Song[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  milestones: Milestone[];
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const FIELD_LIMITS = {
  shortText: 120,
  title: 160,
  url: 400,
  imageUrl: 600,
  intro: 400,
  bio: 5000,
  quote: 600,
  message: 2000,
} as const;

export function sanitizeUrl(raw: string | undefined, maxLen = 400): string {
  const val = (raw ?? '').trim().slice(0, maxLen);
  if (!val) return '';
  if (val.startsWith('https://') || val.startsWith('http://') || val.startsWith('/')) {
    return val;
  }
  return '';
}

export function extractYouTubeVideoId(urlOrId: string): string {
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.pathname.includes('/embed/')) {
      const id = parsed.pathname.split('/embed/')[1]?.split(/[?/]/)[0];
      if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '').split(/[?/]/)[0];
      if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
    const v = parsed.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  } catch {
    // ignore invalid URL
  }
  return '40V9Z-kDGbI';
}

export function buildWhatsAppUrl(rawNumber: string, prefill?: string): string {
  const digits = rawNumber.replace(/[^\d]/g, '');
  if (!digits) return '';
  const text = (prefill || 'Hello Bhakhar Khambhu, I would like to enquire about your music and performances.').trim();
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
