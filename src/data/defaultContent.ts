import type { GalleryItem, Milestone, SiteData, SiteProfile, Song, Testimonial } from '../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'ganpatlal8140563519@gmail.com';

export const DEFAULT_PROFILE: SiteProfile = {
  artistName: 'Bhakhar Khambhu',
  fullName: 'Gordhan Ram',
  tagline: 'Singer · Songwriter · Musical Artist',
  heroIntro:
    'Bringing the soul of Rajasthani folk and devotional music to listeners through meaningful lyrics and music.',
  heroImageUrl: '/assets/hd/hero-portrait-hd.jpg',
  aboutImageUrl: '/assets/hd/about-portrait-hd.jpg',
  logoUrl: '/assets/hd/logo-hd.png',
  bornDate: '11 December 1989',
  location: 'Sanchore, Rajasthan, India',
  profession: 'Singer, Songwriter and Musical Artist',
  musicLabel: 'Maa Bhakti Music',
  biography: [
    'Born Gordhan Ram on 11 December 1989 in Sanchore, Rajasthan, Bhakhar Khambhu is an Indian singer, songwriter, and musical artist deeply rooted in the cultural and spiritual traditions of western Rajasthan.',
    'Through heartfelt vocals and original songwriting, his work bridges traditional Rajasthani folk expression with contemporary devotional bhajans—carrying stories of faith, reverence, and everyday devotion to listeners across India and beyond.',
    'Associated with Maa Bhakti Music, Bhakhar Khambhu brings sincerity and clarity to every composition, whether performing live devotional gatherings or releasing studio singles across YouTube, Spotify, Apple Music, and JioSaavn.',
  ].join('\n\n'),
  featuredVideoUrl: 'https://www.youtube.com/embed/40V9Z-kDGbI',
  featuredVideoTitle: 'Official Music Video',
  featuredVideoSubtitle:
    'Watch Bhakhar Khambhu perform live devotional and folk music directly from his official YouTube channel.',
  featuredVideoThumbUrl: '',
  youtubeChannelUrl: 'https://www.youtube.com/@BhakharKhambhu',
  instagramUrl: 'https://www.instagram.com/bhakharkhambhu/',
  facebookUrl: 'https://www.facebook.com/bhakhar.khambhu',
  spotifyUrl: 'https://open.spotify.com/artist/13qdj1jDmGVTDbmObUx8wW',
  appleMusicUrl: 'https://music.apple.com/in/artist/1697615432',
  jiosaavnUrl: 'https://www.jiosaavn.com/artist/bhakhar-khambhu-songs/qxZcwOeNAwk_',
  whatsappNumber: '+91 7877842233',
  whatsappPrefill:
    'Hello Bhakhar Khambhu, I would like to enquire about your music and performances.',
  officialEmail: 'Bhakharkhambhu@gmail.com',
  contactSubtitle: 'For Live Shows, Musical Collaborations and Professional Enquiries.',
  footerDescription:
    'Indian singer, songwriter, and musical artist from Sanchore, Rajasthan, dedicated to Rajasthani folk and devotional music.',
  copyrightText: '© 2026 Bhakhar Khambhu. All Rights Reserved.',
  testimonialsNotice:
    'Proposed testimonial drafts pending personal confirmation from each contributor.',
};

