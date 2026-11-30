import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { RECIPES, type BakingCategory } from '../data/recipes';
import {
  BLUEPRINT_LIMITS,
  type BakingBatchScale,
  type BakingOutcome,
  type PreferredUnits,
} from '../firebase';
import { useFirebase, type BakingLogRecord } from '../context/FirebaseContext';
import type { PageRoute } from './RecipeJsonLd';

interface BakingHistoryPageProps {
  onNavigate: (route: PageRoute) => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(isoDate: string): string {
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

function getProviderLabel(providerIds: string[]): string {
  if (providerIds.includes('google.com')) return 'Google Account';
  if (providerIds.includes('apple.com')) return 'Apple Account';
  if (providerIds.includes('password')) return 'Email Account';
  return 'Baker Account';
}

export function BakingHistoryPage({ onNavigate }: BakingHistoryPageProps) {
  const {
    user,
    isVerified,
    authReady,
    authLoading,
    authError,
    openAuthModal,
    resendVerificationEmail,
    refreshEmailVerification,
    signOutUser,
    userProfile,
    updateUserProfile,
    bakingHistory,
    bakingHistoryLoading,
    addBakingLog,
    updateBakingLog,
    deleteBakingLog,
    savedIds,
    syncError,
  } = useFirebase();

  // Profile inline editing
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [verificationResent, setVerificationResent] = useState(false);

  // Add/Edit Bake Log state
  const [showLogForm, setShowLogForm] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(RECIPES[0].id);
  const [bakedOn, setBakedOn] = useState<string>(() => getTodayIso());
  const [batchScale, setBatchScale] = useState<BakingBatchScale>('1x');
  const [outcome, setOutcome] = useState<BakingOutcome>('Turned Out Great');
  const [rating, setRating] = useState<number>(5);
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // History Filters
  const [categoryFilter, setCategoryFilter] = useState<'All' | BakingCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const providerLabel = useMemo(() => {
    const ids = user?.providerData?.map((p) => p.providerId) ?? [];
    return getProviderLabel(ids);
  }, [user]);

  const activeDisplayName =
    userProfile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Home Baker';
  const preferredUnits: PreferredUnits = userProfile?.preferredUnits ?? 'us';

  const stats = useMemo(() => {
    const totalBakes = bakingHistory.length;
    const uniqueRecipes = new Set(bakingHistory.map((b) => b.recipeId)).size;
    const avgRating =
      totalBakes > 0
        ? (bakingHistory.reduce((acc, b) => acc + b.rating, 0) / totalBakes).toFixed(1)
        : '—';

    const categoryCounts: Record<string, number> = {};
    bakingHistory.forEach((b) => {
      categoryCounts[b.category] = (categoryCounts[b.category] ?? 0) + 1;
    });
    let topCategory = 'None yet';
    let topCount = 0;
    Object.entries(categoryCounts).forEach(([cat, count]) => {
      if (count > topCount) {
        topCount = count;
        topCategory = cat;
      }
    });

    return { totalBakes, uniqueRecipes, avgRating, topCategory };
  }, [bakingHistory]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bakingHistory.filter((entry) => {
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        entry.recipeTitle.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q) ||
        entry.outcome.toLowerCase().includes(q)
      );
    });
  }, [bakingHistory, categoryFilter, searchQuery]);

  const resetLogForm = () => {
    setEditingLogId(null);
    setSelectedRecipeId(RECIPES[0].id);
    setBakedOn(getTodayIso());
    setBatchScale('1x');
    setOutcome('Turned Out Great');
    setRating(5);
    setNotes('');
    setFormError(null);
  };

  const handleOpenNewLog = () => {
    resetLogForm();
    setShowLogForm(true);
  };

  const handleStartEditLog = (entry: BakingLogRecord) => {
    setEditingLogId(entry.id);
    setSelectedRecipeId(entry.recipeId);
    setBakedOn(entry.bakedOn);
    setBatchScale(entry.batchScale);
    setOutcome(entry.outcome);
    setRating(entry.rating);
    setNotes(entry.notes);
    setFormError(null);
    setShowLogForm(true);
  };

  const handleSubmitLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!BLUEPRINT_LIMITS.DATE_PATTERN.test(bakedOn)) {
      setFormError('Please pick a valid bake date.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingLogId) {
        await updateBakingLog(editingLogId, {
          bakedOn,
          batchScale,
          outcome,
          rating,
          notes,
        });
      } else {
        const recipe = RECIPES.find((r) => r.id === selectedRecipeId) ?? RECIPES[0];
        await addBakingLog({
          recipeId: recipe.id,
          recipeSlug: recipe.slug,
          recipeTitle: recipe.title,
          category: recipe.category,
          bakedOn,
          batchScale,
          outcome,
          rating,
          notes,
        });
      }
      resetLogForm();
      setShowLogForm(false);
    } catch {
      setFormError('Could not save this baking entry right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    setProfileSaving(true);
    try {
      await updateUserProfile({ displayName: trimmed });
      setEditingName(false);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleUnitChange = async (nextUnit: PreferredUnits) => {
    if (nextUnit === preferredUnits) return;
    await updateUserProfile({ preferredUnits: nextUnit });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Bakery Index</span>
      </button>

      {/* Signed-Out Editorial Onboarding */}
      {!authReady ? (
        <div className="py-16 text-center text-sm text-stone-500">
          Checking your baker account...
        </div>
      ) : !user ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-rose-900">Personal Baker Account</p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-stone-900 leading-[1.12]">
              Track every bake, oven tweak, and batch in one journal.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-stone-600">
              Create a free Crumb &amp; Whisk account using Google, Apple, or your email address
              to keep a private chronological baking history—complete with batch sizes, dates,
              ratings, and kitchen notes synced across all your devices.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer min-h-11"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="px-5 py-2.5 text-sm font-medium text-stone-800 border border-stone-300 bg-white hover:border-stone-500 rounded-md transition-colors cursor-pointer min-h-11"
              >
                Sign In
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F7F5F2] border border-stone-200 p-7 space-y-5">
            <h2 className="font-serif text-xl font-medium text-stone-900">
              Included with your account
            </h2>
            <ul className="space-y-3.5 text-sm text-stone-700 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-rose-900 shrink-0 mt-1" />
                <span>
                  <strong className="text-stone-900">Chronological Baking History:</strong> Log
                  every cake, muffin, waffle, doughnut, or scone with dates, outcomes, and batch
                  scale.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-rose-900 shrink-0 mt-1" />
                <span>
                  <strong className="text-stone-900">Private Oven Notes:</strong> Record pan
                  brands, altitude adjustments, and timing tweaks visible only to you.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-rose-900 shrink-0 mt-1" />
                <span>
                  <strong className="text-stone-900">Saved Unit Preference:</strong> Open every
                  recipe directly in US Cups (°F) or Metric Grams (°C).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-rose-900 shrink-0 mt-1" />
                <span>
                  <strong className="text-stone-900">Google, Apple, or Email:</strong> Sign up
                  however you prefer and sync Saved Bakes seamlessly.
                </span>
              </li>
            </ul>
          </div>
        </div>
      ) : !isVerified ? (
        /* Signed In via Email, Awaiting Email Verification */
        <div className="max-w-xl bg-[#F7F5F2] border border-stone-200 p-8 space-y-5">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-rose-900 shrink-0 mt-1" />
            <div>
              <p className="text-xs font-medium text-rose-900">One Final Step</p>
              <h1 className="mt-1 font-serif text-2xl font-medium text-stone-900">
                Verify your email to unlock your Baking History
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                We sent a confirmation link to{' '}
                <strong className="text-stone-900">{user.email}</strong>. Click that link in your
                inbox, then tap refresh below to start saving your baking logs securely.
              </p>
            </div>
          </div>

          {verificationResent && (
            <p className="text-xs text-stone-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-rose-900 shrink-0" />
              <span>Fresh verification email sent to {user.email}.</span>
            </p>
          )}
          {authError && <p className="text-xs text-rose-900 font-medium">{authError}</p>}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void refreshEmailVerification()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md cursor-pointer min-h-11"
            >
              <RefreshCw className={`w-4 h-4 ${authLoading ? 'animate-spin' : ''}`} />
              <span>I’ve Verified — Refresh Status</span>
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={async () => {
                setVerificationResent(false);
                const ok = await resendVerificationEmail();
                if (ok) setVerificationResent(true);
              }}
              className="px-4 py-2.5 text-sm font-medium text-stone-800 border border-stone-300 bg-white hover:border-stone-500 rounded-md cursor-pointer min-h-11"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="px-3 py-2 text-xs text-stone-600 hover:text-stone-900 underline underline-offset-4 cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      ) : (
        /* Verified Account + Full Baking History Journal */
        <>
          {/* Baker Account Header */}
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-stone-200">
            <div>
              <p className="text-xs font-medium text-rose-900">
                Baker Journal · {providerLabel}
              </p>

              {editingName ? (
                <form onSubmit={handleSaveName} className="mt-2 flex flex-wrap items-center gap-2">
                  <label htmlFor="baker-name-input" className="sr-only">
                    Baker display name
                  </label>
                  <input
                    id="baker-name-input"
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="px-3 py-1.5 text-base border border-stone-300 rounded-md bg-white text-stone-900 focus:border-rose-900"
                  />
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md cursor-pointer"
                  >
                    {profileSaving ? 'Saving...' : 'Save Name'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    className="px-2.5 py-1.5 text-xs text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="mt-1.5 flex items-baseline gap-3">
                  <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-stone-900">
                    {activeDisplayName}’s Baking History
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(activeDisplayName);
                      setEditingName(true);
                    }}
                    aria-label="Edit display name"
                    className="text-xs text-stone-500 hover:text-rose-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit name</span>
                  </button>
                </div>
              )}

              <p className="mt-1.5 text-sm text-stone-600">
                {user.email} · {savedIds.length} saved{' '}
                {savedIds.length === 1 ? 'recipe' : 'recipes'} synced
              </p>
            </div>

            {/* Account Actions + Default Unit Preference */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div
                role="group"
                aria-label="Default measurement units"
                className="inline-flex bg-stone-100 p-0.5 rounded-md border border-stone-200"
              >
                <button
                  type="button"
                  onClick={() => void handleUnitChange('us')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                    preferredUnits === 'us'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  US Cups · °F
                </button>
                <button
                  type="button"
                  onClick={() => void handleUnitChange('metric')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                    preferredUnits === 'metric'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Metric g · °C
                </button>
              </div>

              <button
                type="button"
                onClick={handleOpenNewLog}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer min-h-10"
              >
                <Plus className="w-4 h-4" />
                <span>Log a Bake</span>
              </button>

              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 border border-stone-300 bg-white hover:border-stone-500 rounded-md transition-colors cursor-pointer min-h-10"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </header>

          {syncError && (
            <p className="mt-4 text-xs font-medium text-rose-900 bg-[#F7F5F2] border border-stone-200 px-4 py-2.5">
              {syncError}
            </p>
          )}

          {/* Baking Stats Ribbon */}
          <dl className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-6 py-5 border-y border-stone-200">
            <div>
              <dt className="text-xs text-stone-500">Total Bakes Logged</dt>
              <dd className="mt-1 font-mono text-xl font-semibold text-stone-900 tabular-nums">
                {stats.totalBakes}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Bakery Index Baked</dt>
              <dd className="mt-1 font-mono text-xl font-semibold text-rose-900 tabular-nums">
                {stats.uniqueRecipes} / {RECIPES.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Average Bake Rating</dt>
              <dd className="mt-1 font-mono text-xl font-semibold text-stone-900 tabular-nums">
                {stats.avgRating === '—' ? '—' : `${stats.avgRating} / 5`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Most-Baked Category</dt>
              <dd className="mt-1 text-base font-medium text-stone-900">{stats.topCategory}</dd>
            </div>
          </dl>

          {/* Log / Edit Bake Form */}
          {showLogForm && (
            <section
              aria-labelledby="log-form-heading"
              className="mt-8 bg-[#F7F5F2] border border-stone-200 p-6 sm:p-7"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-stone-200">
                <h2
                  id="log-form-heading"
                  className="font-serif text-xl font-medium text-stone-900"
                >
                  {editingLogId ? 'Edit Baking Log Entry' : 'Record a Bake in Your Journal'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    resetLogForm();
                    setShowLogForm(false);
                  }}
                  aria-label="Close baking log form"
                  className="p-1.5 text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitLog} className="mt-5 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="log-recipe"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      Confectionery Recipe
                    </label>
                    <select
                      id="log-recipe"
                      disabled={Boolean(editingLogId)}
                      value={selectedRecipeId}
                      onChange={(e) => setSelectedRecipeId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 disabled:bg-stone-100 disabled:text-stone-500 focus:border-rose-900"
                    >
                      {RECIPES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} ({r.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="log-date"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      Date Baked
                    </label>
                    <input
                      id="log-date"
                      type="date"
                      required
                      value={bakedOn}
                      onChange={(e) => setBakedOn(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 font-mono focus:border-rose-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-stone-700 mb-1.5">
                      Batch Scale
                    </span>
                    <div className="grid grid-cols-3 bg-white border border-stone-300 rounded-md p-0.5">
                      {BLUEPRINT_LIMITS.VALID_BATCH_SCALES.map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => setBatchScale(sc)}
                          className={`py-2 text-xs font-mono font-medium rounded cursor-pointer transition-colors ${
                            batchScale === sc
                              ? 'bg-stone-900 text-white'
                              : 'text-stone-600 hover:text-stone-900'
                          }`}
                        >
                          {sc === '0.5x' ? '½x' : sc}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="log-outcome"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      Outcome
                    </label>
                    <select
                      id="log-outcome"
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value as BakingOutcome)}
                      className="w-full px-3 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 focus:border-rose-900"
                    >
                      {BLUEPRINT_LIMITS.VALID_BAKING_OUTCOMES.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-stone-700 mb-1.5">
                      Personal Rating
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Personal bake rating"
                      className="flex items-center gap-1 h-10"
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          role="radio"
                          aria-checked={rating === star}
                          aria-label={`${star} stars`}
                          onClick={() => setRating(star)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= rating
                                ? 'fill-rose-900 text-rose-900'
                                : 'text-stone-300 hover:text-stone-500'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-1.5 font-mono text-xs text-stone-600 tabular-nums">
                        {rating}/5
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="log-notes"
                    className="block text-xs font-medium text-stone-700 mb-1.5"
                  >
                    Kitchen Notes (Optional)
                  </label>
                  <textarea
                    id="log-notes"
                    rows={3}
                    maxLength={BLUEPRINT_LIMITS.BAKING_NOTES_MAX}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Baked 2 minutes less in my dark pan, added lemon zest to the glaze, served for Sunday brunch..."
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 placeholder:text-stone-400 focus:border-rose-900"
                  />
                  <p className="mt-1 text-right font-mono text-[11px] text-stone-500 tabular-nums">
                    {notes.length}/{BLUEPRINT_LIMITS.BAKING_NOTES_MAX}
                  </p>
                </div>

                {formError && <p className="text-xs font-medium text-rose-900">{formError}</p>}

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md cursor-pointer min-h-10"
                  >
                    {submitting
                      ? 'Saving...'
                      : editingLogId
                      ? 'Update Bake Log'
                      : 'Save to Baking History'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetLogForm();
                      setShowLogForm(false);
                    }}
                    className="px-3 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Filter & Search Bar */}
          <section className="mt-10" aria-labelledby="journal-entries-heading">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {(['All', ...BLUEPRINT_LIMITS.VALID_BAKING_CATEGORIES] as const).map((cat) => {
                  const selected = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        selected
                          ? 'bg-stone-900 text-white'
                          : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                      }`}
                    >
                      {cat === 'All' ? 'All Bakes' : cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-64 shrink-0">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your bake notes..."
                  aria-label="Search baking history"
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#F7F5F2] border border-stone-300 rounded-md text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-rose-900"
                />
              </div>
            </div>

            <h2 id="journal-entries-heading" className="sr-only">
              Logged Bakes
            </h2>

            {bakingHistoryLoading ? (
              <p className="py-12 text-sm text-stone-500 text-center">
                Loading your baking journal...
              </p>
            ) : bakingHistory.length === 0 ? (
              <div className="py-16 text-center border-b border-stone-200">
                <p className="font-serif text-xl text-stone-800">
                  No bakes recorded in your journal yet
                </p>
                <p className="mt-2 text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
                  Log your first cake, muffin, waffle, doughnut, or scone here—or tap “Log This
                  Bake” directly on any recipe guide when it comes out of the oven.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenNewLog}
                    className="px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md cursor-pointer"
                  >
                    Log Your First Bake
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'home' })}
                    className="px-4 py-2 text-sm font-medium text-stone-700 border border-stone-300 hover:border-stone-500 rounded-md cursor-pointer"
                  >
                    Browse Recipes
                  </button>
                </div>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="py-12 text-center border-b border-stone-200">
                <p className="text-sm text-stone-600">
                  No logged bakes matched your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('All');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs font-medium text-rose-900 underline underline-offset-4 cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-stone-200">
                {filteredLogs.map((entry) => (
                  <li
                    key={entry.id}
                    className="py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-stone-500 tabular-nums">
                        <span className="font-sans font-medium text-rose-900">
                          {formatReadableDate(entry.bakedOn)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Batch {entry.batchScale === '0.5x' ? '½x' : entry.batchScale}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-800 font-medium">{entry.outcome}</span>
                      </div>

                      <h3 className="mt-1.5 font-serif text-xl font-medium text-stone-900">
                        <a
                          href={`#recipe/${entry.recipeSlug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate({ view: 'recipe', slug: entry.recipeSlug });
                          }}
                          className="hover:text-rose-900 transition-colors"
                        >
                          {entry.recipeTitle}
                        </a>
                      </h3>

                      {entry.notes && (
                        <p className="mt-2 text-sm leading-relaxed text-stone-600">
                          {entry.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex sm:flex-col sm:items-end justify-between gap-3 shrink-0">
                      <div className="font-mono text-xs font-semibold text-rose-900 tabular-nums">
                        {entry.rating} / 5 stars
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEditLog(entry)}
                          aria-label={`Edit bake log for ${entry.recipeTitle}`}
                          className="p-2 text-stone-400 hover:text-stone-900 rounded cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteBakingLog(entry.id)}
                          aria-label={`Delete bake log for ${entry.recipeTitle}`}
                          className="p-2 text-stone-400 hover:text-rose-900 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
