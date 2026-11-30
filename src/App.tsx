/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Bookmark, BookmarkCheck, Search, X } from 'lucide-react';
import { RECIPES, type BakingCategory, type BakingRecipe } from './data/recipes';
import { useFirebase } from './context/FirebaseContext';
import { AuthModal } from './components/AuthModal';
import { BakingHistoryPage } from './components/BakingHistoryPage';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { RecipeDetail } from './components/RecipeDetail';
import { RecipeImage } from './components/RecipeImage';
import { RecipeJsonLd, type PageRoute } from './components/RecipeJsonLd';
import { SavedDrawer } from './components/SavedDrawer';
import {
  AboutPage,
  BakingGuidePage,
  LegalPage,
  NutritionMethodPage,
} from './components/EditorialPages';

type FilterOption = 'All Treats' | BakingCategory | 'Under 35 Min';

const FILTER_OPTIONS: FilterOption[] = [
  'All Treats',
  'Cakes',
  'Muffins & Scones',
  'Waffles & Doughnuts',
  'Cookies & Bars',
  'Under 35 Min',
];

function parseHashToRoute(): PageRoute {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('recipe/')) {
    const slug = hash.slice('recipe/'.length);
    if (RECIPES.some((r) => r.slug === slug)) {
      return { view: 'recipe', slug };
    }
  }
  if (hash === 'baking-guide') return { view: 'baking-guide' };
  if (hash === 'baking-history') return { view: 'baking-history' };
  if (hash === 'nutrition-method') return { view: 'nutrition-method' };
  if (hash === 'about') return { view: 'about' };
  if (hash === 'privacy') return { view: 'privacy' };
  if (hash === 'terms') return { view: 'terms' };
  if (hash === 'contact') return { view: 'contact' };
  return { view: 'home' };
}

function routeToHash(route: PageRoute): string {
  if (route.view === 'recipe') return `#recipe/${route.slug}`;
  if (route.view === 'home') return '#home';
  return `#${route.view}`;
}

