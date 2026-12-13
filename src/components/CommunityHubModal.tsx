import {
  Award,
  CheckCircle2,
  ChefHat,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  History,
  Info,
  LogIn,
  MessageSquareHeart,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  UserCircle2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  APP_LICENSE_NAME,
  APP_NAME,
  APP_VERSION,
  APP_VERSION_CODE,
  GITHUB_OWNER,
  GITHUB_REPO,
  GITHUB_REPO_URL,
} from '../config/appMeta';
import type { GoogleAuthSession } from '../types/auth';
import type { DietType } from '../types/culinary';
import type { UserHistoryEntry } from '../utils/historyDb';
import {
  profileStore,
  type FeedbackCategory,
  type FeedbackEntry,
  type UserProfile,
} from '../utils/profileStore';
import { sanitizeExternalUrl } from '../utils/security';

export type HubTab = 'profile' | 'about' | 'feedback';

interface CommunityHubModalProps {
  open: boolean;
  initialTab: HubTab;
  onClose: () => void;
  googleSession: GoogleAuthSession | null;
  profile: UserProfile;
  lastGoogleProfile: UserProfile | null;
  savedProfilesCount: number;
  historyEntries: UserHistoryEntry[];
  guestHistoryCount: number;
  isNativeAndroid: boolean;
  onUpdateProfile: (
    patch: Partial<Pick<UserProfile, 'nickname' | 'homeState' | 'bio' | 'preferredDiet'>>,
  ) => void;
  onMergeGuestHistory: () => void;
  onImportBackup: (rawJson: string) => Promise<void>;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  onOpenUpdates: () => void;
  onSubmitFeedback: (entry: FeedbackEntry) => void;
}

const FEEDBACK_CATEGORIES: { id: FeedbackCategory; label: string; emoji: string }[] = [
  { id: 'feature', label: 'Feature Idea', emoji: '✨' },
  { id: 'recipe', label: 'Recipe Request', emoji: '🍛' },
  { id: 'ui', label: 'UI / UX', emoji: '🎨' },
  { id: 'bug', label: 'Bug Report', emoji: '🐞' },
  { id: 'praise', label: 'Love It!', emoji: '❤️' },
];

