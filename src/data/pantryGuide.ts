export interface BakingStaple {
  id: string;
  name: string;
  category: 'Flours & Starches' | 'Fats & Dairy' | 'Sugars & Cocoa' | 'Leaveners & Flavors';
  gramsPerCup: string;
  shelfLife: string;
  roleInBaking: string;
  storageAdvice: string;
}

export const BAKING_STAPLES: BakingStaple[] = [
  {
    id: 'all-purpose-flour',
    name: 'All-Purpose Flour (Unbleached)',
    category: 'Flours & Starches',
    gramsPerCup: '125 g / cup',
    shelfLife: '12 months',
    roleInBaking: 'Provides balanced gluten structure (10–11.5% protein) suitable for cakes, muffins, waffles, scones, and cookies.',
    storageAdvice: 'Spoon and level into measuring cups—or weigh on a digital scale to prevent dense bakes.'
  },
  {
    id: 'cornstarch',
    name: 'Cornstarch (Cornflour)',
    category: 'Flours & Starches',
    gramsPerCup: '128 g / cup',
    shelfLife: '24+ months',
    roleInBaking: 'Softens cake flour blends and gives Belgian waffles a shatteringly crisp exterior crust.',
    storageAdvice: 'Keep tightly sealed away from stove steam to prevent clumping.'
  },
  {
    id: 'unsalted-butter',
    name: 'Unsalted Sweet Cream Butter',
    category: 'Fats & Dairy',
    gramsPerCup: '227 g (2 sticks)',
    shelfLife: '3 months fridge / 9 months frozen',
    roleInBaking: 'Creates flaky scone strata when cold, airy cakes when creamed at 65°F, and toffee aroma when browned.',
    storageAdvice: 'Always bake with unsalted butter so you control salt precisely across brands.'
  },
  {
    id: 'buttermilk',
    name: 'Cultured Buttermilk',
    category: 'Fats & Dairy',
    gramsPerCup: '240 ml / cup',
    shelfLife: '2–3 weeks refrigerated',
    roleInBaking: 'Tenderizes crumb with gentle lactic acidity and activates baking soda for tall muffins, waffles, and cakes.',
    storageAdvice: 'DIY swap: stir 1 tbsp lemon juice into 1 cup milk and stand 5 minutes.'
  },
  {
    id: 'large-eggs',
    name: 'Large Grade-A Eggs',
    category: 'Fats & Dairy',
    gramsPerCup: '50 g per egg (shelled)',
    shelfLife: '3–4 weeks refrigerated',
    roleInBaking: 'Emulsifies fat and liquid, builds structure, and whips with sugar to create glossy brownie crusts.',
    storageAdvice: 'Warm cold eggs quickly by submerging them in a bowl of warm tap water for 5 minutes.'
  },
  {
    id: 'granulated-sugar',
    name: 'Fine Granulated White Sugar',
    category: 'Sugars & Cocoa',
    gramsPerCup: '200 g / cup',
    shelfLife: 'Indefinite',
    roleInBaking: 'Sweetens, locks in moisture, aerates butter during creaming, and caramelizes crisp cookie rims.',
    storageAdvice: 'Store in a dry canister; rub citrus zest directly into sugar to release bright oils.'
  },
  {
    id: 'brown-sugar',
    name: 'Light or Dark Brown Sugar',
    category: 'Sugars & Cocoa',
    gramsPerCup: '213 g / cup (packed)',
    shelfLife: '18–24 months',
    roleInBaking: 'Molasses adds chewiness to cookies, warmth to muffin streusel, and caramel depth to cinnamon rolls.',
    storageAdvice: 'Keep airtight; revive hardened sugar by sealing with a damp paper towel overnight.'
  },
  {
    id: 'confectioners-sugar',
    name: 'Confectioners’ (Powdered) Sugar',
    category: 'Sugars & Cocoa',
    gramsPerCup: '120 g / cup (sifted)',
    shelfLife: '24 months',
    roleInBaking: 'Dissolves instantly without heat for smooth doughnut glazes, lemon loaf icings, and whipped mascarpone.',
    storageAdvice: 'Always sift before whisking glazes to eliminate tiny white lumps.'
  },
  {
    id: 'dutch-cocoa',
    name: 'Unsweetened Dutch-Process Cocoa',
    category: 'Sugars & Cocoa',
    gramsPerCup: '90 g / cup',
    shelfLife: '24–36 months',
    roleInBaking: 'Delivers dark, smooth, non-bitter chocolate richness in brownies and chocolate cakes.',
    storageAdvice: 'Bloom cocoa in warm melted butter or hot coffee to release trapped aromatics.'
  },
  {
    id: 'baking-powder',
    name: 'Double-Acting Baking Powder',
    category: 'Leaveners & Flavors',
    gramsPerCup: '4 g per tsp',
    shelfLife: '6–12 months once opened',
    roleInBaking: 'Releases leavening gas first on contact with liquid and again in oven heat for domed muffins and fluffy waffles.',
    storageAdvice: 'Test freshness by dropping 1/2 tsp into hot water—it must fizz vigorously immediately.'
  },
  {
    id: 'instant-yeast',
    name: 'Instant (Rapid-Rise) Yeast',
    category: 'Leaveners & Flavors',
    gramsPerCup: '7 g per standard packet (2.25 tsp)',
    shelfLife: '12 months refrigerated / frozen',
    roleInBaking: 'Ferments sugars into carbon dioxide for feather-light glazed doughnuts and soft cinnamon rolls.',
    storageAdvice: 'Keep liquid between 105°F and 115°F (40°C–46°C); hotter water kills yeast cells.'
  },
  {
    id: 'pure-vanilla',
    name: 'Pure Vanilla Extract or Paste',
    category: 'Leaveners & Flavors',
    gramsPerCup: '5 ml per tsp',
    shelfLife: '36+ months',
    roleInBaking: 'Rounds out sweetness and elevates butter, chocolate, and berry notes across virtually every confection.',
    storageAdvice: 'Store in a cool dark cupboard away from direct stove heat.'
  }
];

export interface BakingTroubleshoot {
  issue: string;
  category: string;
  cause: string;
  fix: string;
}

export const TROUBLESHOOTING_GUIDE: BakingTroubleshoot[] = [
  {
    issue: 'My muffins turned out flat instead of domed',
    category: 'Muffins',
    cause: 'Oven temperature was too low at the start, baking powder was expired, or batter was over-mixed.',
    fix: 'Start at 425°F (220°C) for the first 5 minutes to trigger rapid steam lift, then drop to 350°F without opening the door.'
  },
  {
    issue: 'My cake sank in the center after leaving the oven',
    category: 'Cakes',
    cause: 'Opening the oven door too early, under-baking by 3–4 minutes, or over-beating excess air into the batter.',
    fix: 'Verify oven heat with a $7 hanging oven thermometer and check that the center springs back lightly before removing.'
  },
  {
    issue: 'My scones spread flat on the baking sheet',
    category: 'Scones',
    cause: 'Butter softened too much during shaping or the dough went straight into the oven warm.',
    fix: 'Grate frozen butter into flour and chill cut wedges for 10 full minutes in the refrigerator before baking at 400°F.'
  },
  {
    issue: 'My brownies look dull instead of shiny and crackly',
    category: 'Brownies',
    cause: 'Granulated sugar was not fully dissolved into the eggs before folding in the flour.',
    fix: 'Beat eggs and sugar briskly for 2–3 full minutes until pale and silky before adding the melted butter and cocoa.'
  }
];
