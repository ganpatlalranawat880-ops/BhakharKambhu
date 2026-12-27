import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  DEFAULT_GALLERY,
  DEFAULT_MILESTONES,
  DEFAULT_PROFILE,
  DEFAULT_SITE_DATA,
  DEFAULT_SONGS,
  DEFAULT_TESTIMONIALS,
} from '../data/defaultContent';
import {
  EMAIL_REGEX,
  FIELD_LIMITS,
  extractYouTubeVideoId,
  sanitizeUrl,
  type Enquiry,
  type EnquiryStatus,
  type GalleryItem,
  type Milestone,
  type SiteData,
  type SiteProfile,
  type Song,
  type Testimonial,
} from '../types';

const app = initializeApp(firebaseConfig);
// CRITICAL: Explicitly pass firestoreDatabaseId from firebase-applet-config.json
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function toSafeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (cleaned) return cleaned;
  return `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return toSafeId(`${prefix}-${Date.now().toString(36)}-${rand}`);
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

const LEGACY_TO_HD_ASSET: Record<string, string> = {
  '/assets/aistudio/image_e9d50e85.png': '/assets/hd/hero-portrait-hd.jpg',
  '/assets/aistudio/image_25212d91.png': '/assets/hd/about-portrait-hd.jpg',
  '/assets/aistudio/image_77fcab04.png': '/assets/hd/studio-mic-hd.jpg',
  '/assets/aistudio/image_71cfb5c1.png': '/assets/hd/outdoor-water-hd.jpg',
  '/assets/aistudio/image_b2ba78f6.png': '/assets/hd/album-tera-hi-sahara-hd.jpg',
  '/assets/aistudio/image_526604f9.png': '/assets/hd/album-maiya-mhari-hd.jpg',
  '/assets/aistudio/image_1de3d566.png': '/assets/hd/devotional-portrait-hd.jpg',
  '/assets/aistudio/image_c30ef76f.png': '/assets/hd/logo-hd.png',
  '/assets/bhakhar-devotional-portrait.png': '/assets/hd/devotional-portrait-hd.jpg',
  '/assets/bhakhar-logo-transparent.png': '/assets/hd/logo-hd.png',
};

function upgradeAssetUrl(url: string | undefined): string {
  if (!url) return '';
  return LEGACY_TO_HD_ASSET[url] ?? url;
}

export async function fetchPublicSiteData(): Promise<SiteData> {
  try {
    const [profileSnap, songsSnap, gallerySnap, testimonialsSnap, milestonesSnap] =
      await Promise.all([
        getDoc(doc(db, 'settings', 'profile')),
        getDocs(query(collection(db, 'songs'), where('order', '>=', 0), orderBy('order', 'asc'), limit(50))),
        getDocs(query(collection(db, 'gallery'), where('order', '>=', 0), orderBy('order', 'asc'), limit(50))),
        getDocs(query(collection(db, 'testimonials'), where('order', '>=', 0), orderBy('order', 'asc'), limit(20))),
        getDocs(query(collection(db, 'milestones'), where('order', '>=', 0), orderBy('order', 'asc'), limit(20))),
      ]);

    const rawProfile: SiteProfile = profileSnap.exists()
      ? {
          ...DEFAULT_PROFILE,
          ...(profileSnap.data() as Partial<SiteProfile>),
        }
      : DEFAULT_PROFILE;

    const profile: SiteProfile = {
      ...rawProfile,
      heroImageUrl: upgradeAssetUrl(rawProfile.heroImageUrl) || DEFAULT_PROFILE.heroImageUrl,
      aboutImageUrl: upgradeAssetUrl(rawProfile.aboutImageUrl) || DEFAULT_PROFILE.aboutImageUrl,
      logoUrl: upgradeAssetUrl(rawProfile.logoUrl) || DEFAULT_PROFILE.logoUrl,
      featuredVideoThumbUrl: upgradeAssetUrl(rawProfile.featuredVideoThumbUrl),
    };

    const songs: Song[] = !songsSnap.empty
      ? songsSnap.docs.map((d) => {
          const data = d.data() as Omit<Song, 'id'>;
          return { id: d.id, ...data, artworkUrl: upgradeAssetUrl(data.artworkUrl) };
        })
      : DEFAULT_SONGS;

    const gallery: GalleryItem[] = !gallerySnap.empty
      ? gallerySnap.docs.map((d) => {
          const data = d.data() as Omit<GalleryItem, 'id'>;
          return { id: d.id, ...data, imageUrl: upgradeAssetUrl(data.imageUrl) };
        })
      : DEFAULT_GALLERY;

    const testimonials: Testimonial[] = !testimonialsSnap.empty
      ? testimonialsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
      : DEFAULT_TESTIMONIALS;

    const milestones: Milestone[] = !milestonesSnap.empty
      ? milestonesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Milestone, 'id'>) }))
      : DEFAULT_MILESTONES;

    return { profile, songs, gallery, testimonials, milestones };
  } catch (error) {
    console.warn('Loading default site content after Firestore read notice:', error);
    return DEFAULT_SITE_DATA;
  }
}

function buildProfilePayload(profile: SiteProfile) {
  const emailTrim = profile.officialEmail.trim().slice(0, 160);
  if (emailTrim && !EMAIL_REGEX.test(emailTrim)) {
    throw new Error('Please enter a valid official email address or leave it empty.');
  }
  return {
    artistName: profile.artistName.trim().slice(0, FIELD_LIMITS.shortText),
    fullName: profile.fullName.trim().slice(0, FIELD_LIMITS.shortText),
    tagline: profile.tagline.trim().slice(0, FIELD_LIMITS.title),
    heroIntro: profile.heroIntro.trim().slice(0, FIELD_LIMITS.intro),
    heroImageUrl: sanitizeUrl(profile.heroImageUrl, FIELD_LIMITS.imageUrl) || DEFAULT_PROFILE.heroImageUrl,
    aboutImageUrl: sanitizeUrl(profile.aboutImageUrl, FIELD_LIMITS.imageUrl) || DEFAULT_PROFILE.aboutImageUrl,
    logoUrl: sanitizeUrl(profile.logoUrl, FIELD_LIMITS.imageUrl) || DEFAULT_PROFILE.logoUrl,
    bornDate: profile.bornDate.trim().slice(0, 80),
    location: profile.location.trim().slice(0, 140),
    profession: profile.profession.trim().slice(0, 160),
    musicLabel: profile.musicLabel.trim().slice(0, 140),
    biography: profile.biography.trim().slice(0, FIELD_LIMITS.bio),
    featuredVideoUrl: (() => {
      const raw = (profile.featuredVideoUrl ?? '').trim();
      const safe = sanitizeUrl(raw, FIELD_LIMITS.url);
      if (safe) return safe;
      const vid = extractYouTubeVideoId(raw);
      return `https://www.youtube.com/embed/${vid}`;
    })(),
    featuredVideoTitle: profile.featuredVideoTitle.trim().slice(0, FIELD_LIMITS.title),
    featuredVideoSubtitle: (profile.featuredVideoSubtitle ?? '').trim().slice(0, 300),
    featuredVideoThumbUrl: sanitizeUrl(profile.featuredVideoThumbUrl, FIELD_LIMITS.imageUrl),
    youtubeChannelUrl: sanitizeUrl(profile.youtubeChannelUrl, FIELD_LIMITS.url),
    instagramUrl: sanitizeUrl(profile.instagramUrl, FIELD_LIMITS.url),
    facebookUrl: sanitizeUrl(profile.facebookUrl, FIELD_LIMITS.url),
    spotifyUrl: sanitizeUrl(profile.spotifyUrl, FIELD_LIMITS.url),
    appleMusicUrl: sanitizeUrl(profile.appleMusicUrl, FIELD_LIMITS.url),
    jiosaavnUrl: sanitizeUrl(profile.jiosaavnUrl, FIELD_LIMITS.url),
    whatsappNumber: profile.whatsappNumber.trim().slice(0, 30),
    whatsappPrefill: (profile.whatsappPrefill ?? '').trim().slice(0, 300),
    officialEmail: emailTrim,
    contactSubtitle: (profile.contactSubtitle ?? '').trim().slice(0, 240),
    footerDescription: (profile.footerDescription ?? '').trim().slice(0, 400),
    copyrightText: profile.copyrightText.trim().slice(0, 160),
    testimonialsNotice: (profile.testimonialsNotice ?? '').trim().slice(0, 240),
    updatedAt: serverTimestamp(),
  };
}

