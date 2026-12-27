import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Database,
  Image as ImageIcon,
  Inbox,
  Link2,
  LogOut,
  MessageSquareQuote,
  Music,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User as UserIcon,
  Video,
} from 'lucide-react';
import {
  deleteEnquiry,
  fetchEnquiries,
  removeGalleryItem,
  removeMilestone,
  removeSong,
  removeTestimonial,
  saveGalleryItem,
  saveMilestone,
  saveSiteProfile,
  saveSong,
  saveTestimonial,
  seedDefaultContent,
  signInAdminWithGoogle,
  signOutAdmin,
  toSafeId,
  updateEnquiryStatus,
  uploadArtistImage,
} from '../lib/firebase';
import {
  type Enquiry,
  type EnquiryStatus,
  type GalleryAspect,
  type GalleryItem,
  type Milestone,
  type SiteData,
  type SiteProfile,
  type Song,
  type SongCategory,
  type Testimonial,
} from '../types';

type AdminTab =
  | 'profile'
  | 'songs'
  | 'gallery'
  | 'video'
  | 'testimonials'
  | 'social'
  | 'milestones'
  | 'enquiries';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  data: SiteData;
  onRefreshData: () => Promise<void>;
  onBackToSite: () => void;
}

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'profile', label: 'Profile & Bio', icon: UserIcon },
  { id: 'songs', label: 'Songs', icon: Music },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'social', label: 'Social & Contact', icon: Link2 },
  { id: 'milestones', label: 'Highlights', icon: Sparkles },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
];

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-transparent text-[14px] text-[#1D1D1F] placeholder:text-[#6E6E73]/70 focus:bg-white focus:border-[#007AFF] focus:outline-none transition-colors';

const labelClass = 'block text-[12px] font-medium text-[#6E6E73] mb-1.5';

function friendlyError(err: unknown): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message);
      if (parsed?.error) return String(parsed.error);
    } catch {
      return err.message;
    }
  }
  return 'Operation failed. Please check your permissions and try again.';
}

