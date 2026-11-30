export type BakingCategory =
  | 'Cakes'
  | 'Muffins & Scones'
  | 'Waffles & Doughnuts'
  | 'Cookies & Bars';

export type DifficultyLevel = 'Beginner' | 'Easy' | 'Weekend Bake';

export interface BakingIngredient {
  name: string;
  usAmount: number;
  usUnit: string;
  metricAmount: number;
  metricUnit: string;
  note?: string;
  group?: string;
}

export interface BakingStep {
  stepNumber: number;
  phase: 'Prep' | 'Mix' | 'Shape & Rest' | 'Bake & Fry' | 'Glaze & Finish';
  title: string;
  instruction: string;
  visualCue?: string;
  durationSeconds?: number;
}

export interface NutritionPerServing {
  servingSize: string;
  calories: number;
  totalFat: number; // g
  saturatedFat: number; // g
  transFat: number; // g
  cholesterol: number; // mg
  sodium: number; // mg
  totalCarbs: number; // g
  dietaryFiber: number; // g
  totalSugars: number; // g
  addedSugars: number; // g
  protein: number; // g
  vitaminD: number; // mcg
  calcium: number; // mg
  iron: number; // mg
  potassium: number; // mg
}

export interface BakingRecipe {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: BakingCategory;
  difficulty: DifficultyLevel;
  tags: string[];
  featured: boolean;
  isLead?: boolean;
  prepMinutes: number;
  bakeMinutes: number;
  totalMinutes: number;
  servings: number;
  yieldUnit: string;
  ovenTempF: number | null;
  ovenTempC: number | null;
  heatLabel: string;
  panSize: string;
  image?: string;
  imageAlt: string;
  imageCaption?: string;
  author: string;
  reviewedBy: string;
  publishedDate: string;
  updatedDate: string;
  summary: string;
  whyItWorks: string;
  equipment: string[];
  ingredients: BakingIngredient[];
  steps: BakingStep[];
  bakerSecrets: string[];
  nutrition: NutritionPerServing;
  storageTip: string;
}