export async function saveSiteProfile(profile: SiteProfile): Promise<void> {
  const path = 'settings/profile';
  try {
    if (auth.currentUser) {
      await auth.currentUser.getIdToken();
    }
    await setDoc(doc(db, 'settings', 'profile'), buildProfilePayload(profile));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSong(song: Song): Promise<void> {
  const id = toSafeId(song.id || song.title);
  const path = `songs/${id}`;
  try {
    await setDoc(doc(db, 'songs', id), {
      title: song.title.trim().slice(0, FIELD_LIMITS.title),
      category: song.category,
      releaseYear: (song.releaseYear ?? '').trim().slice(0, 12),
      artworkUrl: sanitizeUrl(song.artworkUrl, FIELD_LIMITS.imageUrl),
      credit: (song.credit ?? '').trim().slice(0, 160),
      spotifyUrl: sanitizeUrl(song.spotifyUrl, FIELD_LIMITS.url),
      youtubeUrl: sanitizeUrl(song.youtubeUrl, FIELD_LIMITS.url),
      order: Math.max(0, Math.min(1000, Math.round(Number(song.order) || 0))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSong(id: string): Promise<void> {
  const path = `songs/${id}`;
  try {
    await deleteDoc(doc(db, 'songs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryItem(item: GalleryItem): Promise<void> {
  const id = toSafeId(item.id || item.title);
  const path = `gallery/${id}`;
  const cleanUrl = sanitizeUrl(item.imageUrl, FIELD_LIMITS.imageUrl);
  if (!cleanUrl) {
    throw new Error('Please provide a valid image URL (https:// or /assets/...).');
  }
  try {
    await setDoc(doc(db, 'gallery', id), {
      title: item.title.trim().slice(0, FIELD_LIMITS.shortText),
      caption: (item.caption ?? '').trim().slice(0, 240),
      imageUrl: cleanUrl,
      aspect: item.aspect,
      order: Math.max(0, Math.min(1000, Math.round(Number(item.order) || 0))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeGalleryItem(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTestimonial(item: Testimonial): Promise<void> {
  const id = toSafeId(item.id || item.name);
  const path = `testimonials/${id}`;
  try {
    await setDoc(doc(db, 'testimonials', id), {
      name: item.name.trim().slice(0, FIELD_LIMITS.shortText),
      role: (item.role ?? '').trim().slice(0, FIELD_LIMITS.shortText),
      quote: item.quote.trim().slice(0, FIELD_LIMITS.quote),
      avatarUrl: sanitizeUrl(item.avatarUrl, FIELD_LIMITS.imageUrl),
      approved: Boolean(item.approved),
      order: Math.max(0, Math.min(1000, Math.round(Number(item.order) || 0))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeTestimonial(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveMilestone(item: Milestone): Promise<void> {
  const id = toSafeId(item.id || item.title);
  const path = `milestones/${id}`;
  try {
    await setDoc(doc(db, 'milestones', id), {
      label: item.label.trim().slice(0, 80),
      title: item.title.trim().slice(0, 140),
      description: item.description.trim().slice(0, 400),
      order: Math.max(0, Math.min(1000, Math.round(Number(item.order) || 0))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeMilestone(id: string): Promise<void> {
  const path = `milestones/${id}`;
  try {
    await deleteDoc(doc(db, 'milestones', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitEnquiry(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = generateDocId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      name: payload.name.trim().slice(0, FIELD_LIMITS.shortText),
      email: payload.email.trim().slice(0, 160),
      subject: payload.subject.trim().slice(0, FIELD_LIMITS.title),
      message: payload.message.trim().slice(0, FIELD_LIMITS.message),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchEnquiries(): Promise<Enquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(
      collection(db, 'enquiries'),
      where('status', 'in', ['new', 'reviewed', 'resolved']),
      limit(50),
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => {
      const data = d.data();
      const rawDate = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
      return {
        id: d.id,
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        subject: String(data.subject ?? ''),
        message: String(data.message ?? ''),
        status: (data.status as EnquiryStatus) || 'new',
        createdAt: rawDate,
      };
    });
    return list.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiry(id: string): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultContent(): Promise<void> {
  let path = 'settings/profile';
  try {
    if (auth.currentUser) {
      await auth.currentUser.getIdToken();
    }
    await setDoc(doc(db, 'settings', 'profile'), buildProfilePayload(DEFAULT_PROFILE));

    path = 'songs';
    const songsBatch = writeBatch(db);
    for (const song of DEFAULT_SONGS) {
      songsBatch.set(doc(db, 'songs', song.id), {
        title: song.title,
        category: song.category,
        releaseYear: song.releaseYear ?? '',
        artworkUrl: song.artworkUrl ?? '',
        credit: song.credit ?? '',
        spotifyUrl: song.spotifyUrl ?? '',
        youtubeUrl: song.youtubeUrl ?? '',
        order: song.order,
        updatedAt: serverTimestamp(),
      });
    }
    await songsBatch.commit();

    path = 'gallery';
    const galleryBatch = writeBatch(db);
    for (const item of DEFAULT_GALLERY) {
      galleryBatch.set(doc(db, 'gallery', item.id), {
        title: item.title,
        caption: item.caption ?? '',
        imageUrl: item.imageUrl,
        aspect: item.aspect,
        order: item.order,
        updatedAt: serverTimestamp(),
      });
    }
    await galleryBatch.commit();

    path = 'testimonials';
    const testimonialsBatch = writeBatch(db);
    for (const t of DEFAULT_TESTIMONIALS) {
      testimonialsBatch.set(doc(db, 'testimonials', t.id), {
        name: t.name,
        role: t.role ?? '',
        quote: t.quote,
        avatarUrl: t.avatarUrl ?? '',
        approved: t.approved,
        order: t.order,
        updatedAt: serverTimestamp(),
      });
    }
    await testimonialsBatch.commit();

    path = 'milestones';
    const milestonesBatch = writeBatch(db);
    for (const m of DEFAULT_MILESTONES) {
      milestonesBatch.set(doc(db, 'milestones', m.id), {
        label: m.label,
        title: m.title,
        description: m.description,
        order: m.order,
        updatedAt: serverTimestamp(),
      });
    }
    await milestonesBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function uploadArtistImage(file: File, folder: string): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or smaller.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 60);
  const storageRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return await getDownloadURL(storageRef);
}