export function CommunityHubModal({
  open,
  initialTab,
  onClose,
  googleSession,
  profile,
  lastGoogleProfile,
  savedProfilesCount,
  historyEntries,
  guestHistoryCount,
  isNativeAndroid,
  onUpdateProfile,
  onMergeGuestHistory,
  onImportBackup,
  onOpenHistory,
  onOpenSettings,
  onOpenUpdates,
  onSubmitFeedback,
}: CommunityHubModalProps) {
  const [tab, setTab] = useState<HubTab>(initialTab);

  // Profile form state
  const [nickname, setNickname] = useState(profile.nickname);
  const [homeState, setHomeState] = useState(profile.homeState);
  const [bio, setBio] = useState(profile.bio);
  const [preferredDiet, setPreferredDiet] = useState<DietType | 'All'>(profile.preferredDiet);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [importStatus, setImportStatus] = useState('');
  const importFileRef = useRef<HTMLInputElement | null>(null);

  // Feedback form state
  const [fbCategory, setFbCategory] = useState<FeedbackCategory>('feature');
  const [fbRating, setFbRating] = useState(5);
  const [fbMessage, setFbMessage] = useState('');
  const [fbSavedMsg, setFbSavedMsg] = useState('');
  const [fbCopied, setFbCopied] = useState(false);
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>(() =>
    profileStore.listFeedback(),
  );

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setNickname(profile.nickname);
      setHomeState(profile.homeState);
      setBio(profile.bio);
      setPreferredDiet(profile.preferredDiet);
      setProfileSavedMsg('');
      setImportStatus('');
      setFbSavedMsg('');
      setFeedbackList(profileStore.listFeedback());
    }
  }, [open, initialTab, profile]);

  if (!open) return null;

  const isGuest = profile.userId === 'guest';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ nickname, homeState, bio, preferredDiet });
    setProfileSavedMsg('Profile saved & preserved for your account!');
  };

  const handleExportBackup = () => {
    const json = profileStore.buildBackupJson(profile, historyEntries);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `earthkitchen-profile-${profile.userId.replace(/[^a-z0-9_-]/gi, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      await onImportBackup(text);
      setImportStatus('Profile & cooking history restored cleanly!');
    } catch (err) {
      setImportStatus(err instanceof Error ? err.message : 'Invalid backup JSON file.');
    }
  };

  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbMessage.trim()) return;
    const saved = profileStore.saveFeedback({
      userId: profile.userId,
      userName: profile.nickname || profile.displayName,
      category: fbCategory,
      rating: fbRating,
      message: fbMessage,
      appVersion: APP_VERSION,
      platform: isNativeAndroid ? 'android' : 'web',
    });
    setFeedbackList(profileStore.listFeedback());
    onSubmitFeedback(saved);
    setFbMessage('');
    setFbSavedMsg('Thank you! Your feedback has been saved to your profile.');
  };

  const buildGitHubIssueUrl = () => {
    const title = encodeURIComponent(
      `[Feedback · ${fbCategory.toUpperCase()}] ${fbRating}/5 — EarthKitchen v${APP_VERSION}`,
    );
    const body = encodeURIComponent(
      `${fbMessage.trim() || '(Write your feedback here)'}\n\n---\nApp: ${APP_NAME} v${APP_VERSION} (${isNativeAndroid ? 'Android' : 'Web'})\nRating: ${fbRating}/5\nUser: ${profile.nickname || profile.displayName}`,
    );
    return sanitizeExternalUrl(`${GITHUB_REPO_URL}/issues/new?title=${title}&body=${body}`) ?? GITHUB_REPO_URL;
  };

  const handleCopyFeedback = async () => {
    const text = `EarthKitchen v${APP_VERSION} (${isNativeAndroid ? 'Android' : 'Web'}) · ${fbCategory} (${fbRating}/5)\n${fbMessage.trim()}`;
    try {
      await navigator.clipboard.writeText(text);
      setFbCopied(true);
      window.setTimeout(() => setFbCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl max-h-[92vh] flex-col rounded-3xl border border-stone-800 bg-stone-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 bg-stone-950/70 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-stone-950">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-stone-50">
                Chef Profile, About &amp; Feedback
              </h2>
              <p className="text-[11px] text-stone-400">
                {APP_NAME} v{APP_VERSION} · Preserved per-account profile &amp; cooking history
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1.5 border-b border-stone-800 bg-stone-950/40 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
              tab === 'profile'
                ? 'bg-orange-500 text-stone-950'
                : 'text-stone-300 hover:bg-stone-800'
            }`}
          >
            <UserCircle2 className="h-3.5 w-3.5" />
            My Profile
          </button>
          <button
            type="button"
            onClick={() => setTab('about')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
              tab === 'about'
                ? 'bg-orange-500 text-stone-950'
                : 'text-stone-300 hover:bg-stone-800'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            About
          </button>
          <button
            type="button"
            onClick={() => setTab('feedback')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
              tab === 'feedback'
                ? 'bg-orange-500 text-stone-950'
                : 'text-stone-300 hover:bg-stone-800'
            }`}
          >
            <MessageSquareHeart className="h-3.5 w-3.5" />
            Feedback ({feedbackList.length})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* ================= TAB 1: PROFILE ================= */}
          {tab === 'profile' && (
            <div className="space-y-4">
              {/* Identity Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-800 bg-stone-950/75 p-4">
                <div className="flex items-center gap-3">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="h-12 w-12 rounded-full border border-orange-400/50 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/20 text-lg font-extrabold text-orange-300 border border-orange-500/30">
                      {(profile.nickname || profile.displayName || 'G').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-stone-50">
                        {profile.nickname || profile.displayName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          googleSession
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-stone-800 text-stone-300'
                        }`}
                      >
                        {googleSession ? 'Google Profile Synced' : 'Local Guest Profile'}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-400">
                      {profile.email ? `${profile.email} · ` : ''}
                      Logins: {profile.loginCount} · Last active{' '}
                      {new Date(profile.lastLoginAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-stone-200 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {googleSession ? 'Manage Google Login' : 'Sign in with Google'}
                </button>
              </div>

              {/* Remembered Google Account Reconnect Prompt */}
              {isGuest && lastGoogleProfile && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs text-sky-200">
                  <div>
                    <strong>Welcome back, {lastGoogleProfile.nickname || lastGoogleProfile.displayName}!</strong>{' '}
                    Your saved favorites ({lastGoogleProfile.favorites.length}), pantry basket, and cooking history are preserved cleanly. Reconnect Google Sign-In in Settings to restore them!
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSettings();
                    }}
                    className="rounded-xl bg-sky-400 px-3 py-1.5 text-[11px] font-bold text-stone-950 cursor-pointer"
                  >
                    Reconnect Account
                  </button>
                </div>
              )}

              {/* Guest -> Google History Merge Banner */}
              {!isGuest && guestHistoryCount > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  <div>
                    Found <strong>{guestHistoryCount}</strong> history event(s) cooked as Guest before login. Merge them into your Google profile so nothing is lost?
                  </div>
                  <button
                    type="button"
                    onClick={onMergeGuestHistory}
                    className="rounded-xl bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-stone-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Merge Into My Account
                  </button>
                </div>
              )}

              {/* Profile Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="rounded-xl border border-stone-800 bg-stone-950/70 py-2.5">
                  <div className="text-base font-extrabold text-orange-400">
                    {historyEntries.length}
                  </div>
                  <div className="text-[10px] text-stone-400">History Events</div>
                </div>
                <div className="rounded-xl border border-stone-800 bg-stone-950/70 py-2.5">
                  <div className="text-base font-extrabold text-rose-400">
                    {profile.favorites.length}
                  </div>
                  <div className="text-[10px] text-stone-400">Favorites Saved</div>
                </div>
                <div className="rounded-xl border border-stone-800 bg-stone-950/70 py-2.5">
                  <div className="text-base font-extrabold text-emerald-400">
                    {profile.pantryIds.length + profile.pantryCustomItems.length}
                  </div>
                  <div className="text-[10px] text-stone-400">Pantry Items</div>
                </div>
                <div className="rounded-xl border border-stone-800 bg-stone-950/70 py-2.5">
                  <div className="text-base font-extrabold text-sky-400">
                    {savedProfilesCount}
                  </div>
                  <div className="text-[10px] text-stone-400">Stored Profiles</div>
                </div>
              </div>

              {/* Editable Profile Form */}
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl border border-stone-800 bg-stone-950/60 p-4 space-y-3"
              >
                <div className="text-xs font-bold text-stone-200">
                  Personalize Profile (Preserved Across Logins)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">
                      Chef Nickname / Kitchen Name
                    </label>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder={profile.displayName}
                      className="w-full rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">
                      Home State / City
                    </label>
                    <input
                      type="text"
                      value={homeState}
                      onChange={(e) => setHomeState(e.target.value)}
                      placeholder="e.g., Karnataka · Bengaluru"
                      className="w-full rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-stone-400 mb-1">
                      Culinary Bio / Taste Notes
                    </label>
                    <input
                      type="text"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Love South Indian breakfast & high-protein wok meals..."
                      className="w-full rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 focus:border-orange-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-stone-400 mb-1">
                      Preferred Diet
                    </label>
                    <select
                      value={preferredDiet}
                      onChange={(e) => setPreferredDiet(e.target.value as DietType | 'All')}
                      className="w-full rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 focus:border-orange-500 focus:outline-none"
                    >
                      <option value="All">All Cuisines</option>
                      <option value="Veg">Vegetarian</option>
                      <option value="Vegan">Vegan</option>
                      <option value="Eggetarian">Eggetarian</option>
                      <option value="Non-Veg">Non-Veg</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {profileSavedMsg ? (
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {profileSavedMsg}
                    </span>
                  ) : (
                    <span className="text-[11px] text-stone-500">
                      Macro mode, spice level, favorites &amp; pantry sync automatically.
                    </span>
                  )}
                  <button
                    type="submit"
                    className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-orange-400 cursor-pointer"
                  >
                    Save Profile
                  </button>
                </div>
              </form>

              {/* History & Portable Backup Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={importFileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    void handleImportFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenHistory();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
                >
                  <History className="h-3.5 w-3.5 text-amber-400" />
                  Open Full History DB ({historyEntries.length})
                </button>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-400" />
                  Export Profile + History
                </button>
                <button
                  type="button"
                  onClick={() => importFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-950 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-sky-400" />
                  Restore Backup
                </button>
              </div>
              {importStatus && <p className="text-xs text-emerald-300">{importStatus}</p>}
            </div>
          )}

          {/* ================= TAB 2: ABOUT ================= */}
          {tab === 'about' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-stone-800 bg-gradient-to-br from-stone-950 via-stone-900 to-stone-950 p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/35 bg-orange-500/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-300">
                    <Award className="h-3 w-3" />
                    Version {APP_VERSION} · Build #{APP_VERSION_CODE}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-300">
                    {APP_LICENSE_NAME}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-stone-50">
                  {APP_NAME} — Global &amp; Indian Culinary Studio
                </h3>
                <p className="text-xs text-amber-300/90">
                  ಅರ್ಥ್‌ಕಿಚನ್ · EarthKitchen (Namma Aduge) · अर्थकिचन
                </p>
                <p className="text-xs leading-relaxed text-stone-300">
                  Built to teach anyone how to cook authentic dishes from every continent, country, and state—with deep coverage across North, South, East, and West Indian state kitchens, live macro nutrition tuning, step-by-step sensory visuals, ingredient matching, and real-time Gemini AI camera coaching.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl border border-stone-800 bg-stone-950/70 p-4 space-y-1">
                  <div className="font-bold text-stone-100 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-orange-400" />
                    Culinary Capabilities
                  </div>
                  <p className="text-stone-400 leading-relaxed">
                    5 switchable Home Screen layouts (Bento, Magazine, Grid, Masonry, Chef List), 111+ Pantry Menu eatables, Protein/Carbs/Mix/None toggles, GIF/PNG step uploads, and live Gemini Stove Camera + Dish Chat.
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-800 bg-stone-950/70 p-4 space-y-1">
                  <div className="font-bold text-stone-100 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Privacy, Security &amp; OTA
                  </div>
                  <p className="text-stone-400 leading-relaxed">
                    Credentials sealed on-device with AES-GCM Web Crypto, per-account local IndexedDB history, strict CSP + HTTPS host allowlisting, SHA-256 verified silent OTA self-updates, and Play Store `.aab` packaging.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={sanitizeExternalUrl(GITHUB_REPO_URL) ?? '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800"
                >
                  <GitBranch className="h-3.5 w-3.5 text-orange-400" />
                  {GITHUB_OWNER}/{GITHUB_REPO}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUpdates();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-950 px-3.5 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800 cursor-pointer"
                >
                  Updates &amp; MIT License
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB 3: FEEDBACK ================= */}
          {tab === 'feedback' && (
            <div className="space-y-4">
              <form
                onSubmit={handleSaveFeedback}
                className="rounded-2xl border border-stone-800 bg-stone-950/70 p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-stone-100">
                    Share Feedback, Recipe Requests, or Bug Reports
                  </div>
                  <div className="flex items-center gap-1" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFbRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= fbRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-stone-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {FEEDBACK_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFbCategory(c.id)}
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                        fbCategory === c.id
                          ? 'bg-orange-500 text-stone-950'
                          : 'border border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800'
                      }`}
                    >
                      <span>{c.emoji}</span>
                      {c.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={fbMessage}
                  onChange={(e) => setFbMessage(e.target.value)}
                  placeholder="Tell us which state dish, ingredient, or UI enhancement you want next..."
                  className="w-full rounded-xl border border-stone-800 bg-stone-900 px-3 py-2 text-xs text-stone-100 placeholder:text-stone-500 focus:border-orange-500 focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={!fbMessage.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-orange-400 disabled:opacity-45 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Save Feedback
                  </button>

                  <a
                    href={buildGitHubIssueUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                    Send on GitHub Issues
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleCopyFeedback()}
                    className="inline-flex items-center gap-1 rounded-xl border border-stone-800 px-3 py-2 text-xs text-stone-300 hover:bg-stone-800 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {fbCopied ? 'Copied!' : 'Copy'}
                  </button>
                </div>

                {fbSavedMsg && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {fbSavedMsg}
                  </p>
                )}
              </form>

              {/* Submitted Feedback Log */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Saved Feedback Log ({feedbackList.length})
                </div>
                {feedbackList.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No feedback recorded yet. Your notes stay saved with your profile!
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {feedbackList.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-stone-800 bg-stone-950/75 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] text-stone-400">
                          <span className="font-bold uppercase text-orange-300">
                            {item.category} · {'★'.repeat(item.rating)}
                          </span>
                          <span>
                            {item.userName} · v{item.appVersion} ·{' '}
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-stone-200 whitespace-pre-wrap">{item.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
