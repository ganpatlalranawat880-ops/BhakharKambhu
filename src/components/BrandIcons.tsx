import React from 'react';

interface IconProps {
  className?: string;
}

export const InstagramIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const YouTubeIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M23.04 7.2a2.93 2.93 0 0 0-2.06-2.07C19.16 4.65 12 4.65 12 4.65s-7.16 0-8.98.48A2.93 2.93 0 0 0 .96 7.2C.48 9.03.48 12 .48 12s0 2.97.48 4.8a2.93 2.93 0 0 0 2.06 2.07c1.82.48 8.98.48 8.98.48s7.16 0 8.98-.48a2.93 2.93 0 0 0 2.06-2.07c.48-1.83.48-4.8.48-4.8s0-2.97-.48-4.8ZM9.6 15.2V8.8l5.8 3.2-5.8 3.2Z" />
  </svg>
);

export const FacebookIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.6 21v-8.2h2.76l.42-3.2h-3.18V7.55c0-.93.26-1.56 1.6-1.56h1.7V3.13A22.7 22.7 0 0 0 14.42 3c-2.46 0-4.14 1.5-4.14 4.25V9.6H7.5v3.2h2.78V21h3.32Z" />
  </svg>
);

export const SpotifyIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.59 14.42a.62.62 0 0 1-.86.21c-2.36-1.44-5.32-1.77-8.82-.97a.62.62 0 1 1-.28-1.22c3.82-.87 7.1-.5 9.75 1.12a.62.62 0 0 1 .21.86Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.7-1.66-6.82-2.14-10.01-1.17a.78.78 0 1 1-.45-1.5c3.64-1.1 8.17-.57 11.27 1.34a.78.78 0 0 1 .26 1.07Zm.11-2.84C14.68 8.94 9.33 8.76 6.24 9.7a.94.94 0 1 1-.55-1.8c3.56-1.08 9.48-.87 13.21 1.34a.94.94 0 0 1-.98 1.62Z" />
  </svg>
);

export const AppleMusicIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19.5 3.6c0-.66-.56-1.16-1.21-1.07l-8.4 1.17a1.1 1.1 0 0 0-.95 1.09v10.22a3.4 3.4 0 0 0-1.68-.44 3.16 3.16 0 0 0-3.26 3.04 3.16 3.16 0 0 0 3.26 3.04 3.2 3.2 0 0 0 3.28-3.04V8.54l7.36-1.02v5.84a3.4 3.4 0 0 0-1.68-.44 3.16 3.16 0 0 0-3.26 3.04 3.16 3.16 0 0 0 3.26 3.04 3.2 3.2 0 0 0 3.28-3.04V3.6Z" />
  </svg>
);

export const JioSaavnIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9.2" />
    <path d="M10 8.8v4.3a2.2 2.2 0 1 1-1.5-2.08" />
    <path d="M14.2 15.2a2.6 2.6 0 0 0 2.2-2.6c0-1.45-1.1-2.6-2.4-2.6-.7 0-1.2.2-1.6.5" />
    <path d="M10 8.8c1.4-.9 3.6-1.3 5.2-.5" />
  </svg>
);

export const WhatsAppIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.04 2a9.92 9.92 0 0 0-8.46 15.1L2 22l5.04-1.32A9.93 9.93 0 1 0 12.04 2Zm5.78 14.02c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.14.11-1.84-.12-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.82-4.2-4.96-4.4-.15-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.02-2.4.26-.29.58-.36.77-.36h.55c.18 0 .42-.07.66.5.24.58.82 2.01.9 2.16.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.5-.14.15-.3.3-.13.6.17.28.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.14.46.12.63-.07.17-.2.72-.84.91-1.13.2-.29.39-.24.65-.14.27.1 1.68.8 1.97.94.29.14.48.21.55.34.07.12.07.7-.17 1.38Z" />
  </svg>
);

export const MailIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
    <path d="m3.5 6 8.5 6.5L20.5 6" />
  </svg>
);
