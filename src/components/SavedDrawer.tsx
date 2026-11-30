import { BookOpen, LogOut, Trash2, X } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { useFirebase } from '../context/FirebaseContext';
import type { PageRoute } from './RecipeJsonLd';

interface SavedDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function SavedDrawer({ isOpen, onClose, onNavigate }: SavedDrawerProps) {
  const {
    user,
    isVerified,
    userProfile,
    bakingHistory,
    openAuthModal,
    signOutUser,
    savedIds,
    savedMap,
    toggleSaveRecipe,
    syncError,
  } = useFirebase();

  if (!isOpen) return null;

  const savedRecipes = RECIPES.filter((r) => savedIds.includes(r.id));
  const bakerName = userProfile?.displayName || user?.displayName || 'Home Baker';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved bakes"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full border-l border-stone-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-stone-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-medium text-stone-900">Saved Bakes</h2>
            <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
              {savedRecipes.length}{' '}
              {savedRecipes.length === 1 ? 'recipe bookmarked' : 'recipes bookmarked'} ·{' '}
              {user && isVerified ? 'Synced to your account' : 'Stored in this browser'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved bakes drawer"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Account Sync Bar */}
        <div className="px-6 py-4 bg-[#F7F5F2] border-b border-stone-200">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-stone-900 truncate">{bakerName}</p>
                  <p className="text-[11px] text-stone-500 truncate">
                    {user.email}
                    {!isVerified ? ' · Verification pending' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 border border-stone-300 bg-white hover:border-stone-500 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ view: 'baking-history' });
                }}
                className="w-full inline-flex items-center justify-between px-3.5 py-2 text-xs font-medium text-stone-800 bg-white border border-stone-300 hover:border-rose-900 hover:text-rose-900 rounded-md transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-rose-900" />
                  <span>
                    {isVerified ? 'Open My Baking History' : 'Verify Email to Sync History'}
                  </span>
                </span>
                {isVerified && (
                  <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                    {bakingHistory.length} {bakingHistory.length === 1 ? 'bake' : 'bakes'}
                  </span>
                )}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <p className="text-xs leading-relaxed text-stone-600">
                Create an account with Google, Apple, or Email to track your baking history, sync
                saved recipes, and keep private oven notes.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAuthModal('signup');
                  }}
                  className="px-3 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer min-h-10"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openAuthModal('signin');
                  }}
                  className="px-3 py-2 text-xs font-medium text-stone-800 border border-stone-300 bg-white hover:border-stone-500 rounded-md transition-colors cursor-pointer min-h-10"
                >
                  Sign In
                </button>
              </div>
            </div>
          )}
          {syncError && <p className="mt-2 text-xs text-rose-900">{syncError}</p>}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {savedRecipes.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-lg text-stone-800">Your baking box is empty</p>
              <p className="mt-2 text-sm text-stone-500 max-w-xs mx-auto leading-relaxed">
                Bookmark any cake, muffin, waffle, doughnut, or scone recipe to keep it ready
                for weekend baking.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ view: 'home' });
                }}
                className="mt-6 px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
              >
                Explore Recipes
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-stone-200">
              {savedRecipes.map((recipe) => {
                const personalNote = savedMap[recipe.id]?.note;
                return (
                  <li key={recipe.id} className="py-4 flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate({ view: 'recipe', slug: recipe.slug });
                      }}
                      className="text-left group flex-1 cursor-pointer"
                    >
                      <div className="text-xs text-stone-500 font-mono tabular-nums">
                        {recipe.category} · {recipe.totalMinutes} min · {recipe.servings}{' '}
                        {recipe.yieldUnit}
                      </div>
                      <div className="mt-1 font-serif text-base font-medium text-stone-900 group-hover:text-rose-900 transition-colors leading-snug">
                        {recipe.title}
                      </div>
                      <div className="mt-1 text-xs text-stone-500 font-mono tabular-nums">
                        {recipe.heatLabel} · {recipe.nutrition.calories} kcal / serving
                      </div>
                      {personalNote && (
                        <p className="mt-2 text-xs text-stone-600 italic line-clamp-2">
                          Note: {personalNote}
                        </p>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleSaveRecipe(recipe.id)}
                      aria-label={`Remove ${recipe.title} from saved bakes`}
                      className="p-2 text-stone-400 hover:text-stone-900 rounded cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
