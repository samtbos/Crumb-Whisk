import { useState } from 'react';
import type { NutritionPerServing } from '../data/recipes';

interface NutritionLabelProps {
  nutrition: NutritionPerServing;
  servings: number;
  yieldUnit: string;
  scaleMultiplier: number;
  recipeTitle: string;
  reviewedBy: string;
}

// FDA 2020 Daily Reference Values (2,000 kcal adult diet)
const DV = {
  totalFat: 78,
  saturatedFat: 20,
  cholesterol: 300,
  sodium: 2300,
  totalCarbs: 275,
  dietaryFiber: 28,
  addedSugars: 50,
  protein: 50,
  vitaminD: 20,
  calcium: 1300,
  iron: 18,
  potassium: 4700,
};

function pct(value: number, reference: number): number {
  return Math.round((value / reference) * 100);
}

function fmt(value: number, decimals = 0): string {
  if (decimals === 0) return String(Math.round(value));
  const rounded = Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(decimals);
}

export function NutritionLabel({
  nutrition,
  servings,
  yieldUnit,
  scaleMultiplier,
  recipeTitle,
  reviewedBy,
}: NutritionLabelProps) {
  const [viewMode, setViewMode] = useState<'serving' | 'batch'>('serving');

  const totalServings = Math.max(1, Math.round(servings * scaleMultiplier));
  const factor = viewMode === 'serving' ? 1 : totalServings;

  const calories = Math.round(nutrition.calories * factor);
  const totalFat = nutrition.totalFat * factor;
  const saturatedFat = nutrition.saturatedFat * factor;
  const transFat = nutrition.transFat * factor;
  const cholesterol = nutrition.cholesterol * factor;
  const sodium = nutrition.sodium * factor;
  const totalCarbs = nutrition.totalCarbs * factor;
  const dietaryFiber = nutrition.dietaryFiber * factor;
  const totalSugars = nutrition.totalSugars * factor;
  const addedSugars = nutrition.addedSugars * factor;
  const protein = nutrition.protein * factor;
  const vitaminD = nutrition.vitaminD * factor;
  const calcium = nutrition.calcium * factor;
  const iron = nutrition.iron * factor;
  const potassium = nutrition.potassium * factor;

  const carbCal = totalCarbs * 4;
  const proteinCal = protein * 4;
  const fatCal = totalFat * 9;
  const macroSum = Math.max(1, carbCal + proteinCal + fatCal);
  const carbPct = Math.round((carbCal / macroSum) * 100);
  const proteinPct = Math.round((proteinCal / macroSum) * 100);
  const fatPct = Math.max(0, 100 - carbPct - proteinPct);

  return (
    <section
      id="nutrition-facts"
      aria-label={`Nutrition Facts for ${recipeTitle}`}
      className="print-break-avoid"
    >
      <div className="flex items-center justify-between gap-3 mb-3 no-print">
        <span className="text-xs font-medium text-stone-600">Display values</span>
        <div
          role="group"
          aria-label="Nutrition label quantity"
          className="inline-flex items-center p-0.5 bg-stone-100 rounded-md border border-stone-200"
        >
          <button
            type="button"
            onClick={() => setViewMode('serving')}
            className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              viewMode === 'serving'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Per Serving
          </button>
          <button
            type="button"
            onClick={() => setViewMode('batch')}
            className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              viewMode === 'batch'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Full Batch ({totalServings})
          </button>
        </div>
      </div>

      {/* Authentic FDA-Style Nutrition Facts Panel */}
      <div className="bg-white border-2 border-stone-900 p-4 text-stone-900">
        <h3 className="font-sans text-[28px] font-extrabold leading-none tracking-tight pb-1 border-b border-stone-900">
          Nutrition Facts
        </h3>

        <div className="py-1.5 border-b-[8px] border-stone-900 text-sm">
          <div className="text-stone-700 tabular-nums">
            {totalServings} {yieldUnit} per batch
          </div>
          <div className="flex items-baseline justify-between gap-2 font-bold mt-0.5">
            <span>{viewMode === 'serving' ? 'Serving size' : 'Batch size'}</span>
            <span className="text-right font-mono text-xs tabular-nums">
              {viewMode === 'serving'
                ? nutrition.servingSize
                : `Entire batch (${totalServings} ${yieldUnit})`}
            </span>
          </div>
        </div>

        <div className="py-2 border-b-[4px] border-stone-900">
          <div className="text-xs font-bold">
            Amount {viewMode === 'serving' ? 'per serving' : 'per full batch'}
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold tracking-tight">Calories</span>
            <span className="font-mono text-3xl font-bold tabular-nums leading-none">
              {calories}
            </span>
          </div>
        </div>

        <div className="text-right text-xs font-bold py-1 border-b border-stone-900">
          % Daily Value*
        </div>

        <div className="divide-y divide-stone-300 text-[13px] leading-snug">
          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              <strong className="font-bold">Total Fat</strong>{' '}
              <span className="font-mono tabular-nums">{fmt(totalFat, 1)}g</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(totalFat, DV.totalFat)}%
            </span>
          </div>

          <div className="py-1 pl-4 flex items-baseline justify-between gap-2">
            <span>
              Saturated Fat{' '}
              <span className="font-mono tabular-nums">{fmt(saturatedFat, 1)}g</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(saturatedFat, DV.saturatedFat)}%
            </span>
          </div>

          <div className="py-1 pl-4 flex items-baseline justify-between gap-2">
            <span>
              <em>Trans</em> Fat{' '}
              <span className="font-mono tabular-nums">{fmt(transFat, 1)}g</span>
            </span>
            <span className="sr-only">No daily value established</span>
          </div>

          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              <strong className="font-bold">Cholesterol</strong>{' '}
              <span className="font-mono tabular-nums">{fmt(cholesterol)}mg</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(cholesterol, DV.cholesterol)}%
            </span>
          </div>

          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              <strong className="font-bold">Sodium</strong>{' '}
              <span className="font-mono tabular-nums">{fmt(sodium)}mg</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(sodium, DV.sodium)}%
            </span>
          </div>

          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              <strong className="font-bold">Total Carbohydrate</strong>{' '}
              <span className="font-mono tabular-nums">{fmt(totalCarbs)}g</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(totalCarbs, DV.totalCarbs)}%
            </span>
          </div>

          <div className="py-1 pl-4 flex items-baseline justify-between gap-2">
            <span>
              Dietary Fiber{' '}
              <span className="font-mono tabular-nums">{fmt(dietaryFiber, 1)}g</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(dietaryFiber, DV.dietaryFiber)}%
            </span>
          </div>

          <div className="py-1 pl-4 flex items-baseline justify-between gap-2">
            <span>
              Total Sugars{' '}
              <span className="font-mono tabular-nums">{fmt(totalSugars)}g</span>
            </span>
            <span className="sr-only">No daily value established</span>
          </div>

          <div className="py-1 pl-8 flex items-baseline justify-between gap-2">
            <span>
              Includes <span className="font-mono tabular-nums">{fmt(addedSugars)}g</span> Added Sugars
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(addedSugars, DV.addedSugars)}%
            </span>
          </div>

          <div className="py-1.5 flex items-baseline justify-between gap-2 border-b-[8px] border-stone-900">
            <span>
              <strong className="font-bold">Protein</strong>{' '}
              <span className="font-mono tabular-nums">{fmt(protein)}g</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {pct(protein, DV.protein)}%
            </span>
          </div>
        </div>

        <div className="divide-y divide-stone-300 text-[13px] border-b-[4px] border-stone-900">
          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              Vitamin D <span className="font-mono tabular-nums">{fmt(vitaminD, 1)}mcg</span>
            </span>
            <span className="font-mono tabular-nums">{pct(vitaminD, DV.vitaminD)}%</span>
          </div>
          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              Calcium <span className="font-mono tabular-nums">{fmt(calcium)}mg</span>
            </span>
            <span className="font-mono tabular-nums">{pct(calcium, DV.calcium)}%</span>
          </div>
          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              Iron <span className="font-mono tabular-nums">{fmt(iron, 1)}mg</span>
            </span>
            <span className="font-mono tabular-nums">{pct(iron, DV.iron)}%</span>
          </div>
          <div className="py-1 flex items-baseline justify-between gap-2">
            <span>
              Potassium <span className="font-mono tabular-nums">{fmt(potassium)}mg</span>
            </span>
            <span className="font-mono tabular-nums">{pct(potassium, DV.potassium)}%</span>
          </div>
        </div>

        <p className="text-[11px] leading-snug text-stone-700 pt-2">
          * The % Daily Value (DV) tells you how much a nutrient in a serving of food
          contributes to a daily diet. 2,000 calories a day is used for general nutrition
          advice.
        </p>
      </div>

      {/* Explicit Energy Distribution Bar */}
      <div className="mt-4 pt-4 border-t border-stone-200">
        <div className="flex items-center justify-between text-xs text-stone-600 mb-2">
          <span className="font-medium text-stone-800">Calorie Balance</span>
          <span className="font-mono tabular-nums">
            {carbPct}% Carbs · {proteinPct}% Protein · {fatPct}% Fat
          </span>
        </div>
        <div
          className="h-2 w-full flex overflow-hidden rounded-xs bg-stone-200"
          role="img"
          aria-label={`Calorie distribution: ${carbPct}% carbohydrates, ${proteinPct}% protein, ${fatPct}% fat`}
        >
          <div style={{ width: `${carbPct}%` }} className="bg-stone-800" />
          <div style={{ width: `${proteinPct}%` }} className="bg-rose-900" />
          <div style={{ width: `${fatPct}%` }} className="bg-stone-400" />
        </div>
        <div className="grid grid-cols-3 gap-2 mt-2 text-[11px] text-stone-600">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-stone-800 inline-block shrink-0" aria-hidden="true" />
            <span>Carbs ({fmt(totalCarbs)}g)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-rose-900 inline-block shrink-0" aria-hidden="true" />
            <span>Protein ({fmt(protein)}g)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-stone-400 inline-block shrink-0" aria-hidden="true" />
            <span>Fat ({fmt(totalFat, 1)}g)</span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-stone-500">
        Analyzed via USDA FoodData Central gram weights and reviewed by {reviewedBy}.
        Values vary slightly with ingredient brands and garnishes.
      </p>
    </section>
  );
}
