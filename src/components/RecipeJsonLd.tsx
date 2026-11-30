import { useEffect } from 'react';
import { RECIPES, type BakingRecipe } from '../data/recipes';

export type PageRoute =
  | { view: 'home' }
  | { view: 'recipe'; slug: string }
  | { view: 'baking-guide' }
  | { view: 'baking-history' }
  | { view: 'nutrition-method' }
  | { view: 'about' }
  | { view: 'privacy' }
  | { view: 'terms' }
  | { view: 'contact' };

interface RecipeJsonLdProps {
  route: PageRoute;
  activeRecipe?: BakingRecipe;
}

export function RecipeJsonLd({ route, activeRecipe }: RecipeJsonLdProps) {
  useEffect(() => {
    const baseUrl = window.location.origin + window.location.pathname;
    let title = 'Crumb & Whisk – Classic Home Baking & Confectionery Recipes';
    let description =
      'Bake classic cakes, domed blueberry muffins, crisp Belgian waffles, glazed doughnuts, flaky scones, and fudgy brownies with step-by-step guides and nutrition labels.';
    let structuredData: Record<string, unknown>;

    if (route.view === 'recipe' && activeRecipe) {
      title = `${activeRecipe.title} – Crumb & Whisk`;
      description = `${activeRecipe.summary} Makes ${activeRecipe.servings} ${activeRecipe.yieldUnit} with step-by-step baking cues, gram conversions, and nutrition facts.`;

      structuredData = {
        '@context': 'https://schema.org',
        '@type': 'Recipe',
        name: activeRecipe.title,
        description: activeRecipe.summary,
        image: activeRecipe.image
          ? [new URL(activeRecipe.image, window.location.origin).href]
          : undefined,
        author: {
          '@type': 'Person',
          name: activeRecipe.author,
        },
        datePublished: activeRecipe.publishedDate,
        dateModified: activeRecipe.updatedDate,
        prepTime: `PT${activeRecipe.prepMinutes}M`,
        cookTime: `PT${activeRecipe.bakeMinutes}M`,
        totalTime: `PT${activeRecipe.totalMinutes}M`,
        recipeYield: `${activeRecipe.servings} ${activeRecipe.yieldUnit}`,
        recipeCategory: activeRecipe.category,
        recipeCuisine: 'Home Bakery & Confectionery',
        keywords: activeRecipe.tags.join(', '),
        recipeIngredient: activeRecipe.ingredients.map(
          (i) =>
            `${i.usAmount} ${i.usUnit} (${i.metricAmount}${i.metricUnit}) ${i.name}${
              i.note ? ` — ${i.note}` : ''
            }`
        ),
        recipeInstructions: activeRecipe.steps.map((step) => ({
          '@type': 'HowToStep',
          position: step.stepNumber,
          name: step.title,
          text: step.instruction,
        })),
        nutrition: {
          '@type': 'NutritionInformation',
          servingSize: activeRecipe.nutrition.servingSize,
          calories: `${activeRecipe.nutrition.calories} calories`,
          fatContent: `${activeRecipe.nutrition.totalFat} g`,
          saturatedFatContent: `${activeRecipe.nutrition.saturatedFat} g`,
          cholesterolContent: `${activeRecipe.nutrition.cholesterol} mg`,
          sodiumContent: `${activeRecipe.nutrition.sodium} mg`,
          carbohydrateContent: `${activeRecipe.nutrition.totalCarbs} g`,
          fiberContent: `${activeRecipe.nutrition.dietaryFiber} g`,
          sugarContent: `${activeRecipe.nutrition.totalSugars} g`,
          proteinContent: `${activeRecipe.nutrition.protein} g`,
        },
      };
    } else {
      if (route.view === 'baking-guide') {
        title = 'Baker’s Pantry, Gram Weights & Troubleshooting – Crumb & Whisk';
        description =
          'Essential baking pantry staples, cup-to-gram conversion weights, and proven fixes for domed muffins, flaky scones, shiny brownies, and tender cakes.';
      } else if (route.view === 'baking-history') {
        title = 'Baking History & Baker Account – Crumb & Whisk';
        description =
          'Track your personal baking history, batch sizes, oven notes, and favorite confections across devices with your Crumb & Whisk baker account.';
      } else if (route.view === 'nutrition-method') {
        title = 'Test Bakery Standards & Nutrition Methodology – Crumb & Whisk';
        description =
          'How Crumb & Whisk triple-tests every confectionery recipe in standard home ovens and calculates FDA-format nutrition facts from gram weights.';
      } else if (route.view === 'about') {
        title = 'About Crumb & Whisk – Editorial Standards';
        description =
          'Meet the pastry editors and food scientists behind Crumb & Whisk and read our home-oven testing pledge and advertising independence policy.';
      } else if (route.view === 'privacy') {
        title = 'Privacy Policy & Advertising Disclosure – Crumb & Whisk';
        description =
          'Read our privacy policy, local browser storage explanation, and Google AdSense third-party cookie disclosures.';
      } else if (route.view === 'terms') {
        title = 'Terms of Use & Nutritional Disclaimer – Crumb & Whisk';
        description =
          'Terms of use, baking copyright guidelines, and allergen/nutritional disclaimers for Crumb & Whisk.';
      } else if (route.view === 'contact') {
        title = 'Contact the Test Bakery – Crumb & Whisk';
        description =
          'Ask a baking question, report a recipe correction, or reach the Crumb & Whisk editorial team.';
      }

      structuredData = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Crumb & Whisk',
        url: baseUrl,
        description,
        publisher: {
          '@type': 'Organization',
          name: 'Crumb & Whisk',
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: RECIPES.length,
          itemListElement: RECIPES.map((recipe, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: recipe.title,
            url: `${baseUrl}#recipe/${recipe.slug}`,
          })),
        },
      };
    }

    document.title = title;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);

    const scriptId = 'crumb-and-whisk-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(structuredData);
  }, [route, activeRecipe]);

  return null;
}
