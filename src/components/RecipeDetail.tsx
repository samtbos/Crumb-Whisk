import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Star,
  Timer,
} from 'lucide-react';
import { RECIPES, type BakingIngredient, type BakingRecipe } from '../data/recipes';
import {
  BLUEPRINT_LIMITS,
  type BakingBatchScale,
  type BakingOutcome,
} from '../firebase';
import { useFirebase } from '../context/FirebaseContext';
import { NutritionLabel } from './NutritionLabel';
import { RecipeImage } from './RecipeImage';
import { RecipeReviews } from './RecipeReviews';
import type { PageRoute } from './RecipeJsonLd';

interface RecipeDetailProps {
  recipe: BakingRecipe;
  isSaved: boolean;
  onToggleSave: (recipeId: string) => void;
  onNavigate: (route: PageRoute) => void;
}

function formatUsAmount(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const whole = Math.floor(rounded);
  const frac = Math.round((rounded - whole) * 100) / 100;

  const fractionMap: [number, string][] = [
    [0.125, '1/8'],
    [0.25, '1/4'],
    [0.33, '1/3'],
    [0.5, '1/2'],
    [0.66, '2/3'],
    [0.67, '2/3'],
    [0.75, '3/4'],
  ];

  for (const [target, label] of fractionMap) {
    if (Math.abs(frac - target) < 0.04) {
      return whole > 0 ? `${whole} ${label}` : label;
    }
  }

  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(1).replace(/\.0$/, '');
}