interface UploadFieldProps {
  label: string;
  value: string;
  folder: string;
  onChange: (url: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
  placeholder?: string;
}

const ImageInputWithUpload: React.FC<UploadFieldProps> = ({
  label,
  value,
  folder,
  onChange,
  onNotify,
  placeholder = 'https://... or /assets/...',
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadArtistImage(file, folder);
      onChange(url);
      onNotify('Image uploaded. Click Save to apply changes.');
    } catch (err) {
      onNotify(
        `Upload failed: ${friendlyError(err)}. You can also paste a direct HTTPS image URL.`,
        true,
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={600}
          className={`${inputClass} flex-1`}
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-black/[0.1] text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer whitespace-nowrap shrink-0">
          <Upload className="w-4 h-4" />
          {uploading ? 'Uploading...' : 'Upload'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>
      {value && (
        <div className="mt-2 w-16 h-16 rounded-xl overflow-hidden bg-[#F5F5F7] border border-black/[0.06]">
          <img
            src={value}
            alt="Preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>
      )}
    </div>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  authReady,
  isAdmin,
  adminChecking,
  data,
  onRefreshData,
  onBackToSite,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [profileDraft, setProfileDraft] = useState<SiteProfile>(data.profile);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  const [songDraft, setSongDraft] = useState<Song | null>(null);
  const [galleryDraft, setGalleryDraft] = useState<GalleryItem | null>(null);
  const [testimonialDraft, setTestimonialDraft] = useState<Testimonial | null>(null);
  const [milestoneDraft, setMilestoneDraft] = useState<Milestone | null>(null);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  useEffect(() => {
    setProfileDraft(data.profile);
  }, [data.profile]);

  const notify = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const loadEnquiries = useCallback(async () => {
    if (!isAdmin) return;
    setEnquiriesLoading(true);
    try {
      const list = await fetchEnquiries();
      setEnquiries(list);
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setEnquiriesLoading(false);
    }
  }, [isAdmin, notify]);

  useEffect(() => {
    if (activeTab === 'enquiries' && isAdmin) {
      void loadEnquiries();
    }
  }, [activeTab, isAdmin, loadEnquiries]);

  const handleSignIn = async () => {
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      notify(friendlyError(err), true);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveSiteProfile(profileDraft);
      await onRefreshData();
      notify('Website settings saved to database.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaults = async () => {
    setBusy(true);
    try {
      await seedDefaultContent();
      await onRefreshData();
      notify('Default artist content initialized in database.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!songDraft || !songDraft.title.trim()) return;
    setBusy(true);
    try {
      await saveSong({
        ...songDraft,
        id: songDraft.id || toSafeId(songDraft.title),
      });
      setSongDraft(null);
      await onRefreshData();
      notify('Song saved.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSong = async (id: string) => {
    setBusy(true);
    try {
      await removeSong(id);
      await onRefreshData();
      notify('Song removed.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryDraft || !galleryDraft.title.trim() || !galleryDraft.imageUrl.trim()) return;
    setBusy(true);
    try {
      await saveGalleryItem({
        ...galleryDraft,
        id: galleryDraft.id || toSafeId(galleryDraft.title),
      });
      setGalleryDraft(null);
      await onRefreshData();
      notify('Gallery photograph saved.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    setBusy(true);
    try {
      await removeGalleryItem(id);
      await onRefreshData();
      notify('Gallery photograph deleted.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialDraft || !testimonialDraft.name.trim() || !testimonialDraft.quote.trim()) return;
    setBusy(true);
    try {
      await saveTestimonial({
        ...testimonialDraft,
        id: testimonialDraft.id || toSafeId(testimonialDraft.name),
      });
      setTestimonialDraft(null);
      await onRefreshData();
      notify('Testimonial saved.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    setBusy(true);
    try {
      await removeTestimonial(id);
      await onRefreshData();
      notify('Testimonial deleted.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneDraft || !milestoneDraft.title.trim()) return;
    setBusy(true);
    try {
      await saveMilestone({
        ...milestoneDraft,
        id: milestoneDraft.id || toSafeId(milestoneDraft.title),
      });
      setMilestoneDraft(null);
      await onRefreshData();
      notify('Highlight saved.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMilestone = async (id: string) => {
    setBusy(true);
    try {
      await removeMilestone(id);
      await onRefreshData();
      notify('Highlight deleted.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    setBusy(true);
    try {
      await updateEnquiryStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      notify(`Marked enquiry as ${status}.`);
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    setBusy(true);
    try {
      await deleteEnquiry(id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      notify('Enquiry deleted.');
    } catch (err) {
      notify(friendlyError(err), true);
    } finally {
      setBusy(false);
    }
  };

  // Loading state
  if (!authReady || adminChecking) {
    return (
      <div className="min-h-screen bg-[#FBFBFD] flex items-center justify-center p-6">
        <p className="text-sm text-[#6E6E73]">Checking admin access...</p>
      </div>
    );
  }

  // Sign-in gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FBFBFD] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-[28px] border border-black/[0.08] p-8 sm:p-10 text-center space-y-6 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.12)]">
          <img
            src={data.profile.logoUrl}
            alt={data.profile.artistName}
            className="w-16 h-16 mx-auto object-contain"
          />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1D1D1F]">
              Admin Panel
            </h1>
            <p className="text-[14px] text-[#6E6E73] leading-relaxed">
              Sign in with an authorized Google account to manage Bhakhar Khambhu&apos;s songs, gallery, biography, and booking enquiries.
            </p>
          </div>
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-[#007AFF] text-white text-[14px] font-medium hover:bg-[#0062CC] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Continue with Google
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-[14px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Website
            </button>
          </div>
          {toast && (
            <p role="alert" className="text-[13px] text-red-600">
              {toast.message}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Unauthorized account gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FBFBFD] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-[28px] border border-black/[0.08] p-8 text-center space-y-5">
          <h1 className="font-display text-xl font-bold text-[#1D1D1F]">Access Restricted</h1>
          <p className="text-[14px] text-[#6E6E73] leading-relaxed">
            The signed-in account (<strong className="text-[#1D1D1F]">{user.email}</strong>) does not have administrator permission for this website.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="px-5 py-2.5 rounded-full bg-[#F5F5F7] text-[14px] font-medium text-[#1D1D1F] hover:bg-[#EAEAEF] transition-colors"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-5 py-2.5 rounded-full bg-[#007AFF] text-white text-[14px] font-medium hover:bg-[#0062CC] transition-colors"
            >
              Return to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFBFD] text-[#1D1D1F]">
      {/* Slim Admin Header */}
      <header className="sticky top-0 z-40 ios-glass-nav">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={data.profile.logoUrl}
              alt={data.profile.artistName}
              className="w-7 h-7 object-contain shrink-0"
            />
            <span className="font-display text-[15px] font-semibold tracking-tight truncate">
              {data.profile.artistName} Admin
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSeedDefaults}
              disabled={busy}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5F5F7] text-[13px] font-medium text-[#1D1D1F] hover:bg-[#EAEAEF] transition-colors disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              Sync Defaults
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-black/[0.1] bg-white text-[13px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              View Site
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.04] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav aria-label="Admin sections" className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors text-left ${
                    active
                      ? 'bg-[#007AFF] text-white'
                      : 'text-[#1D1D1F]/75 hover:bg-black/[0.04] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block mt-6 p-4 rounded-2xl bg-white border border-black/[0.06] space-y-2">
            <p className="text-[12px] font-medium text-[#6E6E73]">Signed in as</p>
            <p className="text-[13px] font-medium text-[#1D1D1F] break-all">{user.email}</p>
            <button
              type="button"
              onClick={handleSeedDefaults}
              disabled={busy}
              className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F5F5F7] text-[12px] font-medium text-[#1D1D1F] hover:bg-[#EAEAEF] transition-colors disabled:opacity-50"
            >
              <Database className="w-3.5 h-3.5" />
              Save Default Content
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {toast && (
            <div
              role="status"
              className={`rounded-2xl px-4 py-3 text-[13px] font-medium flex items-center gap-2 border ${
                toast.isError
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-[#007AFF]/8 text-[#0055B3] border-[#007AFF]/20'
              }`}
            >
              {!toast.isError && <Check className="w-4 h-4 shrink-0" />}
              <span>{toast.message}</span>
            </div>
          )}

          {/* PROFILE & BIO */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-[24px] border border-black/[0.07] p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1D1D1F]">Profile &amp; Biography</h2>
                <p className="text-[13px] text-[#6E6E73] mt-1">
                  Update the hero section, artist biography, and portraits shown on the website.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Artist Name</label>
                  <input
                    className={inputClass}
                    value={profileDraft.artistName}
                    onChange={(e) => setProfileDraft({ ...profileDraft, artistName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input
                    className={inputClass}
                    value={profileDraft.fullName}
                    onChange={(e) => setProfileDraft({ ...profileDraft, fullName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Tagline</label>
                  <input
                    className={inputClass}
                    value={profileDraft.tagline}
                    onChange={(e) => setProfileDraft({ ...profileDraft, tagline: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Born Date</label>
                  <input
                    className={inputClass}
                    value={profileDraft.bornDate}
                    onChange={(e) => setProfileDraft({ ...profileDraft, bornDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    className={inputClass}
                    value={profileDraft.location}
                    onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Profession</label>
                  <input
                    className={inputClass}
                    value={profileDraft.profession}
                    onChange={(e) => setProfileDraft({ ...profileDraft, profession: e.target.value })}
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Music Label Association</label>
                  <input
                    className={inputClass}
                    value={profileDraft.musicLabel}
                    onChange={(e) => setProfileDraft({ ...profileDraft, musicLabel: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Hero Introduction</label>
                <textarea
                  rows={2}
                  maxLength={400}
                  className={inputClass}
                  value={profileDraft.heroIntro}
                  onChange={(e) => setProfileDraft({ ...profileDraft, heroIntro: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Biography (separate paragraphs with a blank line)</label>
                <textarea
                  rows={7}
                  maxLength={5000}
                  className={inputClass}
                  value={profileDraft.biography}
                  onChange={(e) => setProfileDraft({ ...profileDraft, biography: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-4 pt-2 border-t border-black/[0.06]">
                <ImageInputWithUpload
                  label="Hero Profile Photograph"
                  value={profileDraft.heroImageUrl}
                  folder="artist"
                  onChange={(url) => setProfileDraft({ ...profileDraft, heroImageUrl: url })}
                  onNotify={notify}
                />
                <ImageInputWithUpload
                  label="About Section Photograph"
                  value={profileDraft.aboutImageUrl}
                  folder="artist"
                  onChange={(url) => setProfileDraft({ ...profileDraft, aboutImageUrl: url })}
                  onNotify={notify}
                />
                <ImageInputWithUpload
                  label="Transparent Artist Logo"
                  value={profileDraft.logoUrl}
                  folder="branding"
                  onChange={(url) => setProfileDraft({ ...profileDraft, logoUrl: url })}
                  onNotify={notify}
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-full bg-[#007AFF] text-white text-[14px] font-medium hover:bg-[#0062CC] transition-colors disabled:opacity-50"
                >
                  {busy ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {/* SONGS */}
          {activeTab === 'songs' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">Music &amp; Discography</h2>
                  <p className="text-[13px] text-[#6E6E73]">Add, edit, or delete songs and update artwork.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSongDraft({
                      id: '',
                      title: '',
                      category: 'Devotional',
                      releaseYear: '',
                      artworkUrl: '',
                      credit: 'Bhakhar Khambhu · Maa Bhakti Music',
                      spotifyUrl: data.profile.spotifyUrl || '',
                      youtubeUrl: data.profile.youtubeChannelUrl || '',
                      order: data.songs.length,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium hover:bg-[#0062CC] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Song
                </button>
              </div>

              {songDraft && (
                <form
                  onSubmit={handleSaveSong}
                  className="bg-white rounded-[24px] border border-black/[0.08] p-6 space-y-4"
                >
                  <h3 className="font-display text-base font-semibold">
                    {songDraft.id ? 'Edit Song' : 'New Song'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Song Title</label>
                      <input
                        className={inputClass}
                        required
                        maxLength={160}
                        value={songDraft.title}
                        onChange={(e) => setSongDraft({ ...songDraft, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Category</label>
                      <select
                        className={inputClass}
                        value={songDraft.category}
                        onChange={(e) =>
                          setSongDraft({ ...songDraft, category: e.target.value as SongCategory })
                        }
                      >
                        <option value="Devotional">Devotional</option>
                        <option value="Folk">Folk</option>
                        <option value="Single">Single</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Release Year (only if verified)</label>
                      <input
                        className={inputClass}
                        maxLength={12}
                        placeholder="Leave blank if unverified"
                        value={songDraft.releaseYear ?? ''}
                        onChange={(e) => setSongDraft({ ...songDraft, releaseYear: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Credits</label>
                      <input
                        className={inputClass}
                        maxLength={160}
                        value={songDraft.credit ?? ''}
                        onChange={(e) => setSongDraft({ ...songDraft, credit: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Spotify URL</label>
                      <input
                        className={inputClass}
                        value={songDraft.spotifyUrl ?? ''}
                        onChange={(e) => setSongDraft({ ...songDraft, spotifyUrl: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>YouTube URL</label>
                      <input
                        className={inputClass}
                        value={songDraft.youtubeUrl ?? ''}
                        onChange={(e) => setSongDraft({ ...songDraft, youtubeUrl: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Display Order</label>
                      <input
                        type="number"
                        min={0}
                        max={1000}
                        className={inputClass}
                        value={songDraft.order}
                        onChange={(e) =>
                          setSongDraft({ ...songDraft, order: Number(e.target.value) || 0 })
                        }
                      />
                    </div>
                  </div>
                  <ImageInputWithUpload
                    label="Album Artwork URL"
                    value={songDraft.artworkUrl ?? ''}
                    folder="artwork"
                    onChange={(url) => setSongDraft({ ...songDraft, artworkUrl: url })}
                    onNotify={notify}
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSongDraft(null)}
                      className="px-4 py-2 rounded-full bg-[#F5F5F7] text-[13px] font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium"
                    >
                      {busy ? 'Saving...' : 'Save Song'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {data.songs.map((song) => (
                  <div
                    key={song.id}
                    className="bg-white rounded-2xl border border-black/[0.07] p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F5F5F7] shrink-0 flex items-center justify-center">
                        {song.artworkUrl ? (
                          <img src={song.artworkUrl} alt={song.title} className="w-full h-full object-cover" />
                        ) : (
                          <Music className="w-5 h-5 text-[#6E6E73]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-[15px] font-semibold truncate">{song.title}</p>
                        <p className="text-[12px] text-[#6E6E73]">
                          {song.category}
                          {song.releaseYear ? ` · ${song.releaseYear}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSongDraft({ ...song })}
                        className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium hover:bg-[#EAEAEF]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSong(song.id)}
                        disabled={busy}
                        aria-label={`Delete ${song.title}`}
                        className="w-8 h-8 rounded-full text-red-600 hover:bg-red-50 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GALLERY */}
          {activeTab === 'gallery' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">Photo Gallery</h2>
                  <p className="text-[13px] text-[#6E6E73]">Add, replace, or delete artist photographs.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setGalleryDraft({
                      id: '',
                      title: '',
                      caption: '',
                      imageUrl: '',
                      aspect: 'portrait',
                      order: data.gallery.length,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Photo
                </button>
              </div>

              {galleryDraft && (
                <form
                  onSubmit={handleSaveGallery}
                  className="bg-white rounded-[24px] border border-black/[0.08] p-6 space-y-4"
                >
                  <h3 className="font-display text-base font-semibold">
                    {galleryDraft.id ? 'Edit Photograph' : 'New Photograph'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Title</label>
                      <input
                        className={inputClass}
                        required
                        maxLength={120}
                        value={galleryDraft.title}
                        onChange={(e) => setGalleryDraft({ ...galleryDraft, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Aspect</label>
                      <select
                        className={inputClass}
                        value={galleryDraft.aspect}
                        onChange={(e) =>
                          setGalleryDraft({ ...galleryDraft, aspect: e.target.value as GalleryAspect })
                        }
                      >
                        <option value="portrait">Portrait</option>
                        <option value="square">Square</option>
                        <option value="landscape">Landscape</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Caption</label>
                      <input
                        className={inputClass}
                        maxLength={240}
                        value={galleryDraft.caption ?? ''}
                        onChange={(e) => setGalleryDraft({ ...galleryDraft, caption: e.target.value })}
                      />
                    </div>
                  </div>
                  <ImageInputWithUpload
                    label="Photograph Image"
                    value={galleryDraft.imageUrl}
                    folder="gallery"
                    onChange={(url) => setGalleryDraft({ ...galleryDraft, imageUrl: url })}
                    onNotify={notify}
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setGalleryDraft(null)}
                      className="px-4 py-2 rounded-full bg-[#F5F5F7] text-[13px] font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium"
                    >
                      {busy ? 'Saving...' : 'Save Photo'}
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {data.gallery.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-black/[0.07] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-[#F5F5F7] overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold truncate">{item.title}</p>
                        {item.caption && (
                          <p className="text-[12px] text-[#6E6E73] truncate">{item.caption}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setGalleryDraft({ ...item })}
                          className="px-3 py-1 rounded-full bg-[#F5F5F7] text-[12px] font-medium"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteGallery(item.id)}
                          disabled={busy}
                          aria-label={`Delete ${item.title}`}
                          className="w-8 h-8 rounded-full text-red-600 hover:bg-red-50 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FEATURED VIDEO */}
          {activeTab === 'video' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-[24px] border border-black/[0.07] p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 className="font-display text-xl font-semibold">Featured YouTube Video</h2>
                <p className="text-[13px] text-[#6E6E73] mt-1">
                  Paste any YouTube watch, share, or embed URL to update the featured player.
                </p>
              </div>
              <div>
                <label className={labelClass}>YouTube Embed or Watch URL</label>
                <input
                  className={inputClass}
                  value={profileDraft.featuredVideoUrl}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, featuredVideoUrl: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Video Section Heading</label>
                <input
                  className={inputClass}
                  value={profileDraft.featuredVideoTitle}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, featuredVideoTitle: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Subtitle</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={profileDraft.featuredVideoSubtitle ?? ''}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, featuredVideoSubtitle: e.target.value })
                  }
                />
              </div>
              <ImageInputWithUpload
                label="Custom Thumbnail URL (optional — defaults to YouTube HD thumbnail)"
                value={profileDraft.featuredVideoThumbUrl ?? ''}
                folder="video"
                onChange={(url) =>
                  setProfileDraft({ ...profileDraft, featuredVideoThumbUrl: url })
                }
                onNotify={notify}
              />
              <div>
                <label className={labelClass}>Official YouTube Channel URL</label>
                <input
                  className={inputClass}
                  value={profileDraft.youtubeChannelUrl ?? ''}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, youtubeChannelUrl: e.target.value })
                  }
                />
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-full bg-[#007AFF] text-white text-[14px] font-medium"
                >
                  {busy ? 'Saving...' : 'Save Video Settings'}
                </button>
              </div>
            </form>
          )}

          {/* TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">People&apos;s Words</h2>
                  <p className="text-[13px] text-[#6E6E73]">
                    Manage endorsements and replace profile photos once wording is approved.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialDraft({
                      id: '',
                      name: '',
                      role: '',
                      quote: '',
                      avatarUrl: '',
                      approved: false,
                      order: data.testimonials.length,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Card
                </button>
              </div>

              <form
                onSubmit={handleSaveProfile}
                className="bg-white rounded-2xl border border-black/[0.07] p-4 flex flex-col sm:flex-row gap-3 items-end"
              >
                <div className="flex-1 w-full">
                  <label className={labelClass}>Section Draft Notice (clear once all quotes are approved)</label>
                  <input
                    className={inputClass}
                    value={profileDraft.testimonialsNotice ?? ''}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, testimonialsNotice: e.target.value })
                    }
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-xl bg-[#1D1D1F] text-white text-[13px] font-medium whitespace-nowrap"
                >
                  Update Notice
                </button>
              </form>

              {testimonialDraft && (
                <form
                  onSubmit={handleSaveTestimonial}
                  className="bg-white rounded-[24px] border border-black/[0.08] p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Name</label>
                      <input
                        className={inputClass}
                        required
                        value={testimonialDraft.name}
                        onChange={(e) =>
                          setTestimonialDraft({ ...testimonialDraft, name: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Role / Organization (optional)</label>
                      <input
                        className={inputClass}
                        value={testimonialDraft.role ?? ''}
                        onChange={(e) =>
                          setTestimonialDraft({ ...testimonialDraft, role: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Quote</label>
                    <textarea
                      rows={3}
                      required
                      maxLength={600}
                      className={inputClass}
                      value={testimonialDraft.quote}
                      onChange={(e) =>
                        setTestimonialDraft({ ...testimonialDraft, quote: e.target.value })
                      }
                    />
                  </div>
                  <ImageInputWithUpload
                    label="Profile Photograph (optional)"
                    value={testimonialDraft.avatarUrl ?? ''}
                    folder="testimonials"
                    onChange={(url) => setTestimonialDraft({ ...testimonialDraft, avatarUrl: url })}
                    onNotify={notify}
                  />
                  <label className="inline-flex items-center gap-2 text-[13px] text-[#1D1D1F]">
                    <input
                      type="checkbox"
                      checked={testimonialDraft.approved}
                      onChange={(e) =>
                        setTestimonialDraft({ ...testimonialDraft, approved: e.target.checked })
                      }
                    />
                    Approved by contributor
                  </label>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setTestimonialDraft(null)}
                      className="px-4 py-2 rounded-full bg-[#F5F5F7] text-[13px] font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium"
                    >
                      {busy ? 'Saving...' : 'Save Testimonial'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {data.testimonials.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-black/[0.07] p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-[14px] font-semibold">
                        {item.name}
                        {item.role ? <span className="font-normal text-[#6E6E73]"> · {item.role}</span> : null}
                      </p>
                      <p className="text-[13px] text-[#6E6E73] leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
                      <p className="text-[12px] text-[#6E6E73]">
                        Status: {item.approved ? 'Approved' : 'Pending approval'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setTestimonialDraft({ ...item })}
                        className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTestimonial(item.id)}
                        disabled={busy}
                        aria-label={`Delete ${item.name}`}
                        className="w-8 h-8 rounded-full text-red-600 hover:bg-red-50 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SOCIAL, CONTACT & FOOTER */}
          {activeTab === 'social' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-[24px] border border-black/[0.07] p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-semibold">Social, Contact &amp; Footer</h2>
                <p className="text-[13px] text-[#6E6E73] mt-1">
                  Manage verified music platform links, WhatsApp &amp; Email contact options, and footer copy.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Instagram URL</label>
                  <input
                    className={inputClass}
                    value={profileDraft.instagramUrl ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, instagramUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>YouTube Channel URL</label>
                  <input
                    className={inputClass}
                    value={profileDraft.youtubeChannelUrl ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, youtubeChannelUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Facebook URL</label>
                  <input
                    className={inputClass}
                    value={profileDraft.facebookUrl ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, facebookUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Spotify Artist URL</label>
                  <input
                    className={inputClass}
                    value={profileDraft.spotifyUrl ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, spotifyUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Apple Music URL</label>
                  <input
                    className={inputClass}
                    value={profileDraft.appleMusicUrl ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, appleMusicUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>JioSaavn URL</label>
                  <input
                    className={inputClass}
                    value={profileDraft.jiosaavnUrl ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, jiosaavnUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-black/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>WhatsApp Number</label>
                  <input
                    className={inputClass}
                    value={profileDraft.whatsappNumber}
                    onChange={(e) => setProfileDraft({ ...profileDraft, whatsappNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Official Email</label>
                  <input
                    type="email"
                    className={inputClass}
                    value={profileDraft.officialEmail}
                    onChange={(e) => setProfileDraft({ ...profileDraft, officialEmail: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>WhatsApp Pre-filled Message</label>
                  <input
                    className={inputClass}
                    value={profileDraft.whatsappPrefill ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, whatsappPrefill: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Contact Section Subtitle</label>
                  <input
                    className={inputClass}
                    value={profileDraft.contactSubtitle ?? ''}
                    onChange={(e) => setProfileDraft({ ...profileDraft, contactSubtitle: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-black/[0.06] space-y-4">
                <div>
                  <label className={labelClass}>Footer Description</label>
                  <textarea
                    rows={2}
                    className={inputClass}
                    value={profileDraft.footerDescription ?? ''}
                    onChange={(e) =>
                      setProfileDraft({ ...profileDraft, footerDescription: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Copyright Line</label>
                  <input
                    className={inputClass}
                    value={profileDraft.copyrightText}
                    onChange={(e) => setProfileDraft({ ...profileDraft, copyrightText: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-full bg-[#007AFF] text-white text-[14px] font-medium"
                >
                  {busy ? 'Saving...' : 'Save Links & Contact'}
                </button>
              </div>
            </form>
          )}

          {/* MILESTONES */}
          {activeTab === 'milestones' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">Highlights &amp; Associations</h2>
                  <p className="text-[13px] text-[#6E6E73]">
                    Share verified collaborations, label associations, and artistic milestones.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setMilestoneDraft({
                      id: '',
                      label: '',
                      title: '',
                      description: '',
                      order: data.milestones.length,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add Highlight
                </button>
              </div>

              {milestoneDraft && (
                <form
                  onSubmit={handleSaveMilestone}
                  className="bg-white rounded-[24px] border border-black/[0.08] p-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Label (e.g. Association, Craft)</label>
                      <input
                        className={inputClass}
                        required
                        value={milestoneDraft.label}
                        onChange={(e) => setMilestoneDraft({ ...milestoneDraft, label: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Title</label>
                      <input
                        className={inputClass}
                        required
                        value={milestoneDraft.title}
                        onChange={(e) => setMilestoneDraft({ ...milestoneDraft, title: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={3}
                      required
                      maxLength={400}
                      className={inputClass}
                      value={milestoneDraft.description}
                      onChange={(e) =>
                        setMilestoneDraft({ ...milestoneDraft, description: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setMilestoneDraft(null)}
                      className="px-4 py-2 rounded-full bg-[#F5F5F7] text-[13px] font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2 rounded-full bg-[#007AFF] text-white text-[13px] font-medium"
                    >
                      {busy ? 'Saving...' : 'Save Highlight'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {data.milestones.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-black/[0.07] p-5 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-[12px] font-medium text-[#007AFF]">{item.label}</p>
                      <p className="font-display text-[15px] font-semibold">{item.title}</p>
                      <p className="text-[13px] text-[#6E6E73]">{item.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setMilestoneDraft({ ...item })}
                        className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteMilestone(item.id)}
                        disabled={busy}
                        aria-label={`Delete ${item.title}`}
                        className="w-8 h-8 rounded-full text-red-600 hover:bg-red-50 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ENQUIRIES (Admin-only PII) */}
          {activeTab === 'enquiries' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold">Booking Enquiries</h2>
                  <p className="text-[13px] text-[#6E6E73]">
                    Private messages submitted via the contact form. Visible only to administrators.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadEnquiries()}
                  disabled={enquiriesLoading}
                  className="px-4 py-2 rounded-full bg-[#F5F5F7] text-[13px] font-medium hover:bg-[#EAEAEF]"
                >
                  {enquiriesLoading ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>

              {enquiriesLoading ? (
                <div className="bg-white rounded-2xl border border-black/[0.07] p-8 text-center text-sm text-[#6E6E73]">
                  Loading enquiries...
                </div>
              ) : enquiries.length === 0 ? (
                <div className="bg-white rounded-2xl border border-black/[0.07] p-10 text-center space-y-2">
                  <Inbox className="w-7 h-7 text-[#6E6E73] mx-auto" />
                  <p className="text-[14px] font-medium text-[#1D1D1F]">No enquiries yet</p>
                  <p className="text-[13px] text-[#6E6E73]">
                    Messages submitted through the contact form will appear here securely.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="bg-white rounded-2xl border border-black/[0.07] p-6 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="font-display text-[15px] font-semibold text-[#1D1D1F]">
                            {enq.subject}
                          </p>
                          <p className="text-[13px] text-[#6E6E73]">
                            {enq.name} ·{' '}
                            <a
                              href={`mailto:${enq.email}?subject=${encodeURIComponent(`Re: ${enq.subject}`)}`}
                              className="text-[#007AFF] hover:underline"
                            >
                              {enq.email}
                            </a>
                            {enq.createdAt ? ` · ${enq.createdAt.toLocaleDateString()}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${enq.subject}`}
                            value={enq.status}
                            onChange={(e) =>
                              void handleEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                            }
                            className="px-3 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium text-[#1D1D1F] border-0"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="resolved">Resolved</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void handleDeleteEnquiry(enq.id)}
                            disabled={busy}
                            aria-label={`Delete enquiry ${enq.subject}`}
                            className="w-8 h-8 rounded-full text-red-600 hover:bg-red-50 flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[14px] text-[#1D1D1F]/85 leading-relaxed whitespace-pre-wrap">
                        {enq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