export default function App() {
  const { savedIds, toggleSaveRecipe } = useFirebase();
  const [route, setRoute] = useState<PageRoute>(() => parseHashToRoute());
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All Treats');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const toggleSave = (recipeId: string) => {
    void toggleSaveRecipe(recipeId);
  };

  const activeRecipe: BakingRecipe | undefined =
    route.view === 'recipe' ? RECIPES.find((r) => r.slug === route.slug) : undefined;

  const leadRecipe = RECIPES.find((r) => r.isLead) ?? RECIPES[0];

  const isFiltering = activeFilter !== 'All Treats' || searchQuery.trim().length > 0;

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RECIPES.filter((recipe) => {
      const matchesFilter =
        activeFilter === 'All Treats'
          ? true
          : activeFilter === 'Under 35 Min'
          ? recipe.totalMinutes <= 35
          : recipe.category === activeFilter;

      if (!matchesFilter) return false;
      if (!q) return true;

      const haystack = [
        recipe.title,
        recipe.subtitle,
        recipe.category,
        recipe.difficulty,
        ...recipe.tags,
        ...recipe.ingredients.map((i) => i.name),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [activeFilter, searchQuery]);

  const featuredGridRecipes = isFiltering
    ? filteredRecipes
    : RECIPES.filter((r) => r.featured && !r.isLead);
  const archiveQuickBakes = RECIPES.filter((r) => !r.featured);

  return (
    <div className="min-h-screen flex flex-col bg-white text-stone-900">
      <RecipeJsonLd route={route} activeRecipe={activeRecipe} />

      <Header
        route={route}
        savedCount={savedIds.length}
        onNavigate={navigate}
        onOpenSaved={() => setSavedDrawerOpen(true)}
      />

      <main className="flex-1">
        {route.view === 'recipe' && activeRecipe ? (
          <RecipeDetail
            recipe={activeRecipe}
            isSaved={savedIds.includes(activeRecipe.id)}
            onToggleSave={toggleSave}
            onNavigate={navigate}
          />
        ) : route.view === 'baking-guide' ? (
          <BakingGuidePage onNavigate={navigate} />
        ) : route.view === 'baking-history' ? (
          <BakingHistoryPage onNavigate={navigate} />
        ) : route.view === 'nutrition-method' ? (
          <NutritionMethodPage onNavigate={navigate} />
        ) : route.view === 'about' ? (
          <AboutPage onNavigate={navigate} />
        ) : route.view === 'privacy' || route.view === 'terms' || route.view === 'contact' ? (
          <LegalPage page={route.view} onNavigate={navigate} />
        ) : (
          /* Editorial Front Page — Dynamic 3-Tier Bakery Salience */
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
            {/* Tier 1: Lead Confectionery Feature Split */}
            <section aria-labelledby="lead-bake-heading">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Left Column: Editorial Lead Copy */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-5 flex flex-col justify-between py-1"
                >
                  <div>
                    <p className="text-xs font-medium text-rose-900">
                      Featured Cake · {leadRecipe.difficulty} · {leadRecipe.totalMinutes} min ·{' '}
                      {leadRecipe.servings} {leadRecipe.yieldUnit}
                    </p>
                    <h1
                      id="lead-bake-heading"
                      className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[44px] font-medium tracking-tight text-stone-900 leading-[1.09]"
                    >
                      Classic bakery confections, perfected for home ovens.
                    </h1>
                    <p className="mt-4 text-base leading-relaxed text-stone-600">
                      Step-by-step baking guides for cakes, domed muffins, crisp waffles,
                      glazed doughnuts, flaky scones, and fudgy brownies—with cup-to-gram
                      conversion, visual doneness cues, and full nutrition labels.
                    </p>

                    <div className="mt-6 pt-5 border-t border-stone-200">
                      <p className="text-xs text-stone-500">Lead Bake</p>
                      <h2 className="mt-1 font-serif text-xl font-medium text-stone-900">
                        {leadRecipe.title}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                        {leadRecipe.summary}
                      </p>
                      <p className="mt-2 font-mono text-xs text-stone-500 tabular-nums">
                        {leadRecipe.heatLabel} · {leadRecipe.panSize} ·{' '}
                        {leadRecipe.nutrition.calories} kcal / slice
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'recipe', slug: leadRecipe.slug })}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-11"
                    >
                      <span>Bake This Cake</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'baking-guide' })}
                      className="px-4 py-2.5 text-sm font-medium text-stone-800 hover:text-rose-900 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-11"
                    >
                      Weights &amp; Troubleshooting
                    </button>
                  </div>
                </motion.div>

                {/* Right Column: Stretched Full-Height Editorial Cake Photography */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-7"
                >
                  <a
                    href={`#recipe/${leadRecipe.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate({ view: 'recipe', slug: leadRecipe.slug });
                    }}
                    className="block h-full group"
                    aria-label={`Open recipe for ${leadRecipe.title}`}
                  >
                    <div className="relative w-full h-full min-h-[280px] sm:min-h-[380px] lg:min-h-full bg-stone-100 overflow-hidden">
                      <img
                        src={leadRecipe.image}
                        alt={leadRecipe.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full lg:absolute lg:inset-0 object-cover group-hover:scale-[1.018] transition-transform duration-300 ease-out"
                      />
                    </div>
                  </a>
                </motion.div>
              </div>

              {/* Operational Bakery Utility Ribbon */}
              <dl className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-6 py-5 border-y border-stone-200">
                <div>
                  <dt className="text-xs text-stone-500">Confectionery Collection</dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-stone-900 tabular-nums">
                    {RECIPES.length} Classic Bakes
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Measurement Precision</dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-rose-900 tabular-nums">
                    US Cups &amp; Metric Grams
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Guided Baking Tools</dt>
                  <dd className="mt-1 text-sm font-medium text-stone-900">
                    Visual Cues · Live Timers
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-stone-500">Nutrition Transparency</dt>
                  <dd className="mt-1 text-sm font-medium text-stone-900">
                    USDA · FDA % Daily Values
                  </dd>
                </div>
              </dl>
            </section>

            {/* Tier 2: Dynamic Confectionery Gallery (Search + Filter Tabs + Uniform 4:3 Grid) */}
            <section id="recipe-library" className="mt-14" aria-labelledby="library-heading">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <h2
                    id="library-heading"
                    className="font-serif text-2xl sm:text-3xl font-medium text-stone-900"
                  >
                    Everyday Bakery Favorites
                  </h2>
                  <p className="mt-1.5 text-sm text-stone-600">
                    Browse cakes, muffins, waffles, glazed doughnuts, scones, and brownies—or
                    search by treat or ingredient.
                  </p>
                </div>

                {/* Live Search Input */}
                <div className="relative w-full md:w-76 shrink-0">
                  <Search
                    className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search waffles, scones, doughnuts..."
                    aria-label="Search baking recipes by confection or ingredient"
                    className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F7F5F2] border border-stone-300 rounded-md text-stone-900 placeholder:text-stone-400 focus:bg-white focus:border-rose-900"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear baking search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Clean Interactive Category Filter Bar */}
              <div
                role="tablist"
                aria-label="Filter baking recipes by category"
                className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-stone-200"
              >
                {FILTER_OPTIONS.map((option) => {
                  const selected = activeFilter === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveFilter(option)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-stone-900 text-white'
                          : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {/* Recipe Photo Grid */}
              {featuredGridRecipes.length === 0 ? (
                <div className="py-16 text-center border-b border-stone-200">
                  <p className="font-serif text-xl text-stone-800">
                    No bakes matched “{searchQuery || activeFilter}”
                  </p>
                  <p className="mt-2 text-sm text-stone-500">
                    Try searching for cake, muffins, waffles, doughnuts, scones, brownies, or
                    cinnamon.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter('All Treats');
                      setSearchQuery('');
                    }}
                    className="mt-5 px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md cursor-pointer"
                  >
                    Show All Recipes
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                  {featuredGridRecipes.map((recipe) => {
                    const saved = savedIds.includes(recipe.id);
                    return (
                      <article
                        key={recipe.id}
                        className="group flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5"
                      >
                        <a
                          href={`#recipe/${recipe.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate({ view: 'recipe', slug: recipe.slug });
                          }}
                          className="block"
                        >
                          <RecipeImage
                            src={recipe.image}
                            alt={recipe.imageAlt}
                            title={recipe.title}
                            aspectClass="aspect-[4/3]"
                            className="group-hover:[&_img]:scale-[1.03]"
                          />
                        </a>

                        {/* Clean Unboxed Metadata */}
                        <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-stone-500">
                          <span className="font-mono tabular-nums truncate">
                            <span className="font-sans font-medium text-rose-900">
                              {recipe.category}
                            </span>{' '}
                            · {recipe.totalMinutes} min · {recipe.servings} {recipe.yieldUnit}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSave(recipe.id)}
                            aria-label={
                              saved ? `Remove ${recipe.title} from saved` : `Save ${recipe.title}`
                            }
                            className="p-1 -mr-1 text-stone-400 hover:text-rose-900 transition-colors cursor-pointer shrink-0"
                          >
                            {saved ? (
                              <BookmarkCheck className="w-4 h-4 text-rose-900" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <a
                          href={`#recipe/${recipe.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate({ view: 'recipe', slug: recipe.slug });
                          }}
                          className="mt-1.5 block"
                        >
                          <h3 className="font-serif text-xl font-medium text-stone-900 group-hover:text-rose-900 transition-colors leading-snug">
                            {recipe.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-stone-600 line-clamp-2">
                            {recipe.subtitle}
                          </p>
                        </a>

                        {/* Baking Specs & Action Footer */}
                        <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between text-xs font-mono text-stone-500 tabular-nums">
                          <span>
                            {recipe.difficulty} · {recipe.nutrition.calories} kcal
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate({ view: 'recipe', slug: recipe.slug })}
                            className="font-sans font-medium text-stone-900 hover:text-rose-900 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Step-by-Step →
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Tier 3: Classic Confectionery Quick-Index Archive */}
            {!isFiltering && (
              <section
                className="mt-20 pt-12 border-t border-stone-200"
                aria-labelledby="archive-heading"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-4">
                    <p className="text-xs font-medium text-rose-900">Classic Bakery Index</p>
                    <h2
                      id="archive-heading"
                      className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-stone-900"
                    >
                      More Essential Home Confections
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      Beloved cookies, tea loaves, and one-hour cinnamon rolls—each complete
                      with US &amp; metric gram weights, visual doneness cues, live timers,
                      and full nutrition facts.
                    </p>
                  </div>

                  <div className="lg:col-span-8 divide-y divide-stone-200 border-t border-stone-200 lg:border-t-0">
                    {archiveQuickBakes.map((bake, idx) => (
                      <article
                        key={bake.id}
                        className="py-5 first:lg:pt-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 group"
                      >
                        <div className="max-w-xl">
                          <div className="text-xs text-stone-500 font-mono tabular-nums">
                            0{idx + 1}. {bake.category} · {bake.totalMinutes} min ·{' '}
                            {bake.servings} {bake.yieldUnit} · {bake.heatLabel}
                          </div>
                          <h3 className="mt-1.5 font-serif text-xl font-medium text-stone-900 group-hover:text-rose-900 transition-colors">
                            <a
                              href={`#recipe/${bake.slug}`}
                              onClick={(e) => {
                                e.preventDefault();
                                navigate({ view: 'recipe', slug: bake.slug });
                              }}
                            >
                              {bake.title}
                            </a>
                          </h3>
                          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                            {bake.subtitle}
                          </p>
                        </div>

                        <div className="flex sm:flex-col sm:items-end justify-between gap-2 shrink-0">
                          <span className="font-mono text-xs text-stone-600 tabular-nums whitespace-nowrap">
                            {bake.difficulty} · {bake.nutrition.calories} kcal
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate({ view: 'recipe', slug: bake.slug })}
                            className="text-xs font-medium text-rose-900 hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                          >
                            Open Baking Guide →
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Premium Baking Reference Guides Strip */}
            <section
              className="mt-20 pt-12 border-t border-stone-200"
              aria-labelledby="guides-heading"
            >
              <h2 id="guides-heading" className="sr-only">
                Baking Reference Guides and Standards
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-[#F7F5F2] border border-stone-200 p-8 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-stone-500">
                      12 Core Staples · Gram-to-Cup Weights
                    </p>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-stone-900">
                      Baker’s Pantry &amp; Troubleshooting Guide
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      Look up exact gram weights per cup for flour, butter, sugar, and cocoa—
                      plus proven test-kitchen fixes for domed muffins, flaky scones, shiny
                      brownies, and level cakes.
                    </p>
                  </div>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'baking-guide' })}
                      className="inline-flex items-center gap-2 text-sm font-medium text-rose-900 hover:underline underline-offset-4 cursor-pointer"
                    >
                      <span>Open the Baking Guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-[#F7F5F2] border border-stone-200 p-8 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-stone-500">
                      Triple-Tested · USDA FoodData Central
                    </p>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-stone-900">
                      Test Bakery &amp; Nutrition Standards
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      Read how our pastry editors develop dual cup-and-gram measurements in
                      ordinary home ovens and calculate every FDA-format nutrition panel.
                    </p>
                  </div>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'nutrition-method' })}
                      className="inline-flex items-center gap-2 text-sm font-medium text-rose-900 hover:underline underline-offset-4 cursor-pointer"
                    >
                      <span>Read Testing Standards</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <Footer onNavigate={navigate} />

      <SavedDrawer
        isOpen={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        onNavigate={navigate}
      />

      <AuthModal />
    </div>
  );
}