export const DEFAULT_SONGS: Song[] = [
  {
    id: 'tera-hi-sahara-shyam',
    title: 'Tera Hi Sahara Shyam',
    category: 'Devotional',
    releaseYear: '',
    artworkUrl: '/assets/hd/album-tera-hi-sahara-hd.jpg',
    credit: 'Singer & Lyrics: Bhakhar Khambhu · Music: Viru Nehad · Maa Bhakti Music',
    spotifyUrl: 'https://open.spotify.com/artist/13qdj1jDmGVTDbmObUx8wW',
    youtubeUrl: 'https://www.youtube.com/@BhakharKhambhu',
    order: 0,
  },
  {
    id: 'maiya-mhari-sundha-re',
    title: 'Maiya Mhari Sundha Re',
    category: 'Devotional',
    releaseYear: '',
    artworkUrl: '/assets/hd/album-maiya-mhari-hd.jpg',
    credit: 'Singer & Lyrics: Bhakhar Khambhu · Music Director: Viru Nehad · Maa Bhakti Music',
    spotifyUrl: 'https://open.spotify.com/artist/13qdj1jDmGVTDbmObUx8wW',
    youtubeUrl: 'https://www.youtube.com/@BhakharKhambhu',
    order: 1,
  },
  {
    id: 'baba-mhane-darshan-do',
    title: 'Baba Mhane Darshan Do',
    category: 'Devotional',
    releaseYear: '',
    artworkUrl: '',
    credit: 'Bhakhar Khambhu · Maa Bhakti Music',
    spotifyUrl: 'https://open.spotify.com/artist/13qdj1jDmGVTDbmObUx8wW',
    youtubeUrl: 'https://www.youtube.com/@BhakharKhambhu',
    order: 2,
  },
  {
    id: 'man-chaurasi-bhugtave',
    title: 'Man Chaurasi Bhugtave',
    category: 'Folk',
    releaseYear: '',
    artworkUrl: '',
    credit: 'Bhakhar Khambhu · Rajasthani Devotional',
    spotifyUrl: 'https://open.spotify.com/artist/13qdj1jDmGVTDbmObUx8wW',
    youtubeUrl: 'https://www.youtube.com/@BhakharKhambhu',
    order: 3,
  },
  {
    id: 'babo-mharo-kahije-runicha-ro-shyam',
    title: 'Babo Mharo Kahije Runicha Ro Shyam',
    category: 'Devotional',
    releaseYear: '',
    artworkUrl: '',
    credit: 'Bhakhar Khambhu · Maa Bhakti Music',
    spotifyUrl: 'https://open.spotify.com/artist/13qdj1jDmGVTDbmObUx8wW',
    youtubeUrl: 'https://www.youtube.com/@BhakharKhambhu',
    order: 4,
  },
  {
    id: 'baba-dhora-ri-dharti-me-mandir-baniyo',
    title: 'Baba Dhora Ri Dharti Me Mandir Baniyo',
    category: 'Folk',
    releaseYear: '',
    artworkUrl: '',
    credit: 'Bhakhar Khambhu · Rajasthani Folk & Bhajan',
    spotifyUrl: 'https://open.spotify.com/artist/13qdj1jDmGVTDbmObUx8wW',
    youtubeUrl: 'https://www.youtube.com/@BhakharKhambhu',
    order: 5,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gallery-studio-portrait',
    title: 'Artist Portrait',
    caption: 'Bhakhar Khambhu — Sanchore, Rajasthan',
    imageUrl: '/assets/hd/hero-portrait-hd.jpg',
    aspect: 'portrait',
    order: 0,
  },
  {
    id: 'gallery-recording-mic',
    title: 'In Session',
    caption: 'Recording studio session portrait',
    imageUrl: '/assets/hd/studio-mic-hd.jpg',
    aspect: 'square',
    order: 1,
  },
  {
    id: 'gallery-outdoor-plaid',
    title: 'Portrait in Sanchore',
    caption: 'Natural light artist photograph',
    imageUrl: '/assets/hd/about-portrait-hd.jpg',
    aspect: 'portrait',
    order: 2,
  },
  {
    id: 'gallery-devotional-tribute',
    title: 'Devotional Roots',
    caption: 'Paying respects in traditional saffron kurta',
    imageUrl: '/assets/hd/devotional-portrait-hd.jpg',
    aspect: 'portrait',
    order: 3,
  },
  {
    id: 'gallery-by-the-water',
    title: 'Off Stage',
    caption: 'Outdoor candid moment in Rajasthan',
    imageUrl: '/assets/hd/outdoor-water-hd.jpg',
    aspect: 'square',
    order: 4,
  },
  {
    id: 'gallery-emblem-art',
    title: 'Official Artist Emblem',
    caption: 'Transparent circular profile artwork',
    imageUrl: '/assets/hd/logo-hd.png',
    aspect: 'square',
    order: 5,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'satish-kumar',
    name: 'Satish Kumar',
    role: 'Founder of bySeek',
    quote:
      'Bhakhar Khambhu is a talented artist whose dedication to music and songwriting reflects his passion for Rajasthani culture. His musical journey is truly inspiring.',
    avatarUrl: '',
    approved: false,
    order: 0,
  },
  {
    id: 'ganpat-lal',
    name: 'Ganpat Lal',
    role: '',
    quote:
      'His passion for music and connection with people make his artistic journey special. His contribution to devotional and folk music deserves appreciation.',
    avatarUrl: '',
    approved: false,
    order: 1,
  },
  {
    id: 'dilip-khambhu',
    name: 'Dilip Khambhu',
    role: '',
    quote:
      'His creativity as a singer and songwriter brings a beautiful touch to Rajasthani music. His dedication to traditional music is admirable.',
    avatarUrl: '',
    approved: false,
    order: 2,
  },
];