function formatMetricAmount(value: number): string {
  if (value >= 10) return String(Math.round(value));
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function playBakeChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function RecipeDetail({
  recipe,
  isSaved,
  onToggleSave,
  onNavigate,
}: RecipeDetailProps) {
  const {
    user,
    isVerified,
    userProfile,
    savedMap,
    bakingHistory,
    addBakingLog,
    updateRecipeNote,
    openAuthModal,
  } = useFirebase();
  const [unitSystem, setUnitSystem] = useState<'us' | 'metric'>('us');
  const [scale, setScale] = useState<number>(1);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [noteStatus, setNoteStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  // Inline "Log This Bake" form state
  const [showBakeLogger, setShowBakeLogger] = useState(false);
  const [bakeOutcome, setBakeOutcome] = useState<BakingOutcome>('Turned Out Great');
  const [bakeRating, setBakeRating] = useState<number>(5);
  const [bakeNotes, setBakeNotes] = useState<string>('');
  const [bakeLogStatus, setBakeLogStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const recipeBakeLogs = useMemo(
    () => bakingHistory.filter((entry) => entry.recipeId === recipe.id),
    [bakingHistory, recipe.id]
  );

  // Sync preferred units from user profile when available
  useEffect(() => {
    if (userProfile?.preferredUnits) {
      setUnitSystem(userProfile.preferredUnits);
    }
  }, [userProfile?.preferredUnits]);

  const storedNote = savedMap[recipe.id]?.note ?? '';

  useEffect(() => {
    setNoteDraft(storedNote);
    setNoteStatus('idle');
  }, [storedNote, recipe.id]);

  useEffect(() => {
    setShowBakeLogger(false);
    setBakeLogStatus('idle');
    setBakeNotes('');
    setBakeRating(5);
    setBakeOutcome('Turned Out Great');
  }, [recipe.id]);

  const handleSavePersonalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setNoteStatus('saving');
    try {
      await updateRecipeNote(recipe.id, noteDraft);
      setNoteStatus('saved');
    } catch {
      setNoteStatus('error');
    }
  };

  const handleLogThisBake = async (e: React.FormEvent) => {
    e.preventDefault();
    setBakeLogStatus('saving');
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const scaleLabel: BakingBatchScale = scale === 0.5 ? '0.5x' : scale === 2 ? '2x' : '1x';
    try {
      await addBakingLog({
        recipeId: recipe.id,
        recipeSlug: recipe.slug,
        recipeTitle: recipe.title,
        category: recipe.category,
        bakedOn: todayIso,
        batchScale: scaleLabel,
        outcome: bakeOutcome,
        rating: bakeRating,
        notes: bakeNotes,
      });
      setBakeLogStatus('saved');
      setBakeNotes('');
      setShowBakeLogger(false);
    } catch {
      setBakeLogStatus('error');
    }
  };

  // Single active baking step timer
  const [activeTimerStep, setActiveTimerStep] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerFinishedStep, setTimerFinishedStep] = useState<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    setScale(1);
    setCheckedIngredients({});
    setCompletedSteps({});
    setActiveTimerStep(null);
    setSecondsLeft(0);
    setTimerRunning(false);
    setTimerFinishedStep(null);
  }, [recipe.id]);

  useEffect(() => {
    if (!timerRunning || activeTimerStep === null) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinishedStep(activeTimerStep);
          playBakeChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerRunning, activeTimerStep]);

  const handleStartOrToggleTimer = (stepNum: number, durationSeconds: number) => {
    setTimerFinishedStep(null);
    if (activeTimerStep === stepNum) {
      if (secondsLeft === 0) {
        setSecondsLeft(durationSeconds);
        setTimerRunning(true);
      } else {
        setTimerRunning((prev) => !prev);
      }
    } else {
      setActiveTimerStep(stepNum);
      setSecondsLeft(durationSeconds);
      setTimerRunning(true);
    }
  };

  const handleResetTimer = (durationSeconds: number) => {
    setTimerRunning(false);
    setTimerFinishedStep(null);
    setSecondsLeft(durationSeconds);
  };

  const toggleIngredient = (idx: number) => {
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleStepDone = (stepNum: number) => {
    setCompletedSteps((prev) => ({ ...prev, [stepNum]: !prev[stepNum] }));
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Group ingredients cleanly while preserving original indices for checkboxes
  const ingredientGroups = useMemo(() => {
    const groups: { name: string; items: { item: BakingIngredient; idx: number }[] }[] = [];
    recipe.ingredients.forEach((item, idx) => {
      const groupName = item.group ?? 'Ingredients';
      const existing = groups.find((g) => g.name === groupName);
      if (existing) {
        existing.items.push({ item, idx });
      } else {
        groups.push({ name: groupName, items: [{ item, idx }] });
      }
    });
    return groups;
  }, [recipe.ingredients]);

  const scaledServings = Math.max(1, Math.round(recipe.servings * scale));
  const displayOvenTemp =
    recipe.ovenTempF && recipe.ovenTempC
      ? unitSystem === 'us'
        ? `${recipe.ovenTempF}°F`
        : `${recipe.ovenTempC}°C`
      : recipe.heatLabel;

  const relatedRecipes = RECIPES.filter((r) => r.id !== recipe.id)
    .sort((a, b) => {
      const aMatch = a.category === recipe.category ? 1 : 0;
      const bMatch = b.category === recipe.category ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return (b.image ? 1 : 0) - (a.image ? 1 : 0);
    })
    .slice(0, 3);

  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
      {/* Breadcrumb */}
      <div className="mb-6 no-print">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Baking &amp; Confectionery Recipes</span>
        </button>
      </div>

      {/* Editorial Header */}
      <header className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
          <span className="font-medium text-rose-900">{recipe.category}</span>
          <span aria-hidden="true">·</span>
          <span>{recipe.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{recipe.totalMinutes} min total</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Makes {recipe.servings} {recipe.yieldUnit}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{recipe.nutrition.calories} kcal</span>
        </div>

        <h1 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[44px] font-medium tracking-tight text-stone-900 leading-[1.12]">
          {recipe.title}
        </h1>

        <p className="mt-4 text-base sm:text-lg leading-relaxed text-stone-600">
          {recipe.subtitle}
        </p>

        {/* Byline & Review Credit */}
        <div className="mt-5 pt-4 border-t border-stone-200 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
          <span>By {recipe.author}</span>
          <span aria-hidden="true">·</span>
          <span>Tested &amp; analyzed by {recipe.reviewedBy}</span>
          <span aria-hidden="true">·</span>
          <span>Updated {recipe.updatedDate}</span>
        </div>

        {/* Action Strip */}
        <div className="mt-6 flex flex-wrap items-center gap-3 no-print">
          <button
            type="button"
            onClick={() => scrollToSection('recipe-card')}
            className="px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
          >
            Jump to Recipe
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('nutrition-facts')}
            className="px-4 py-2 text-sm font-medium text-stone-800 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
          >
            Nutrition Label
          </button>
          <button
            type="button"
            onClick={() => onToggleSave(recipe.id)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-stone-800 border border-stone-300 hover:border-stone-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-rose-900" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                <span>Save Bake</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!user) {
                openAuthModal('signup');
              } else {
                setShowBakeLogger(true);
                scrollToSection('log-bake-section');
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-stone-800 border border-stone-300 hover:border-rose-900 hover:text-rose-900 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {recipeBakeLogs.length > 0
                ? `Log Bake (${recipeBakeLogs.length}×)`
                : 'Log Bake'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-stone-700 border border-stone-200 hover:border-stone-400 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
          >
            <Printer className="w-4 h-4" />
            <span>Print Card</span>
          </button>
        </div>
      </header>

      {/* At-a-Glance Bakery Ledger Strip */}
      <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 border-y border-stone-200 py-4 gap-4">
        <div>
          <dt className="text-xs text-stone-500">Prep / Bake Time</dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-stone-900 tabular-nums">
            {recipe.prepMinutes}m prep · {recipe.bakeMinutes}m bake
          </dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Oven / Heat Setting</dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-rose-900 tabular-nums">
            {displayOvenTemp}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Batch Yield</dt>
          <dd className="mt-1 font-mono text-sm font-semibold text-stone-900 tabular-nums">
            {scaledServings} {recipe.yieldUnit}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">Recommended Pan</dt>
          <dd className="mt-1 text-sm font-medium text-stone-900">{recipe.panSize}</dd>
        </div>
      </dl>

      {/* Hero Photo or Clean Editorial Archival Card */}
      {recipe.image ? (
        <figure className="mt-8 max-w-4xl">
          <RecipeImage
            src={recipe.image}
            alt={recipe.imageAlt}
            title={recipe.title}
            aspectClass="aspect-[16/10]"
            priority
          />
          {recipe.imageCaption && (
            <figcaption className="mt-2.5 text-xs font-serif italic text-stone-500">
              {recipe.imageCaption}
            </figcaption>
          )}
        </figure>
      ) : (
        <div className="mt-8 max-w-4xl bg-[#F7F5F2] border border-stone-200 p-6 sm:p-8">
          <p className="text-xs text-stone-500">
            Classic Bakery Quick-Index · {recipe.tags.join(' · ')}
          </p>
          <p className="mt-2 font-serif text-xl text-stone-900 leading-snug">
            {recipe.summary}
          </p>
        </div>
      )}

      {/* Editorial Context ("The Science Behind the Crumb") */}
      <section className="mt-10 max-w-2xl">
        <h2 className="font-serif text-2xl font-medium text-stone-900">
          Why This Recipe Works Every Time
        </h2>
        <p className="mt-3 text-[16px] leading-[1.75] text-stone-700">{recipe.whyItWorks}</p>
        <p className="mt-4 text-sm text-stone-500">
          Notes: {recipe.tags.join(' · ')} · Tools needed: {recipe.equipment.join(', ')}.
        </p>
      </section>

      {/* Main Two-Column Baking & Nutrition Workspace */}
      <div
        id="recipe-card"
        className="mt-12 pt-10 border-t border-stone-200 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
      >
        {/* Left 7 Columns: Ingredients + Step-by-Step Baking Guide */}
        <div className="lg:col-span-7 space-y-12">
          {/* Ingredients Section */}
          <section aria-labelledby="ingredients-heading">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <h2
                  id="ingredients-heading"
                  className="font-serif text-2xl font-medium text-stone-900"
                >
                  Ingredients
                </h2>
                <p className="text-xs text-stone-500 mt-1 tabular-nums">
                  Scaled for {scaledServings} {recipe.yieldUnit} · Click items as you measure
                </p>
              </div>

              {/* Controls: Metric/US Toggle + Batch Scaler */}
              <div className="flex flex-wrap items-center gap-2 no-print">
                <div
                  role="group"
                  aria-label="Measurement unit system"
                  className="inline-flex items-center p-0.5 bg-stone-100 rounded-md border border-stone-200"
                >
                  <button
                    type="button"
                    onClick={() => setUnitSystem('us')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      unitSystem === 'us'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    US Cups
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnitSystem('metric')}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      unitSystem === 'metric'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Metric (g)
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Scale batch size"
                  className="inline-flex items-center p-0.5 bg-stone-100 rounded-md border border-stone-200"
                >
                  {[0.5, 1, 2].map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setScale(mult)}
                      className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        scale === mult
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {mult === 0.5 ? '½x' : `${mult}x`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-6">
              {ingredientGroups.map((group) => (
                <div key={group.name}>
                  {ingredientGroups.length > 1 && (
                    <h3 className="text-xs font-semibold tracking-wide text-rose-900 mb-2">
                      {group.name}
                    </h3>
                  )}
                  <ul className="divide-y divide-stone-100">
                    {group.items.map(({ item, idx }) => {
                      const isChecked = !!checkedIngredients[idx];
                      const amountStr =
                        unitSystem === 'us'
                          ? `${formatUsAmount(item.usAmount * scale)} ${item.usUnit}`
                          : `${formatMetricAmount(item.metricAmount * scale)} ${item.metricUnit}`;

                      return (
                        <li key={`${item.name}-${idx}`} className="py-2.5">
                          <label className="flex items-start gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleIngredient(idx)}
                              className="mt-1 h-4 w-4 rounded border-stone-300 text-rose-900 focus:ring-rose-900 cursor-pointer shrink-0"
                            />
                            <span
                              className={`text-[15px] leading-snug transition-colors ${
                                isChecked ? 'line-through text-stone-400' : 'text-stone-800'
                              }`}
                            >
                              <strong className="font-mono font-semibold text-stone-900 tabular-nums">
                                {amountStr}
                              </strong>{' '}
                              {item.name}
                              {item.note && (
                                <span className="text-stone-500"> — {item.note}</span>
                              )}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Step-by-Step Baking Guide */}
          <section aria-labelledby="instructions-heading">
            <div className="pb-4 border-b border-stone-200 flex items-baseline justify-between gap-4">
              <h2
                id="instructions-heading"
                className="font-serif text-2xl font-medium text-stone-900"
              >
                Step-by-Step Baking Guide
              </h2>
              <span className="font-mono text-xs text-stone-500 tabular-nums">
                {recipe.steps.length} steps · {recipe.totalMinutes} min
              </span>
            </div>

            <ol className="mt-6 space-y-8">
              {recipe.steps.map((step) => {
                const isDone = !!completedSteps[step.stepNumber];
                const isTimerActive = activeTimerStep === step.stepNumber;
                const isFinished = timerFinishedStep === step.stepNumber;
                const displaySecs = isTimerActive ? secondsLeft : (step.durationSeconds ?? 0);

                return (
                  <li
                    key={step.stepNumber}
                    className="pb-6 border-b border-stone-100 last:border-b-0"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-stone-500 font-mono tabular-nums">
                          <span className="font-semibold text-rose-900">
                            {String(step.stepNumber).padStart(2, '0')}.
                          </span>{' '}
                          {step.phase}
                        </div>
                        <h3
                          className={`mt-1 text-base font-semibold ${
                            isDone ? 'line-through text-stone-400' : 'text-stone-900'
                          }`}
                        >
                          {step.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleStepDone(step.stepNumber)}
                        aria-label={`Mark step ${step.stepNumber} complete`}
                        className={`no-print inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isDone
                            ? 'bg-rose-900 text-white border-rose-900'
                            : 'text-stone-600 border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isDone ? 'Done' : 'Check'}</span>
                      </button>
                    </div>

                    <p
                      className={`mt-2.5 text-[15px] leading-[1.72] ${
                        isDone ? 'text-stone-400' : 'text-stone-700'
                      }`}
                    >
                      {step.instruction}
                    </p>

                    {/* Visual Doneness Cue */}
                    {step.visualCue && (
                      <div className="mt-3 px-4 py-2.5 bg-[#F7F5F2] border border-stone-200 text-xs leading-relaxed text-stone-700">
                        <strong className="font-semibold text-stone-900">Baker’s cue:</strong>{' '}
                        {step.visualCue}
                      </div>
                    )}

                    {/* Built-in Step Timer */}
                    {step.durationSeconds && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 no-print">
                        <button
                          type="button"
                          onClick={() =>
                            handleStartOrToggleTimer(step.stepNumber, step.durationSeconds!)
                          }
                          className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isTimerActive && timerRunning
                              ? 'bg-rose-900 text-white border-rose-900'
                              : isFinished
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-stone-50 text-stone-800 border-stone-300 hover:bg-stone-100'
                          }`}
                        >
                          {isTimerActive && timerRunning ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : isTimerActive ? (
                            <Play className="w-3.5 h-3.5" />
                          ) : (
                            <Timer className="w-3.5 h-3.5" />
                          )}
                          <span className="tabular-nums">
                            {isFinished
                              ? 'Timer Complete — Restart'
                              : isTimerActive && timerRunning
                              ? `Pause ${formatTimer(displaySecs)}`
                              : isTimerActive
                              ? `Resume ${formatTimer(displaySecs)}`
                              : `Start ${formatTimer(step.durationSeconds)} timer`}
                          </span>
                        </button>

                        {isTimerActive && (
                          <button
                            type="button"
                            onClick={() => handleResetTimer(step.durationSeconds!)}
                            aria-label="Reset step timer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset</span>
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Baker's Secrets & Storage Notes */}
          <section className="pt-8 border-t border-stone-200 space-y-6">
            <div>
              <h2 className="font-serif text-xl font-medium text-stone-900">
                Pastry Chef Tips &amp; Troubleshooting
              </h2>
              <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-stone-700 list-disc pl-5">
                {recipe.bakerSecrets.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-serif text-xl font-medium text-stone-900">
                Keeping Fresh &amp; Freezing
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-stone-700">
                {recipe.storageTip}
              </p>
            </div>

            {/* Track in Baking History (Firestore Real-Time) */}
            <div id="log-bake-section" className="pt-6 border-t border-stone-200 no-print">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-medium text-stone-900">
                    Track This Bake in Your History
                  </h2>
                  {user && isVerified && recipeBakeLogs.length > 0 && (
                    <p className="mt-1 text-xs text-stone-500 font-mono tabular-nums">
                      You have logged this recipe {recipeBakeLogs.length}{' '}
                      {recipeBakeLogs.length === 1 ? 'time' : 'times'} · Last baked{' '}
                      {recipeBakeLogs[0].bakedOn}
                    </p>
                  )}
                </div>
                {user && isVerified && (
                  <button
                    type="button"
                    onClick={() => onNavigate({ view: 'baking-history' })}
                    className="text-xs font-medium text-rose-900 hover:underline underline-offset-4 cursor-pointer"
                  >
                    View full Baking History →
                  </button>
                )}
              </div>

              {!user ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-[#F7F5F2] border border-stone-200 px-4 py-3 text-xs text-stone-600">
                  <span>
                    Create a baker account with Google, Apple, or Email to log every batch you
                    bake and build your personal baking history.
                  </span>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="font-medium text-rose-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Create Account / Sign In
                  </button>
                </div>
              ) : !isVerified ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-[#F7F5F2] border border-stone-200 px-4 py-3 text-xs text-stone-600">
                  <span>
                    Verify your email (<strong className="text-stone-900">{user.email}</strong>)
                    to start logging bakes to your Baking History.
                  </span>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="font-medium text-rose-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Verify Email
                  </button>
                </div>
              ) : showBakeLogger ? (
                <form
                  onSubmit={handleLogThisBake}
                  className="mt-3 bg-[#F7F5F2] border border-stone-200 p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="quick-bake-outcome"
                        className="block text-xs font-medium text-stone-700 mb-1"
                      >
                        How did it turn out?
                      </label>
                      <select
                        id="quick-bake-outcome"
                        value={bakeOutcome}
                        onChange={(e) => setBakeOutcome(e.target.value as BakingOutcome)}
                        className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white text-stone-900 focus:border-rose-900"
                      >
                        {BLUEPRINT_LIMITS.VALID_BAKING_OUTCOMES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span className="block text-xs font-medium text-stone-700 mb-1">
                        Rating (Batch {scale === 0.5 ? '½x' : `${scale}x`})
                      </span>
                      <div className="flex items-center gap-1 h-9">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setBakeRating(star)}
                            aria-label={`Rate ${star} stars`}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= bakeRating
                                  ? 'fill-rose-900 text-rose-900'
                                  : 'text-stone-300 hover:text-stone-500'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-1 font-mono text-xs text-stone-600">
                          {bakeRating}/5
                        </span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="quick-bake-notes" className="sr-only">
                      Quick baking journal notes
                    </label>
                    <textarea
                      id="quick-bake-notes"
                      rows={2}
                      maxLength={BLUEPRINT_LIMITS.BAKING_NOTES_MAX}
                      value={bakeNotes}
                      onChange={(e) => setBakeNotes(e.target.value)}
                      placeholder="Optional note for your baking log (oven time, mix-ins, or occasion)..."
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-md bg-white text-stone-900 placeholder:text-stone-400 focus:border-rose-900"
                    />
                  </div>
                  {bakeLogStatus === 'error' && (
                    <p className="text-xs font-medium text-rose-900">
                      Could not log this bake right now. Please try again.
                    </p>
                  )}
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={bakeLogStatus === 'saving'}
                      className="px-4 py-2 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md cursor-pointer"
                    >
                      {bakeLogStatus === 'saving' ? 'Logging...' : 'Save to Baking History'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBakeLogger(false)}
                      className="text-xs text-stone-600 hover:text-stone-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-[#F7F5F2] border border-stone-200 px-4 py-3 text-xs text-stone-600">
                  <span>
                    {bakeLogStatus === 'saved'
                      ? 'Logged! This bake has been added to your Baking History.'
                      : 'Just pulled this batch out of the oven? Record it in your baking journal.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setBakeLogStatus('idle');
                      setShowBakeLogger(true);
                    }}
                    className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    I Baked This
                  </button>
                </div>
              )}
            </div>

            {/* Private Personal Oven Notes (Synced via Firestore) */}
            <div className="pt-6 border-t border-stone-200 no-print">
              <h2 className="font-serif text-xl font-medium text-stone-900">
                Your Private Oven Notes
              </h2>
              {user && isVerified ? (
                <form onSubmit={handleSavePersonalNote} className="mt-3 space-y-2.5">
                  <label htmlFor="personal-oven-note" className="sr-only">
                    Private oven note for this recipe
                  </label>
                  <textarea
                    id="personal-oven-note"
                    rows={2}
                    maxLength={BLUEPRINT_LIMITS.SAVED_NOTE_MAX}
                    value={noteDraft}
                    onChange={(e) => {
                      setNoteDraft(e.target.value);
                      if (noteStatus === 'saved') setNoteStatus('idle');
                    }}
                    placeholder="Record your oven timing tweak, pan brand, or favorite mix-in (private to your account)..."
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 placeholder:text-stone-400 focus:border-rose-900"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-stone-500 tabular-nums">
                      {noteDraft.length}/{BLUEPRINT_LIMITS.SAVED_NOTE_MAX} chars · Saves to
                      Saved Bakes
                    </span>
                    <div className="flex items-center gap-3">
                      {noteStatus === 'saved' && (
                        <span className="text-xs font-medium text-stone-700">Note saved</span>
                      )}
                      {noteStatus === 'error' && (
                        <span className="text-xs font-medium text-rose-900">
                          Could not save note
                        </span>
                      )}
                      <button
                        type="submit"
                        disabled={noteStatus === 'saving'}
                        className="px-3.5 py-1.5 text-xs font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                      >
                        {noteStatus === 'saving' ? 'Saving...' : 'Save Private Note'}
                      </button>
                    </div>
                  </div>
                </form>
              ) : user ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-[#F7F5F2] border border-stone-200 px-4 py-3 text-xs text-stone-600">
                  <span>Verify your email address to sync private oven notes.</span>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="font-medium text-rose-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Verify Email
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 bg-[#F7F5F2] border border-stone-200 px-4 py-3 text-xs text-stone-600">
                  <span>
                    Sign in with Google, Apple, or Email to keep private oven notes attached to
                    your saved recipes.
                  </span>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="font-medium text-rose-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    Sign In / Join
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Community Baking Reviews (Firestore Real-Time) */}
          <RecipeReviews recipeSlug={recipe.slug} recipeTitle={recipe.title} />
        </div>

        {/* Right 5 Columns: Sticky FDA Nutrition Label */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <NutritionLabel
            nutrition={recipe.nutrition}
            servings={recipe.servings}
            yieldUnit={recipe.yieldUnit}
            scaleMultiplier={scale}
            recipeTitle={recipe.title}
            reviewedBy={recipe.reviewedBy}
          />

          <div className="bg-[#F7F5F2] border border-stone-200 p-5 text-xs leading-relaxed text-stone-600 no-print">
            <h3 className="font-semibold text-stone-900 mb-1.5">
              Triple-Tested in Standard Home Ovens
            </h3>
            <p>
              Every recipe at Crumb &amp; Whisk is weighed in grams, baked across gas and
              electric home ovens, and analyzed against USDA FoodData Central for transparent
              nutrition facts.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'nutrition-method' })}
              className="mt-2.5 font-medium text-rose-900 underline underline-offset-4 hover:text-rose-950 cursor-pointer"
            >
              Read our Testing &amp; Nutrition Standards
            </button>
          </div>
        </aside>
      </div>

      {/* More Bakery Favorites */}
      <section className="mt-16 pt-12 border-t border-stone-200 no-print">
        <div className="flex items-baseline justify-between gap-4 mb-6">
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            More from the Bakery Index
          </h2>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="text-sm font-medium text-rose-900 hover:underline underline-offset-4 cursor-pointer"
          >
            Browse all bakes
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {relatedRecipes.map((rel) => (
            <article key={rel.id} className="group flex flex-col">
              <a
                href={`#recipe/${rel.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate({ view: 'recipe', slug: rel.slug });
                }}
                className="block"
              >
                <RecipeImage
                  src={rel.image}
                  alt={rel.imageAlt}
                  title={rel.title}
                  aspectClass="aspect-[4/3]"
                  className="group-hover:[&_img]:scale-[1.025]"
                />
                <div className="mt-3 text-xs text-stone-500 font-mono tabular-nums">
                  {rel.category} · {rel.totalMinutes} min · {rel.servings} {rel.yieldUnit}
                </div>
                <h3 className="mt-1.5 font-serif text-lg font-medium text-stone-900 group-hover:text-rose-900 transition-colors leading-snug">
                  {rel.title}
                </h3>
              </a>
            </article>
          ))}
        </div>
      </section>
    </article>
  );
}