export const RECIPES: BakingRecipe[] = [
  {
    id: 'velvet-vanilla-berry-cake',
    slug: 'classic-velvet-vanilla-berry-sponge-cake',
    title: 'Classic Velvet Vanilla Berry Layer Cake',
    subtitle: 'Tender two-layer buttermilk vanilla sponge frosted with lightly sweetened whipped mascarpone cream and fresh seasonal berries.',
    category: 'Cakes',
    difficulty: 'Easy',
    tags: ['Celebration Cake', 'Make-Ahead Friendly', 'Classic'],
    featured: true,
    isLead: true,
    prepMinutes: 20,
    bakeMinutes: 28,
    totalMinutes: 48,
    servings: 12,
    yieldUnit: 'slices',
    ovenTempF: 350,
    ovenTempC: 175,
    heatLabel: '350°F / 175°C',
    panSize: 'Two 8-inch (20 cm) round cake pans',
    image: '/src/assets/images/hero_vanilla_berry_cake_1796015747235.jpg',
    imageAlt: 'Two-layer golden vanilla sponge cake frosted with whipped mascarpone cream, topped with fresh strawberries and blackberries on a dark stoneware cake stand with one neat slice plated.',
    imageCaption: 'Fig. 1 — Reverse-creamed vanilla sponge stays plush even after chilling, paired with a five-minute whipped mascarpone frosting.',
    author: 'Hannah Mercer, Pastry Editor',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-10-12',
    updatedDate: '2026-11-21',
    summary: 'An approachable bakery-worthy vanilla celebration cake that uses everyday supermarket butter, buttermilk, and eggs—no fancy piping skills required.',
    whyItWorks: 'Combining melted butter with a splash of neutral oil delivers rich butter aroma while keeping the sponge noticeably moist for three full days. Whipped mascarpone cream stabilizes naturally without heavy shortening, giving you crisp cake slices and a delicate dairy finish.',
    equipment: ['Two 8-inch round cake pans', 'Parchment paper', 'Hand or stand mixer', 'Wire cooling rack'],
    ingredients: [
      { group: 'Vanilla Sponge', name: 'All-purpose flour', usAmount: 2.25, usUnit: 'cups', metricAmount: 280, metricUnit: 'g' },
      { group: 'Vanilla Sponge', name: 'Granulated sugar', usAmount: 1.5, usUnit: 'cups', metricAmount: 300, metricUnit: 'g' },
      { group: 'Vanilla Sponge', name: 'Baking powder', usAmount: 2.5, usUnit: 'tsp', metricAmount: 10, metricUnit: 'g' },
      { group: 'Vanilla Sponge', name: 'Fine sea salt', usAmount: 0.5, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g' },
      { group: 'Vanilla Sponge', name: 'Unsalted butter', usAmount: 0.5, usUnit: 'cup', metricAmount: 113, metricUnit: 'g', note: 'softened to room temperature' },
      { group: 'Vanilla Sponge', name: 'Neutral vegetable or canola oil', usAmount: 0.25, usUnit: 'cup', metricAmount: 60, metricUnit: 'ml' },
      { group: 'Vanilla Sponge', name: 'Large eggs', usAmount: 3, usUnit: 'whole', metricAmount: 150, metricUnit: 'g', note: 'room temperature' },
      { group: 'Vanilla Sponge', name: 'Buttermilk', usAmount: 1, usUnit: 'cup', metricAmount: 240, metricUnit: 'ml', note: 'room temperature' },
      { group: 'Vanilla Sponge', name: 'Pure vanilla extract', usAmount: 1, usUnit: 'tbsp', metricAmount: 15, metricUnit: 'ml' },
      { group: 'Whipped Mascarpone & Berries', name: 'Cold heavy whipping cream', usAmount: 1.5, usUnit: 'cups', metricAmount: 360, metricUnit: 'ml' },
      { group: 'Whipped Mascarpone & Berries', name: 'Mascarpone or softened cream cheese', usAmount: 8, usUnit: 'oz', metricAmount: 225, metricUnit: 'g', note: 'chilled' },
      { group: 'Whipped Mascarpone & Berries', name: 'Confectioners’ (powdered) sugar', usAmount: 0.67, usUnit: 'cup', metricAmount: 80, metricUnit: 'g' },
      { group: 'Whipped Mascarpone & Berries', name: 'Fresh strawberries & blackberries', usAmount: 2, usUnit: 'cups', metricAmount: 280, metricUnit: 'g', note: 'rinsed and patted dry' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Prep',
        title: 'Preheat oven and line cake pans',
        instruction: 'Position an oven rack in the center and preheat to 350°F (175°C). Grease two 8-inch round cake pans, line the bottoms with parchment circles, and lightly flour the sides so the layers release cleanly.',
        durationSeconds: 300
      },
      {
        stepNumber: 2,
        phase: 'Mix',
        title: 'Cream butter, oil, and sugar until pale',
        instruction: 'In a large bowl, beat the softened butter, oil, and granulated sugar on medium-high speed for 3 minutes until fluffy and noticeably lighter in color. Add the eggs one at a time, beating 20 seconds after each addition, then beat in the vanilla.',
        visualCue: 'Look for a pale, ribbony butter mixture with no visible streaks of egg.',
        durationSeconds: 240
      },
      {
        stepNumber: 3,
        phase: 'Mix',
        title: 'Alternate dry ingredients and buttermilk',
        instruction: 'Whisk the flour, baking powder, and salt in a separate bowl. Mix one-third of the flour into the batter on low speed, followed by half the buttermilk. Repeat, ending with the final third of flour, stopping the second no dry pockets remain.',
        visualCue: 'Batter should look thick, velvety, and smooth—never over-beaten.',
        durationSeconds: 180
      },
      {
        stepNumber: 4,
        phase: 'Bake & Fry',
        title: 'Bake until golden and springy',
        instruction: 'Divide batter evenly between both pans (about 560g per pan) and smooth the tops. Bake for 26 to 28 minutes. Cool in pans for 10 minutes before inverting onto a wire rack to cool completely.',
        visualCue: 'Edges pull slightly from the pan, centers spring back when tapped, and a toothpick returns with 2–3 moist crumbs.',
        durationSeconds: 1680
      },
      {
        stepNumber: 5,
        phase: 'Glaze & Finish',
        title: 'Whip mascarpone cream and assemble',
        instruction: 'Whip cold heavy cream, chilled mascarpone, and powdered sugar on medium-high speed for 2–3 minutes until billowy medium-stiff peaks form. Spread one-third between the cooled cake layers, swirl the rest on top, pile with berries, and dust lightly with powdered sugar.',
        visualCue: 'Stop whipping as soon as peaks hold their shape cleanly to avoid grainy cream.',
        durationSeconds: 180
      }
    ],
    bakerSecrets: [
      'Room-temperature eggs and buttermilk emulsify smoothly into butter; cold dairy causes batter to curdle and bake dense.',
      'Weighing batter equally between the two cake pans guarantees level layers that bake at the exact same rate.',
      'Never frost even slightly warm sponge—mascarpone cream melts rapidly on warm cake.'
    ],
    nutrition: {
      servingSize: '1 slice (1/12 cake, 145g)',
      calories: 445,
      totalFat: 25,
      saturatedFat: 13.5,
      transFat: 0.4,
      cholesterol: 110,
      sodium: 240,
      totalCarbs: 49,
      dietaryFiber: 1.5,
      totalSugars: 29,
      addedSugars: 26,
      protein: 6,
      vitaminD: 0.9,
      calcium: 95,
      iron: 1.5,
      potassium: 160
    },
    storageTip: 'Refrigerate covered in a cake dome for up to 3 days. Let slices stand at room temperature for 15 minutes before serving for the softest crumb.'
  },
  {
    id: 'bakery-blueberry-streusel-muffins',
    slug: 'bakery-style-blueberry-streusel-muffins',
    title: 'Bakery-Style Domed Blueberry Crumb Muffins',
    subtitle: 'Tall, tender vanilla-buttermilk muffins bursting with juicy blueberries under a crisp cinnamon sugar streusel crown.',
    category: 'Muffins & Scones',
    difficulty: 'Beginner',
    tags: ['Under 30 Min Bake', 'Breakfast Bakery', 'Freezer-Friendly'],
    featured: true,
    prepMinutes: 12,
    bakeMinutes: 21,
    totalMinutes: 33,
    servings: 12,
    yieldUnit: 'muffins',
    ovenTempF: 425,
    ovenTempC: 220,
    heatLabel: '425°F → 350°F (220°C → 175°C)',
    panSize: '12-cup standard muffin tin',
    image: '/src/assets/images/baking_blueberry_muffins_1796015747844.jpg',
    imageAlt: 'Tall bakery-style golden blueberry muffins with crunchy cinnamon sugar streusel tops cooling on a dark wire rack over parchment paper.',
    imageCaption: 'Fig. 2 — An initial 5-minute high-heat blast at 425°F (220°C) lifts the batter into dramatic, crackly coffee-shop domes.',
    author: 'Hannah Mercer, Pastry Editor',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-10-18',
    updatedDate: '2026-11-19',
    summary: 'Soft, sky-high blueberry muffins with a crunchy brown-sugar cinnamon streusel that come together in one mixing bowl with zero electric mixer.',
    whyItWorks: 'The secret to genuine bakery domes is thermal shock: starting the oven at 425°F (220°C) for five minutes causes rapid steam and leavening expansion before dropping to 350°F (175°C) to bake the interior evenly without burning the streusel.',
    equipment: ['12-cup muffin pan', 'Paper liners', 'Two mixing bowls', 'Rubber spatula'],
    ingredients: [
      { group: 'Cinnamon Streusel', name: 'All-purpose flour', usAmount: 0.33, usUnit: 'cup', metricAmount: 42, metricUnit: 'g' },
      { group: 'Cinnamon Streusel', name: 'Light brown sugar', usAmount: 0.33, usUnit: 'cup', metricAmount: 70, metricUnit: 'g' },
      { group: 'Cinnamon Streusel', name: 'Ground cinnamon', usAmount: 1, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g' },
      { group: 'Cinnamon Streusel', name: 'Unsalted butter', usAmount: 3, usUnit: 'tbsp', metricAmount: 42, metricUnit: 'g', note: 'melted' },
      { group: 'Muffin Batter', name: 'All-purpose flour', usAmount: 2.5, usUnit: 'cups', metricAmount: 315, metricUnit: 'g' },
      { group: 'Muffin Batter', name: 'Baking powder', usAmount: 1, usUnit: 'tbsp', metricAmount: 12, metricUnit: 'g' },
      { group: 'Muffin Batter', name: 'Fine salt', usAmount: 0.5, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g' },
      { group: 'Muffin Batter', name: 'Granulated sugar', usAmount: 1, usUnit: 'cup', metricAmount: 200, metricUnit: 'g' },
      { group: 'Muffin Batter', name: 'Large eggs', usAmount: 2, usUnit: 'whole', metricAmount: 100, metricUnit: 'g' },
      { group: 'Muffin Batter', name: 'Unsalted butter', usAmount: 0.5, usUnit: 'cup', metricAmount: 113, metricUnit: 'g', note: 'melted and slightly cooled' },
      { group: 'Muffin Batter', name: 'Whole milk or buttermilk', usAmount: 1, usUnit: 'cup', metricAmount: 240, metricUnit: 'ml' },
      { group: 'Muffin Batter', name: 'Pure vanilla extract', usAmount: 2, usUnit: 'tsp', metricAmount: 10, metricUnit: 'ml' },
      { group: 'Muffin Batter', name: 'Fresh or frozen blueberries', usAmount: 1.75, usUnit: 'cups', metricAmount: 260, metricUnit: 'g', note: 'tossed with 1 tbsp flour' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Prep',
        title: 'Heat oven high and rub streusel',
        instruction: 'Preheat oven to 425°F (220°C) and line a 12-cup muffin tin. Stir together the streusel flour, brown sugar, cinnamon, and melted butter with a fork until coarse pebbles form; set aside.',
        durationSeconds: 180
      },
      {
        stepNumber: 2,
        phase: 'Mix',
        title: 'Whisk wet and fold into dry ingredients',
        instruction: 'Whisk flour, baking powder, and salt in a large bowl. In a jug, whisk sugar, eggs, melted butter, milk, and vanilla until smooth. Pour into the dry bowl and fold gently 10–12 strokes until almost combined.',
        visualCue: 'A few small flour lumps are ideal—over-stirring creates tough tunnels inside muffins.',
        durationSeconds: 180
      },
      {
        stepNumber: 3,
        phase: 'Shape & Rest',
        title: 'Fold in berries and crown with streusel',
        instruction: 'Gently fold in the flour-dusted blueberries in 4 strokes. Scoop batter generously all the way to the top rims of all 12 liners, then press cinnamon streusel evenly over every mound.',
        durationSeconds: 180
      },
      {
        stepNumber: 4,
        phase: 'Bake & Fry',
        title: 'High-heat lift, then finish baking',
        instruction: 'Bake at 425°F (220°C) for exactly 5 minutes. Without opening the oven door, reduce temperature to 350°F (175°C) and bake 15 to 16 minutes more until deeply golden. Cool 5 minutes in pan, then move to a rack.',
        visualCue: 'Tops are tall, domed, and golden-crusted; a toothpick inserted in the center comes out clean.',
        durationSeconds: 1260
      }
    ],
    bakerSecrets: [
      'Tossing blueberries in 1 tablespoon of flour keeps them suspended evenly throughout the muffin instead of sinking to the paper liner.',
      'If using frozen blueberries, fold them in straight from the freezer without thawing so they do not dye the batter purple.',
      'For mega bakery domes, bake only 6 muffins per pan using every second cavity so hot air circulates all around each crown.'
    ],
    nutrition: {
      servingSize: '1 large muffin (110g)',
      calories: 325,
      totalFat: 12,
      saturatedFat: 7.2,
      transFat: 0.3,
      cholesterol: 62,
      sodium: 235,
      totalCarbs: 50,
      dietaryFiber: 2,
      totalSugars: 25,
      addedSugars: 22,
      protein: 5,
      vitaminD: 0.6,
      calcium: 105,
      iron: 1.8,
      potassium: 135
    },
    storageTip: 'Store cooled muffins in an airtight container lined with a paper towel for 3 days at room temperature, or freeze individually up to 2 months.'
  },
  {
    id: 'crisp-belgian-buttermilk-waffles',
    slug: 'crisp-golden-belgian-buttermilk-waffles',
    title: 'Crisp Golden Belgian Buttermilk Waffles',
    subtitle: 'Shatteringly crisp deep-pocketed waffles with a feather-light vanilla interior, served with melted butter, berries, and warm syrup.',
    category: 'Waffles & Doughnuts',
    difficulty: 'Beginner',
    tags: ['Under 30 Min', 'Breakfast Bakery', 'No Mixer Needed'],
    featured: true,
    prepMinutes: 10,
    bakeMinutes: 15,
    totalMinutes: 25,
    servings: 6,
    yieldUnit: 'waffles',
    ovenTempF: null,
    ovenTempC: null,
    heatLabel: 'Medium-High Waffle Iron',
    panSize: 'Deep Belgian or standard waffle iron',
    image: '/src/assets/images/baking_belgian_waffles_1796015749116.jpg',
    imageAlt: 'Two crisp golden Belgian buttermilk waffles stacked on a stoneware plate with melting butter, fresh raspberries, blueberries, powdered sugar, and warm maple syrup.',
    imageCaption: 'Fig. 3 — Replacing a quarter of the flour with cornstarch creates an airy, audible crispness that holds up under maple syrup.',
    author: 'Marcus Lin, Test Kitchen Baker',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-10-24',
    updatedDate: '2026-11-22',
    summary: 'Weekend-caliber Belgian waffles ready in 25 minutes using pantry cornstarch and tangy buttermilk for light, golden pockets that never go soggy.',
    whyItWorks: 'Plain flour waffles often steam and turn limp within minutes. Swapping 1/4 cup of flour for cornstarch reduces gluten formation and sets a crisp, lacy exterior crust while buttermilk and baking soda create generous interior lift.',
    equipment: ['Waffle iron', 'Two mixing bowls', 'Whisk', 'Wire cooling rack'],
    ingredients: [
      { group: 'Waffle Batter', name: 'All-purpose flour', usAmount: 1.75, usUnit: 'cups', metricAmount: 220, metricUnit: 'g' },
      { group: 'Waffle Batter', name: 'Cornstarch', usAmount: 0.25, usUnit: 'cup', metricAmount: 32, metricUnit: 'g' },
      { group: 'Waffle Batter', name: 'Granulated sugar', usAmount: 2, usUnit: 'tbsp', metricAmount: 25, metricUnit: 'g' },
      { group: 'Waffle Batter', name: 'Baking powder', usAmount: 2, usUnit: 'tsp', metricAmount: 8, metricUnit: 'g' },
      { group: 'Waffle Batter', name: 'Baking soda', usAmount: 0.5, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g' },
      { group: 'Waffle Batter', name: 'Fine salt', usAmount: 0.5, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g' },
      { group: 'Waffle Batter', name: 'Buttermilk', usAmount: 1.75, usUnit: 'cups', metricAmount: 420, metricUnit: 'ml' },
      { group: 'Waffle Batter', name: 'Large eggs', usAmount: 2, usUnit: 'whole', metricAmount: 100, metricUnit: 'g' },
      { group: 'Waffle Batter', name: 'Unsalted butter', usAmount: 6, usUnit: 'tbsp', metricAmount: 85, metricUnit: 'g', note: 'melted and cooled' },
      { group: 'Waffle Batter', name: 'Pure vanilla extract', usAmount: 1.5, usUnit: 'tsp', metricAmount: 7, metricUnit: 'ml' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Prep',
        title: 'Preheat waffle iron fully',
        instruction: 'Plug in your waffle iron on medium-high (or setting 4 of 5) and let it heat for at least 5 full minutes. If serving everyone together, warm your oven to 200°F (95°C) with a wire rack set on a baking sheet.',
        durationSeconds: 300
      },
      {
        stepNumber: 2,
        phase: 'Mix',
        title: 'Combine dry and wet ingredients',
        instruction: 'Whisk flour, cornstarch, sugar, baking powder, baking soda, and salt in a large bowl. In another bowl, whisk buttermilk, eggs, cooled melted butter, and vanilla. Pour wet into dry and stir gently until mostly smooth.',
        visualCue: 'Small pea-sized lumps are completely fine; rest batter 5 minutes while iron finishes heating.',
        durationSeconds: 300
      },
      {
        stepNumber: 3,
        phase: 'Bake & Fry',
        title: 'Cook until steam stops escaping',
        instruction: 'Lightly brush the hot iron with oil if needed. Pour 1/2 to 3/4 cup batter onto the center grids, close the lid, and cook 3.5 to 4.5 minutes without peeking early.',
        visualCue: 'Waffles are crisply cooked when heavy steam stops puffing from the sides and the lid lifts effortlessly.',
        durationSeconds: 240
      },
      {
        stepNumber: 4,
        phase: 'Glaze & Finish',
        title: 'Hold crisp on a wire rack and serve',
        instruction: 'Transfer finished waffles in a single layer onto a wire rack (never stacked directly on a plate, which traps steam) until ready to top with butter, berries, confectioners’ sugar, and warm syrup.',
        durationSeconds: 60
      }
    ],
    bakerSecrets: [
      'Stacking hot waffles on a flat plate traps steam and softens the bottom crust in 30 seconds; always rest them on a wire rack.',
      'No buttermilk in the fridge? Stir 1.5 tablespoons of lemon juice or white vinegar into 1.75 cups whole milk and let sit 5 minutes.',
      'Leftover waffles re-crisp better in a standard pop-up toaster than in a microwave.'
    ],
    nutrition: {
      servingSize: '1 Belgian waffle (135g, plain)',
      calories: 320,
      totalFat: 14,
      saturatedFat: 8.2,
      transFat: 0.4,
      cholesterol: 95,
      sodium: 410,
      totalCarbs: 40,
      dietaryFiber: 1.2,
      totalSugars: 7,
      addedSugars: 4,
      protein: 8,
      vitaminD: 0.8,
      calcium: 175,
      iron: 2.1,
      potassium: 195
    },
    storageTip: 'Cool completely on a wire rack, then freeze in a zip-top bag separated by parchment for up to 2 months. Toast straight from frozen.'
  },
  {
    id: 'vanilla-glazed-yeast-doughnuts',
    slug: 'pillow-soft-vanilla-glazed-yeast-doughnuts',
    title: 'Pillow-Soft Vanilla Glazed Yeast Doughnuts',
    subtitle: 'Feather-light fried brioche-style ring doughnuts dipped warm in a translucent speckled vanilla bean sugar glaze.',
    category: 'Waffles & Doughnuts',
    difficulty: 'Weekend Bake',
    tags: ['Classic Confectionery', 'Yeast Dough', 'Bakery Favorite'],
    featured: true,
    prepMinutes: 25,
    bakeMinutes: 15,
    totalMinutes: 115,
    servings: 12,
    yieldUnit: 'doughnuts',
    ovenTempF: 350,
    ovenTempC: 175,
    heatLabel: '350°F / 175°C Neutral Oil',
    panSize: 'Heavy Dutch oven + 3-inch round cutter',
    image: '/src/assets/images/baking_glazed_doughnuts_1796015751085.jpg',
    imageAlt: 'Golden fried yeast ring doughnuts coated in glossy speckled vanilla bean glaze resting on a black cooling rack over white marble with one doughnut bitten open showing airy crumb.',
    imageCaption: 'Fig. 4 — Maintaining oil steadily at 350°F (175°C) yields golden exteriors, pale signature side-rings, and zero oil absorption.',
    author: 'Hannah Mercer, Pastry Editor',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-10-30',
    updatedDate: '2026-11-24',
    summary: 'Authentic doughnut-shop glazed rings made at home with warm milk, butter, instant yeast, and a two-minute vanilla bean dip.',
    whyItWorks: 'Enriching yeast dough with melted butter and two egg yolks produces a tender, feathery tear without heavy elasticity. Frying on parchment squares lets you lower each proofed ring into 350°F oil without deflating its delicate rise.',
    equipment: ['Heavy Dutch oven or deep skillet', 'Instant-read thermometer', '3-inch & 1-inch cutters', 'Wire rack over baking sheet'],
    ingredients: [
      { group: 'Yeast Dough', name: 'Warm whole milk (105°F / 40°C)', usAmount: 1, usUnit: 'cup', metricAmount: 240, metricUnit: 'ml' },
      { group: 'Yeast Dough', name: 'Instant or active dry yeast', usAmount: 2.25, usUnit: 'tsp', metricAmount: 7, metricUnit: 'g', note: '1 standard packet' },
      { group: 'Yeast Dough', name: 'Granulated sugar', usAmount: 0.25, usUnit: 'cup', metricAmount: 50, metricUnit: 'g' },
      { group: 'Yeast Dough', name: 'Large egg yolks', usAmount: 2, usUnit: 'yolks', metricAmount: 36, metricUnit: 'g', note: 'room temperature' },
      { group: 'Yeast Dough', name: 'Unsalted butter', usAmount: 4, usUnit: 'tbsp', metricAmount: 56, metricUnit: 'g', note: 'melted and warm' },
      { group: 'Yeast Dough', name: 'All-purpose flour', usAmount: 3.25, usUnit: 'cups', metricAmount: 405, metricUnit: 'g', note: 'plus extra for dusting' },
      { group: 'Yeast Dough', name: 'Fine salt & freshly grated nutmeg', usAmount: 0.75, usUnit: 'tsp', metricAmount: 4, metricUnit: 'g', note: '1/2 tsp salt + 1/4 tsp nutmeg' },
      { group: 'Yeast Dough', name: 'Neutral vegetable or canola oil', usAmount: 4, usUnit: 'cups', metricAmount: 950, metricUnit: 'ml', note: 'for frying' },
      { group: 'Vanilla Bean Glaze', name: 'Confectioners’ sugar', usAmount: 2, usUnit: 'cups', metricAmount: 240, metricUnit: 'g', note: 'sifted' },
      { group: 'Vanilla Bean Glaze', name: 'Whole milk', usAmount: 4, usUnit: 'tbsp', metricAmount: 60, metricUnit: 'ml' },
      { group: 'Vanilla Bean Glaze', name: 'Vanilla bean paste or extract', usAmount: 1.5, usUnit: 'tsp', metricAmount: 7, metricUnit: 'ml' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Mix',
        title: 'Bloom yeast and knead soft dough',
        instruction: 'Stir yeast and 1 tablespoon sugar into warm milk; let stand 5 minutes until foamy. Mix in remaining sugar, egg yolks, melted butter, salt, nutmeg, and flour. Knead 6 minutes by mixer (or 8 minutes by hand) until smooth and slightly tacky.',
        visualCue: 'Dough pulls cleanly from bowl sides and bounces back slowly when poked.',
        durationSeconds: 480
      },
      {
        stepNumber: 2,
        phase: 'Shape & Rest',
        title: 'First rise until doubled',
        instruction: 'Transfer dough to a lightly oiled bowl, cover tightly with a damp towel, and let rise in a warm spot for 50–60 minutes until doubled in size.',
        visualCue: 'Pressing two fingers gently into the dough leaves a light indentation.',
        durationSeconds: 3000
      },
      {
        stepNumber: 3,
        phase: 'Shape & Rest',
        title: 'Roll, cut rings, and proof 25 minutes',
        instruction: 'Roll dough on a floured surface to 1/2-inch (1.2 cm) thickness. Cut 12 rings with a 3-inch cutter and punch 1-inch centers (save the doughnut holes!). Place each ring on a square of parchment, cover loosely, and proof 25 minutes until puffy.',
        durationSeconds: 1500
      },
      {
        stepNumber: 4,
        phase: 'Bake & Fry',
        title: 'Fry 60 seconds per side at 350°F',
        instruction: 'Heat 2 inches of neutral oil in a Dutch oven to 350°F (175°C). Lower 3 doughnuts at a time using their parchment squares (peel parchment off with tongs after 5 seconds). Fry 60 seconds per side until evenly golden brown, then drain on a wire rack.',
        visualCue: 'Doughnuts float high with a classic pale equator ring around the middle.',
        durationSeconds: 120
      },
      {
        stepNumber: 5,
        phase: 'Glaze & Finish',
        title: 'Dip warm into vanilla bean glaze',
        instruction: 'Whisk sifted confectioners’ sugar, milk, and vanilla bean paste until glossy and pourable. Dip each warm doughnut face-down into the glaze, let excess drip back into the bowl, and rest 5 minutes on the wire rack to set into a crackly sheen.',
        durationSeconds: 300
      }
    ],
    bakerSecrets: [
      'A tiny 1/4 teaspoon of freshly grated nutmeg is the classic secret note that makes homemade doughnuts taste like an authentic bakery.',
      'Monitor oil temperature between batches—oil below 335°F creates greasy rings, while oil above 370°F browns the crust before the center cooks.',
      'Dip doughnuts while still warm (not scorching hot) so the glaze sets thin, shiny, and translucent.'
    ],
    nutrition: {
      servingSize: '1 glazed ring doughnut (78g)',
      calories: 315,
      totalFat: 12,
      saturatedFat: 3.4,
      transFat: 0.1,
      cholesterol: 42,
      sodium: 135,
      totalCarbs: 48,
      dietaryFiber: 1,
      totalSugars: 24,
      addedSugars: 22,
      protein: 5,
      vitaminD: 0.3,
      calcium: 35,
      iron: 1.7,
      potassium: 85
    },
    storageTip: 'Yeast doughnuts are at absolute peak texture the day they are fried. Re-warm leftovers for 8 seconds in the microwave to restore softness.'
  },
  {
    id: 'flaky-cranberry-orange-scones',
    slug: 'flaky-cranberry-orange-buttermilk-scones',
    title: 'Flaky Cranberry-Orange Buttermilk Scones',
    subtitle: 'Tall, pastry-layered golden scones scented with fresh orange zest, studded with sweet-tart cranberries, and topped with coarse sugar.',
    category: 'Muffins & Scones',
    difficulty: 'Easy',
    tags: ['Under 30 Min Bake', 'Tea Time', 'Freezer-Friendly'],
    featured: true,
    prepMinutes: 15,
    bakeMinutes: 18,
    totalMinutes: 33,
    servings: 8,
    yieldUnit: 'scones',
    ovenTempF: 400,
    ovenTempC: 205,
    heatLabel: '400°F / 205°C',
    panSize: 'Parchment-lined baking sheet',
    image: '/src/assets/images/baking_buttermilk_scones_1796015751206.jpg',
    imageAlt: 'Golden flaky triangular buttermilk scones studded with dried cranberries and coarse sugar arranged on a speckled ceramic platter beside clotted cream and berry jam.',
    imageCaption: 'Fig. 5 — Grating frozen butter directly into flour creates hundreds of micro-steam pockets for tender, biscuit-like layers.',
    author: 'Hannah Mercer, Pastry Editor',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-11-04',
    updatedDate: '2026-11-25',
    summary: 'Never dry or crumbly: these flaky tea-room scones bake tall and buttery in 18 minutes using cold grated butter and a quick letter-fold.',
    whyItWorks: 'Dry scones happen when butter melts into flour during mixing. Using frozen butter grated on a box grater—plus a 10-minute pre-bake chill—keeps discrete pockets of butter solid until the 400°F oven flashes them into tall, flaky layers.',
    equipment: ['Baking sheet & parchment', 'Box grater', 'Large bowl', 'Sharp bench scraper or knife'],
    ingredients: [
      { group: 'Scone Dough', name: 'All-purpose flour', usAmount: 2.25, usUnit: 'cups', metricAmount: 280, metricUnit: 'g' },
      { group: 'Scone Dough', name: 'Granulated sugar', usAmount: 0.33, usUnit: 'cup', metricAmount: 65, metricUnit: 'g' },
      { group: 'Scone Dough', name: 'Baking powder', usAmount: 2.5, usUnit: 'tsp', metricAmount: 10, metricUnit: 'g' },
      { group: 'Scone Dough', name: 'Fine sea salt', usAmount: 0.5, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g' },
      { group: 'Scone Dough', name: 'Fresh orange zest', usAmount: 1, usUnit: 'tbsp', metricAmount: 6, metricUnit: 'g', note: 'from 1 large orange' },
      { group: 'Scone Dough', name: 'Frozen unsalted butter', usAmount: 0.5, usUnit: 'cup', metricAmount: 113, metricUnit: 'g', note: '1 stick, coarsely grated' },
      { group: 'Scone Dough', name: 'Cold heavy cream or buttermilk', usAmount: 0.67, usUnit: 'cup', metricAmount: 160, metricUnit: 'ml' },
      { group: 'Scone Dough', name: 'Large egg', usAmount: 1, usUnit: 'whole', metricAmount: 50, metricUnit: 'g', note: 'cold' },
      { group: 'Scone Dough', name: 'Pure vanilla extract', usAmount: 1, usUnit: 'tsp', metricAmount: 5, metricUnit: 'ml' },
      { group: 'Scone Dough', name: 'Dried cranberries (or currants)', usAmount: 0.75, usUnit: 'cup', metricAmount: 95, metricUnit: 'g' },
      { group: 'Finish', name: 'Heavy cream & coarse sparkling sugar', usAmount: 2, usUnit: 'tbsp', metricAmount: 25, metricUnit: 'g', note: 'for brushing and dusting' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Prep',
        title: 'Rub orange zest into sugar and grate frozen butter',
        instruction: 'Rub the orange zest into the granulated sugar with your fingertips until fragrant and pale gold. Whisk in the flour, baking powder, and salt, then grate the frozen butter straight into the bowl and toss lightly so every shred is flour-coated.',
        durationSeconds: 240
      },
      {
        stepNumber: 2,
        phase: 'Mix',
        title: 'Bring together a shaggy dough',
        instruction: 'Whisk cold cream, egg, and vanilla together. Drizzle over the flour bowl, scatter in the dried cranberries, and fold gently with a fork just until large moist clumps form with a few dry crumbs at the bottom.',
        visualCue: 'Do not knead smooth—visible flecks of butter are what make scones flaky.',
        durationSeconds: 180
      },
      {
        stepNumber: 3,
        phase: 'Shape & Rest',
        title: 'Letter-fold, slice wedges, and chill 10 minutes',
        instruction: 'Turn onto a lightly floured counter, pat into a rectangle, fold in half once, and pat into a 7-inch round disc (1 inch thick). Slice straight down into 8 wedges, space on a parchment-lined sheet, brush tops with cream, sprinkle coarse sugar, and chill in the fridge for 10 minutes while the oven heats to 400°F (205°C).',
        durationSeconds: 600
      },
      {
        stepNumber: 4,
        phase: 'Bake & Fry',
        title: 'Bake until tall and deeply golden',
        instruction: 'Bake on the middle rack for 16 to 18 minutes until crisp around the edges and golden across the tops. Cool 10 minutes before splitting with clotted cream and jam.',
        visualCue: 'Scones double in height with visible flaky strata along the cut edges.',
        durationSeconds: 1080
      }
    ],
    bakerSecrets: [
      'Rubbing citrus zest into sugar first releases essential oils from the peel, perfuming the entire pastry.',
      'Press straight down with a sharp knife without sawing when slicing wedges—twisting seals the pastry edges and restricts oven rise.',
      'Unbaked shaped wedges freeze beautifully for up to 2 months; bake directly from frozen by adding 3 extra minutes.'
    ],
    nutrition: {
      servingSize: '1 scone (92g)',
      calories: 340,
      totalFat: 16,
      saturatedFat: 9.8,
      transFat: 0.4,
      cholesterol: 68,
      sodium: 255,
      totalCarbs: 44,
      dietaryFiber: 1.8,
      totalSugars: 17,
      addedSugars: 11,
      protein: 5,
      vitaminD: 0.6,
      calcium: 100,
      iron: 1.9,
      potassium: 115
    },
    storageTip: 'Keep in an airtight tin at room temperature for 2 days. Refresh in a 325°F (165°C) oven for 4 minutes to restore crisp edges.'
  },
  {
    id: 'crackly-top-dark-fudge-brownies',
    slug: 'crackly-top-dark-cocoa-fudge-brownies',
    title: 'Crackly-Top Dark Cocoa Fudge Brownies',
    subtitle: 'Dense, truffle-rich dark chocolate brownies crowned with a signature paper-thin glossy crinkle crust and flaky sea salt.',
    category: 'Cookies & Bars',
    difficulty: 'Beginner',
    tags: ['One-Bowl', 'Chocolate', 'Bakery Favorite'],
    featured: true,
    prepMinutes: 12,
    bakeMinutes: 26,
    totalMinutes: 38,
    servings: 16,
    yieldUnit: 'squares',
    ovenTempF: 350,
    ovenTempC: 175,
    heatLabel: '350°F / 175°C',
    panSize: '8×8-inch (20 cm) metal square pan',
    image: '/src/assets/images/baking_fudge_brownies_1796015751750.jpg',
    imageAlt: 'Stack of four thick dark chocolate fudge brownies with shiny crackly crusts sprinkled with flaky sea salt on parchment paper over a pale limestone slab.',
    imageCaption: 'Fig. 6 — Dissolving sugar thoroughly into warm melted butter and whipped eggs creates the classic meringue-like shiny brownie crust.',
    author: 'Marcus Lin, Test Kitchen Baker',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-11-08',
    updatedDate: '2026-11-26',
    summary: 'Fudgy, intensely chocolaty brownies using everyday cocoa powder and pantry chocolate chips—engineered for an unmistakable shiny crinkle top.',
    whyItWorks: 'The legendary shiny brownie crust is actually a thin sugar-egg meringue that rises to the surface as the pan heats. Blooming unsweetened cocoa in hot melted butter unlocks deep chocolate flavor while whisking eggs and sugar briskly dissolves crystals completely.',
    equipment: ['8×8-inch metal baking pan', 'Parchment paper sling', 'Heatproof bowl', 'Whisk or hand mixer'],
    ingredients: [
      { group: 'Brownie Batter', name: 'Unsalted butter', usAmount: 0.5, usUnit: 'cup', metricAmount: 113, metricUnit: 'g' },
      { group: 'Brownie Batter', name: 'Dark or semisweet chocolate chips', usAmount: 0.75, usUnit: 'cup', metricAmount: 130, metricUnit: 'g', note: 'divided (1/2 cup melted + 1/4 cup folded)' },
      { group: 'Brownie Batter', name: 'Granulated sugar', usAmount: 1, usUnit: 'cup', metricAmount: 200, metricUnit: 'g' },
      { group: 'Brownie Batter', name: 'Packed light brown sugar', usAmount: 0.33, usUnit: 'cup', metricAmount: 70, metricUnit: 'g' },
      { group: 'Brownie Batter', name: 'Large eggs', usAmount: 2, usUnit: 'whole', metricAmount: 100, metricUnit: 'g', note: 'plus 1 extra egg yolk' },
      { group: 'Brownie Batter', name: 'Pure vanilla extract', usAmount: 1.5, usUnit: 'tsp', metricAmount: 7, metricUnit: 'ml' },
      { group: 'Brownie Batter', name: 'Unsweetened Dutch-process cocoa powder', usAmount: 0.5, usUnit: 'cup', metricAmount: 45, metricUnit: 'g' },
      { group: 'Brownie Batter', name: 'All-purpose flour', usAmount: 0.67, usUnit: 'cup', metricAmount: 85, metricUnit: 'g' },
      { group: 'Brownie Batter', name: 'Fine sea salt & espresso powder', usAmount: 0.5, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g', note: '1/2 tsp salt + 1/2 tsp instant espresso (optional)' },
      { group: 'Finish', name: 'Flaky sea salt', usAmount: 0.25, usUnit: 'tsp', metricAmount: 1, metricUnit: 'g', note: 'for sprinkling after baking' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Prep',
        title: 'Preheat oven and create a parchment sling',
        instruction: 'Preheat oven to 350°F (175°C). Line an 8×8-inch metal baking pan with two overlapping strips of parchment paper leaving 2-inch overhangs so you can lift out the entire block cleanly.',
        durationSeconds: 180
      },
      {
        stepNumber: 2,
        phase: 'Mix',
        title: 'Melt butter and chocolate, then whip eggs with sugar',
        instruction: 'Melt the butter and 1/2 cup of the chocolate chips together until smooth; cool 2 minutes. In a large bowl, beat the eggs, extra yolk, granulated sugar, brown sugar, and vanilla vigorously for 2–3 minutes until thick, pale, and ribbony.',
        visualCue: 'Rub a drop of egg-sugar mixture between two fingers—it should feel silky, not gritty.',
        durationSeconds: 240
      },
      {
        stepNumber: 3,
        phase: 'Mix',
        title: 'Fold in chocolate, cocoa, and flour',
        instruction: 'Whisk the warm melted butter-chocolate into the egg mixture. Sift cocoa powder, flour, salt, and espresso powder on top, then fold gently with a rubber spatula along with the remaining 1/4 cup chocolate chips until glossy and uniform.',
        durationSeconds: 150
      },
      {
        stepNumber: 4,
        phase: 'Bake & Fry',
        title: 'Bake until edges set and center stays fudgy',
        instruction: 'Spread into the prepared pan and bake for 24 to 26 minutes. Remove from the oven, sprinkle lightly with flaky sea salt, and cool completely in the pan (at least 45 minutes) before slicing into 16 clean squares.',
        visualCue: 'Top is shiny and paper-crinkled; a toothpick inserted 2 inches from the edge shows moist fudge crumbs, never dry cake.',
        durationSeconds: 1560
      }
    ],
    bakerSecrets: [
      'Always bake brownies in a light metal pan rather than glass—glass holds heat longer and over-bakes the edges while leaving the middle raw.',
      'Chilling cooled brownies for 20 minutes and wiping a chef knife warm between slices gives sharp patisserie edges.',
      'Half a teaspoon of instant espresso powder does not make brownies taste like coffee—it amplifies dark chocolate depth.'
    ],
    nutrition: {
      servingSize: '1 square (1/16 pan, 48g)',
      calories: 210,
      totalFat: 10,
      saturatedFat: 6.1,
      transFat: 0.2,
      cholesterol: 48,
      sodium: 95,
      totalCarbs: 28,
      dietaryFiber: 2,
      totalSugars: 21,
      addedSugars: 20,
      protein: 3,
      vitaminD: 0.2,
      calcium: 20,
      iron: 1.4,
      potassium: 115
    },
    storageTip: 'Store sliced brownies in an airtight container at room temperature for up to 4 days—they actually turn even fudgier on day two.'
  },
  // Archive Quick-Index Classic Confections (7–9) — Rendered in Editorial Pattern C Directory
  {
    id: 'brown-butter-chocolate-chip-cookies',
    slug: 'brown-butter-soft-chocolate-chip-cookies',
    title: 'Brown-Butter Soft Chocolate Chip Cookies',
    subtitle: 'Crisp caramelized edges, chewy toffee-scented centers, and pools of melted dark chocolate with zero chilling required.',
    category: 'Cookies & Bars',
    difficulty: 'Beginner',
    tags: ['Under 30 Min', 'No Mixer Needed', 'Classic Confectionery'],
    featured: false,
    prepMinutes: 12,
    bakeMinutes: 11,
    totalMinutes: 23,
    servings: 18,
    yieldUnit: 'cookies',
    ovenTempF: 350,
    ovenTempC: 175,
    heatLabel: '350°F / 175°C',
    panSize: 'Two parchment-lined half-sheet pans',
    imageAlt: 'Editorial recipe card for Brown-Butter Soft Chocolate Chip Cookies.',
    author: 'Marcus Lin, Test Kitchen Baker',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-11-11',
    updatedDate: '2026-11-26',
    summary: 'Toasting butter for four minutes transforms standard pantry chocolate chip cookies into nutty, bakery-grade treats ready in 23 minutes.',
    whyItWorks: 'Browning butter toasts the milk solids into butterscotch aroma while evaporating excess water, preventing thin spreading even without overnight dough chilling.',
    equipment: ['Light-colored saucepan', 'Mixing bowl & spatula', 'Baking sheets & parchment'],
    ingredients: [
      { group: 'Cookie Dough', name: 'Unsalted butter', usAmount: 0.75, usUnit: 'cup', metricAmount: 170, metricUnit: 'g', note: 'browned and cooled 5 min' },
      { group: 'Cookie Dough', name: 'Packed dark brown sugar', usAmount: 0.75, usUnit: 'cup', metricAmount: 160, metricUnit: 'g' },
      { group: 'Cookie Dough', name: 'Granulated sugar', usAmount: 0.5, usUnit: 'cup', metricAmount: 100, metricUnit: 'g' },
      { group: 'Cookie Dough', name: 'Large egg + 1 egg yolk', usAmount: 2, usUnit: 'eggs (1 whole, 1 yolk)', metricAmount: 68, metricUnit: 'g' },
      { group: 'Cookie Dough', name: 'Pure vanilla extract', usAmount: 2, usUnit: 'tsp', metricAmount: 10, metricUnit: 'ml' },
      { group: 'Cookie Dough', name: 'All-purpose flour', usAmount: 2, usUnit: 'cups', metricAmount: 250, metricUnit: 'g' },
      { group: 'Cookie Dough', name: 'Baking soda & fine salt', usAmount: 1, usUnit: 'tsp', metricAmount: 6, metricUnit: 'g', note: '1/2 tsp baking soda + 1/2 tsp salt' },
      { group: 'Cookie Dough', name: 'Semisweet chocolate chunks or chips', usAmount: 1.5, usUnit: 'cups', metricAmount: 255, metricUnit: 'g' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Prep',
        title: 'Brown the butter until nutty',
        instruction: 'Melt butter in a light-colored saucepan over medium heat, swirling continuously for 4 minutes until foaming subsides, golden amber flecks appear, and it smells like toasted hazelnuts. Pour into a mixing bowl (including all dark bits) and cool 5 minutes.',
        visualCue: 'Stop heating the moment amber speckles smell nutty so milk solids do not scorch.',
        durationSeconds: 300
      },
      {
        stepNumber: 2,
        phase: 'Mix',
        title: 'Whisk sugars, eggs, and fold in dry ingredients',
        instruction: 'Whisk brown and white sugars into the warm brown butter, then beat in the whole egg, extra yolk, and vanilla for 45 seconds. Fold in flour, baking soda, salt, and chocolate chunks just until combined.',
        durationSeconds: 180
      },
      {
        stepNumber: 3,
        phase: 'Bake & Fry',
        title: 'Scoop tall mounds and bake 10–11 minutes',
        instruction: 'Scoop 2-tablespoon mounds spaced 2 inches apart onto parchment-lined sheets. Bake at 350°F (175°C) for 10–11 minutes. Let cookies firm on the hot baking sheet for 5 minutes before transferring to a rack.',
        visualCue: 'Edges are golden brown while centers still look slightly soft—they finish setting on the pan.',
        durationSeconds: 660
      }
    ],
    bakerSecrets: [
      'Press 3 extra chocolate chunks onto the top of each warm cookie right out of the oven for dramatic bakery chocolate puddles.',
      'Using a light-colored saucepan makes it effortless to spot the exact moment milk solids turn amber brown.'
    ],
    nutrition: {
      servingSize: '1 cookie (52g)',
      calories: 235,
      totalFat: 12,
      saturatedFat: 7.4,
      transFat: 0.3,
      cholesterol: 44,
      sodium: 115,
      totalCarbs: 30,
      dietaryFiber: 1.4,
      totalSugars: 19,
      addedSugars: 18,
      protein: 3,
      vitaminD: 0.2,
      calcium: 22,
      iron: 1.3,
      potassium: 90
    },
    storageTip: 'Stays soft for 5 days in a sealed container. Freeze unbaked dough balls up to 3 months and bake straight from frozen (+2 min).'
  },
  {
    id: 'glazed-lemon-yogurt-loaf',
    slug: 'glazed-lemon-yogurt-pound-loaf-cake',
    title: 'Glazed Lemon Yogurt Loaf Cake',
    subtitle: 'Bright, velvety lemon tea cake drenched in warm citrus syrup and crowned with a crisp white lemon sugar glaze.',
    category: 'Cakes',
    difficulty: 'Beginner',
    tags: ['Tea Time', 'One-Bowl', 'Classic Confectionery'],
    featured: false,
    prepMinutes: 12,
    bakeMinutes: 46,
    totalMinutes: 58,
    servings: 10,
    yieldUnit: 'slices',
    ovenTempF: 350,
    ovenTempC: 175,
    heatLabel: '350°F / 175°C',
    panSize: '9×5-inch (23×13 cm) loaf pan',
    imageAlt: 'Editorial recipe card for Glazed Lemon Yogurt Loaf Cake.',
    author: 'Hannah Mercer, Pastry Editor',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-11-15',
    updatedDate: '2026-11-27',
    summary: 'An everyday French-style gâteau au yaourt infused with two fresh lemons and plain yogurt for a moist crumb that slices like butter.',
    whyItWorks: 'Full-fat or 2% plain yogurt adds tangy acidity that tenderizes flour proteins, while brushing a two-ingredient lemon soak onto the hot loaf locks in bright citrus aroma all the way to the center.',
    equipment: ['9×5-inch loaf pan', 'Parchment paper', 'Whisk & mixing bowl', 'Microplane zester'],
    ingredients: [
      { group: 'Lemon Loaf', name: 'All-purpose flour', usAmount: 1.5, usUnit: 'cups', metricAmount: 190, metricUnit: 'g' },
      { group: 'Lemon Loaf', name: 'Baking powder & fine salt', usAmount: 2.5, usUnit: 'tsp', metricAmount: 11, metricUnit: 'g', note: '2 tsp baking powder + 1/2 tsp salt' },
      { group: 'Lemon Loaf', name: 'Granulated sugar', usAmount: 1, usUnit: 'cup', metricAmount: 200, metricUnit: 'g' },
      { group: 'Lemon Loaf', name: 'Fresh lemon zest', usAmount: 2, usUnit: 'tbsp', metricAmount: 12, metricUnit: 'g', note: 'from 2 large lemons' },
      { group: 'Lemon Loaf', name: 'Plain whole or 2% Greek yogurt', usAmount: 1, usUnit: 'cup', metricAmount: 240, metricUnit: 'g' },
      { group: 'Lemon Loaf', name: 'Large eggs', usAmount: 3, usUnit: 'whole', metricAmount: 150, metricUnit: 'g' },
      { group: 'Lemon Loaf', name: 'Neutral vegetable oil or melted butter', usAmount: 0.5, usUnit: 'cup', metricAmount: 120, metricUnit: 'ml' },
      { group: 'Lemon Loaf', name: 'Fresh lemon juice', usAmount: 2, usUnit: 'tbsp', metricAmount: 30, metricUnit: 'ml' },
      { group: 'Crisp Lemon Glaze', name: 'Confectioners’ sugar', usAmount: 1, usUnit: 'cup', metricAmount: 120, metricUnit: 'g' },
      { group: 'Crisp Lemon Glaze', name: 'Fresh lemon juice', usAmount: 2.5, usUnit: 'tbsp', metricAmount: 38, metricUnit: 'ml' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Mix',
        title: 'Infuse sugar with lemon zest and whisk batter',
        instruction: 'Preheat oven to 350°F (175°C) and line a 9×5-inch loaf pan with parchment. Rub lemon zest into granulated sugar until fragrant. Whisk in yogurt, eggs, lemon juice, and oil until smooth, then fold in flour, baking powder, and salt.',
        durationSeconds: 300
      },
      {
        stepNumber: 2,
        phase: 'Bake & Fry',
        title: 'Bake until domed and golden',
        instruction: 'Pour into the lined loaf pan and bake 45 to 48 minutes. Tent loosely with foil after 35 minutes if browning quickly. Cool 15 minutes in pan, then lift onto a wire rack to cool completely.',
        visualCue: 'A clean center crack forms along the crown and a skewer comes out clean.',
        durationSeconds: 2760
      },
      {
        stepNumber: 3,
        phase: 'Glaze & Finish',
        title: 'Drizzle thick lemon glaze',
        instruction: 'Whisk confectioners’ sugar with fresh lemon juice until thick yet pourable. Spoon down the center of the cooled loaf so translucent ribbons drip neatly down the sides; let set 15 minutes before slicing.',
        durationSeconds: 180
      }
    ],
    bakerSecrets: [
      'Always zest lemons before juicing them—zesting a squeezed half is nearly impossible.',
      'Wait until the loaf is fully cool before glazing so the icing sets white and crisp instead of soaking in.'
    ],
    nutrition: {
      servingSize: '1 thick slice (1/10 loaf, 98g)',
      calories: 315,
      totalFat: 13,
      saturatedFat: 2.1,
      transFat: 0,
      cholesterol: 60,
      sodium: 215,
      totalCarbs: 44,
      dietaryFiber: 0.7,
      totalSugars: 31,
      addedSugars: 30,
      protein: 6,
      vitaminD: 0.4,
      calcium: 85,
      iron: 1.2,
      potassium: 115
    },
    storageTip: 'Wrap tightly in parchment and foil; stays remarkably moist for 4 days on the counter.'
  },
  {
    id: 'one-hour-cinnamon-swirl-rolls',
    slug: 'one-hour-soft-cinnamon-swirl-rolls',
    title: 'One-Hour Soft Cinnamon Swirl Rolls',
    subtitle: 'Plush warm yeast rolls spiraled with brown sugar and Saigon cinnamon, finished with melting vanilla cream-cheese icing.',
    category: 'Muffins & Scones',
    difficulty: 'Easy',
    tags: ['Yeast Dough', 'Breakfast Bakery', 'Bakery Favorite'],
    featured: false,
    prepMinutes: 20,
    bakeMinutes: 22,
    totalMinutes: 62,
    servings: 9,
    yieldUnit: 'rolls',
    ovenTempF: 350,
    ovenTempC: 175,
    heatLabel: '350°F / 175°C',
    panSize: '9×9-inch (23 cm) baking pan',
    imageAlt: 'Editorial recipe card for One-Hour Soft Cinnamon Swirl Rolls.',
    author: 'Hannah Mercer, Pastry Editor',
    reviewedBy: 'Daniel Brooks, Food Scientist',
    publishedDate: '2026-11-19',
    updatedDate: '2026-11-28',
    summary: 'Skip the two-hour double rise: a single warm pan proof delivers pillowy, pull-apart cinnamon rolls in just over an hour.',
    whyItWorks: 'Using instant yeast and warm milk allows you to roll, fill, and slice immediately after a brief 10-minute bench rest—saving an hour while producing tall, tender swirls.',
    equipment: ['9×9-inch baking pan', 'Rolling pin', 'Unflavored dental floss or sharp knife'],
    ingredients: [
      { group: 'Soft Roll Dough', name: 'Warm whole milk (110°F / 43°C)', usAmount: 0.75, usUnit: 'cup', metricAmount: 180, metricUnit: 'ml' },
      { group: 'Soft Roll Dough', name: 'Instant yeast', usAmount: 2.25, usUnit: 'tsp', metricAmount: 7, metricUnit: 'g', note: '1 packet' },
      { group: 'Soft Roll Dough', name: 'Granulated sugar', usAmount: 0.25, usUnit: 'cup', metricAmount: 50, metricUnit: 'g' },
      { group: 'Soft Roll Dough', name: 'Unsalted butter', usAmount: 3, usUnit: 'tbsp', metricAmount: 42, metricUnit: 'g', note: 'melted' },
      { group: 'Soft Roll Dough', name: 'Large egg', usAmount: 1, usUnit: 'whole', metricAmount: 50, metricUnit: 'g' },
      { group: 'Soft Roll Dough', name: 'All-purpose flour', usAmount: 2.75, usUnit: 'cups', metricAmount: 345, metricUnit: 'g' },
      { group: 'Soft Roll Dough', name: 'Fine salt', usAmount: 0.5, usUnit: 'tsp', metricAmount: 3, metricUnit: 'g' },
      { group: 'Cinnamon Filling', name: 'Softened unsalted butter', usAmount: 4, usUnit: 'tbsp', metricAmount: 56, metricUnit: 'g' },
      { group: 'Cinnamon Filling', name: 'Packed dark brown sugar', usAmount: 0.67, usUnit: 'cup', metricAmount: 140, metricUnit: 'g' },
      { group: 'Cinnamon Filling', name: 'Ground cinnamon', usAmount: 1.5, usUnit: 'tbsp', metricAmount: 12, metricUnit: 'g' },
      { group: 'Vanilla Icing', name: 'Softened cream cheese + powdered sugar + milk', usAmount: 1, usUnit: 'batch', metricAmount: 170, metricUnit: 'g', note: '3 oz cream cheese, 3/4 cup powdered sugar, 2 tbsp milk, 1/2 tsp vanilla' }
    ],
    steps: [
      {
        stepNumber: 1,
        phase: 'Mix',
        title: 'Mix and knead quick yeast dough',
        instruction: 'Whisk warm milk, instant yeast, and sugar; rest 5 minutes. Mix in melted butter, egg, salt, and flour, then knead 5 minutes until smooth and elastic. Cover and rest on the counter for 10 minutes to relax gluten.',
        durationSeconds: 600
      },
      {
        stepNumber: 2,
        phase: 'Shape & Rest',
        title: 'Roll, spread cinnamon butter, slice, and rise 20 minutes',
        instruction: 'Roll dough into a 12×15-inch rectangle. Spread softened butter evenly, press brown sugar and cinnamon across the surface, roll tightly into a log, and slice into 9 equal rolls using unscented floss or a serrated knife. Arrange in a greased 9×9-inch pan, cover, and proof 20 minutes in a warm spot while heating oven to 350°F (175°C).',
        visualCue: 'Rolls puff noticeably until sides gently kiss in the pan.',
        durationSeconds: 1200
      },
      {
        stepNumber: 3,
        phase: 'Bake & Fry',
        title: 'Bake golden and spread warm icing',
        instruction: 'Bake 20 to 22 minutes until lightly golden across the swirls. Cool 5 minutes, then spread whipped cream-cheese vanilla icing over the warm rolls so it melts into every spiral.',
        visualCue: 'Internal center temperature reads 190°F (88°C) and tops look pale golden.',
        durationSeconds: 1320
      }
    ],
    bakerSecrets: [
      'Looping unflavored dental floss beneath the log and crossing the ends slices perfect round spirals without squishing the dough.',
      'Pouring 3 tablespoons of warm heavy cream over the proofed rolls right before baking creates ultra-gooey bakery centers.'
    ],
    nutrition: {
      servingSize: '1 iced roll (112g)',
      calories: 385,
      totalFat: 14,
      saturatedFat: 8.6,
      transFat: 0.4,
      cholesterol: 58,
      sodium: 195,
      totalCarbs: 58,
      dietaryFiber: 1.6,
      totalSugars: 29,
      addedSugars: 27,
      protein: 7,
      vitaminD: 0.4,
      calcium: 60,
      iron: 2.1,
      potassium: 130
    },
    storageTip: 'Store tightly covered at room temperature for 2 days or refrigerated up to 5 days; warm 15 seconds in the microwave before serving.'
  }
];