export const DEFAULT_MILESTONES: Milestone[] = [
  {
    id: 'maa-bhakti-music',
    label: 'Label Association',
    title: 'Maa Bhakti Music',
    description:
      'Releasing original Rajasthani devotional songs and bhajans in association with Maa Bhakti Music.',
    order: 0,
  },
  {
    id: 'original-songwriting',
    label: 'Craft',
    title: 'Singer & Songwriter',
    description:
      'Writes and performs lyrics rooted in the folk heritage, devotion, and living culture of Sanchore, Rajasthan.',
    order: 1,
  },
  {
    id: 'streaming-presence',
    label: 'Distribution',
    title: 'Available Worldwide',
    description:
      'Verified artist presence across Spotify, Apple Music, JioSaavn, and his official YouTube channel.',
    order: 2,
  },
  {
    id: 'live-performances',
    label: 'Stage',
    title: 'Devotional & Cultural Events',
    description:
      'Available for live bhajan evenings, cultural programs, and collaborative musical projects.',
    order: 3,
  },
];

export const DEFAULT_SITE_DATA: SiteData = {
  profile: DEFAULT_PROFILE,
  songs: DEFAULT_SONGS,
  gallery: DEFAULT_GALLERY,
  testimonials: DEFAULT_TESTIMONIALS,
  milestones: DEFAULT_MILESTONES,
};

export interface OfficialDirectoryLink {
  label: string;
  subtitle: string;
  url: string;
}

export interface OfficialDirectoryGroup {
  id: 'music' | 'profiles';
  title: string;
  items: OfficialDirectoryLink[];
}

export const OFFICIAL_DIRECTORY_GROUPS: OfficialDirectoryGroup[] = [
  {
    id: 'music',
    title: 'Music, Lyrics & Credits',
    items: [
      {
        label: 'Gaana',
        subtitle: 'Streaming Artist Page',
        url: 'https://gaana.com/artist/bhakhar-khambhu',
      },
      {
        label: 'Genius',
        subtitle: 'Lyrics & Song Credits',
        url: 'https://genius.com/artists/Bhakhar-khambhu',
      },
      {
        label: 'Musixmatch',
        subtitle: 'Verified Lyrics Catalog',
        url: 'https://www.musixmatch.com/artist/Bhakhar-Khambhu',
      },
      {
        label: 'LyricsTranslate',
        subtitle: 'Lyrics & Translations',
        url: 'https://lyricstranslate.com/bhakhar-khambhu-lyrics',
      },
      {
        label: 'Discogs',
        subtitle: 'Discography Profile',
        url: 'https://www.discogs.com/user/bhakharkhambhu',
      },
      {
        label: 'Muso.AI',
        subtitle: 'Verified Music Credits',
        url: 'https://muso.ai/profile/1bff89ec-8d76-4b8b-93c5-1a5938ae2507',
      },
    ],
  },
  {
    id: 'profiles',
    title: 'Official Profiles & Identifiers',
    items: [
      {
        label: 'Google Knowledge Panel',
        subtitle: 'Official Search Profile',
        url: 'https://g.co/kgs/ESgfCP',
      },
      {
        label: 'Bio.link',
        subtitle: 'All Artist Links',
        url: 'https://bio.link/bhakharkhambhu',
      },
      {
        label: 'IMDb',
        subtitle: 'nm15845691',
        url: 'https://www.imdb.com/name/nm15845691/',
      },
      {
        label: 'TMDB',
        subtitle: 'Artist Film & Media Profile',
        url: 'https://www.themoviedb.org/person/6646296-bhakhar-khambhu',
      },
      {
        label: 'Wikidata',
        subtitle: 'Q124589415',
        url: 'https://www.wikidata.org/wiki/Q124589415',
      },
      {
        label: 'MusicBrainz',
        subtitle: 'Open Music Encyclopedia',
        url: 'https://musicbrainz.org/artist/409695bc-afe1-4ffe-9d8d-80c3be80fc7a',
      },
      {
        label: 'BookBrainz',
        subtitle: 'Author & Lyricist Record',
        url: 'https://bookbrainz.org/author/b586cff2-9f1f-40f9-bb97-a1ede2cdc52f',
      },
      {
        label: 'ORCID',
        subtitle: '0009-0000-7694-0275',
        url: 'https://orcid.org/0009-0000-7694-0275',
      },
      {
        label: 'ISNI',
        subtitle: '0000 0005 2875 9788',
        url: 'https://isni.oclc.org/cbs/xslt/DB=1.2//CMD?ACT=SRCH&IKT=8006&TRM=ISN%3A0000000528759788',
      },
      {
        label: 'RosterAtlas',
        subtitle: 'Artist Directory',
        url: 'https://rosteratlas.app/artists/bhakhar-khambhu',
      },
      {
        label: 'EverybodyWiki',
        subtitle: 'Biography Reference',
        url: 'https://en.everybodywiki.com/Bhakhar_Khambhu',
      },
    ],
  },
];
