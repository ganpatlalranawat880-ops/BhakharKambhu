import React, { useState } from 'react';
import { Music2 } from 'lucide-react';
import type { Song } from '../types';

interface AlbumArtworkProps {
  song: Song;
}

const SLEEVE_STYLES = [
  'from-[#F5F5F7] via-[#ECECF0] to-[#E2E4E9] text-[#1D1D1F]',
  'from-[#F2F6FC] via-[#E8F0FA] to-[#DCE7F7] text-[#102A43]',
  'from-[#F7F6F4] via-[#EFECE7] to-[#E5E0D8] text-[#1D1D1F]',
  'from-[#1D1D1F] via-[#2C2C2E] to-[#141416] text-white',
];

export const AlbumArtwork: React.FC<AlbumArtworkProps> = ({ song }) => {
  const [failed, setFailed] = useState(false);

  if (song.artworkUrl && !failed) {
    return (
      <img
        src={song.artworkUrl}
        alt={`${song.title} album artwork`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
      />
    );
  }

  const styleClass = SLEEVE_STYLES[song.order % SLEEVE_STYLES.length];
  const isDark = song.order % SLEEVE_STYLES.length === 3;

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${styleClass} p-6 flex flex-col justify-between relative overflow-hidden`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`text-[11px] font-medium tracking-wide ${
            isDark ? 'text-white/60' : 'text-[#6E6E73]'
          }`}
        >
          {song.category}
        </span>
        <Music2
          className={`w-4 h-4 ${isDark ? 'text-white/50' : 'text-[#007AFF]/70'}`}
          strokeWidth={1.75}
        />
      </div>

      {/* Subtle acoustic concentric geometry */}
      <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full border border-current opacity-[0.07] pointer-events-none" />
      <div className="absolute -right-4 -bottom-4 w-32 h-32 rounded-full border border-current opacity-[0.07] pointer-events-none" />

      <div className="relative z-10 space-y-1.5">
        <p className="font-display text-lg font-semibold leading-snug tracking-tight line-clamp-3">
          {song.title}
        </p>
        <p
          className={`text-xs ${
            isDark ? 'text-white/65' : 'text-[#6E6E73]'
          }`}
        >
          Bhakhar Khambhu
        </p>
      </div>
    </div>
  );
};
