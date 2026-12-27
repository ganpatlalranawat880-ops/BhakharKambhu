import React, { useMemo } from 'react';
import { ArrowUp } from 'lucide-react';
import { buildWhatsAppUrl, type SiteProfile } from '../types';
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

export type AppPage = 'home' | 'about' | 'admin';

interface FooterProps {
  profile: SiteProfile;
  onNavigate: (page: 'home' | 'about', sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ profile, onNavigate }) => {
  const whatsAppHref = useMemo(
    () => buildWhatsAppUrl(profile.whatsappNumber, profile.whatsappPrefill),
    [profile.whatsappNumber, profile.whatsappPrefill],
  );
  const mailHref = profile.officialEmail ? `mailto:${profile.officialEmail}` : '';

  const socialPlatforms = [
    { name: 'Instagram', url: profile.instagramUrl, icon: InstagramIcon },
    { name: 'YouTube', url: profile.youtubeChannelUrl, icon: YouTubeIcon },
    { name: 'Facebook', url: profile.facebookUrl, icon: FacebookIcon },
    { name: 'Spotify', url: profile.spotifyUrl, icon: SpotifyIcon },
    { name: 'Apple Music', url: profile.appleMusicUrl, icon: AppleMusicIcon },
    { name: 'JioSaavn', url: profile.jiosaavnUrl, icon: JioSaavnIcon },
  ].filter((p) => Boolean(p.url));

  const quickLinks: { label: string; page: 'home' | 'about'; section?: string }[] = [
    { label: 'Home', page: 'home', section: 'home' },
    { label: 'About', page: 'about' },
    { label: 'Music', page: 'home', section: 'music' },
    { label: 'Videos', page: 'home', section: 'videos' },
    { label: 'Gallery', page: 'home', section: 'gallery' },
    { label: 'Achievements', page: 'home', section: 'achievements' },
    { label: 'Contact', page: 'home', section: 'contact' },
  ];

  return (
    <footer className="bg-white/95 border-t border-black/[0.08]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home', 'home')}
              className="flex items-center gap-3 text-left group"
            >
              <img
                src={profile.logoUrl}
                alt={profile.artistName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 object-contain transition-transform duration-200 group-hover:scale-105"
              />
              <span className="font-display text-[17px] font-semibold tracking-tight text-[#1D1D1F]">
                {profile.artistName}
              </span>
            </button>
            <p className="text-[14px] leading-relaxed text-[#6E6E73] max-w-sm">
              {profile.footerDescription ||
                'Indian singer, songwriter, and musical artist from Sanchore, Rajasthan, dedicated to Rajasthani folk and devotional music.'}
            </p>
            <div className="flex items-center gap-2 pt-1">
              {socialPlatforms.map((platform) => {
                const Icon = platform.icon;
                return (
                  <a
                    key={platform.name}
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={platform.name}
                    className="w-9 h-9 rounded-full bg-[#F5F5F7] flex items-center justify-center text-[#1D1D1F]/75 hover:text-[#1D1D1F] hover:bg-[#EAEAEF] transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[13px] font-semibold text-[#1D1D1F]">Quick Links</h4>
            <ul className="space-y-2 text-[14px] text-[#6E6E73]">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.page === 'about' ? '#about' : `#${link.section ?? 'home'}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.page, link.section);
                    }}
                    className="hover:text-[#1D1D1F] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-[13px] font-semibold text-[#1D1D1F]">Direct Contact</h4>
            <ul className="space-y-2.5 text-[14px] text-[#6E6E73]">
              <li>
                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#1D1D1F] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </li>
              {mailHref && (
                <li>
                  <a
                    href={mailHref}
                    className="inline-flex items-center gap-2 hover:text-[#1D1D1F] transition-colors break-all"
                  >
                    <MailIcon className="w-4 h-4 text-[#007AFF] shrink-0" />
                    <span>{profile.officialEmail}</span>
                  </a>
                </li>
              )}
              <li className="text-[13px] pt-1">{profile.location}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#6E6E73]">
          <p>{profile.copyrightText}</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1 text-[#1D1D1F] font-medium hover:text-[#007AFF] transition-colors"
          >
            Back to Top
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
