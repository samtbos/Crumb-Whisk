import type { PageRoute } from './RecipeJsonLd';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (route: PageRoute) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="border-t border-stone-200 bg-[#F7F5F2] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-stone-200">
          <div className="md:col-span-5">
            <a
              href="#home"
              onClick={go({ view: 'home' })}
              className="font-serif text-xl font-semibold text-stone-900"
            >
              Crumb &amp; Whisk
            </a>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 max-w-sm">
              An independent home-baking publication featuring classic cakes, muffins,
              waffles, glazed doughnuts, scones, and confections—triple-tested with metric
              weights, visual baking cues, and transparent nutrition facts.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wide text-stone-900 mb-3">
              Bakery Index
            </h2>
            <ul className="space-y-2.5 text-sm text-stone-600">
              <li>
                <a href="#home" onClick={go({ view: 'home' })} className="hover:text-stone-900">
                  All Confectionery Recipes
                </a>
              </li>
              <li>
                <a
                  href="#baking-guide"
                  onClick={go({ view: 'baking-guide' })}
                  className="hover:text-stone-900"
                >
                  Pantry Weights &amp; Troubleshooting
                </a>
              </li>
              <li>
                <a
                  href="#baking-history"
                  onClick={go({ view: 'baking-history' })}
                  className="hover:text-stone-900"
                >
                  My Baking History &amp; Account
                </a>
              </li>
              <li>
                <a
                  href="#nutrition-method"
                  onClick={go({ view: 'nutrition-method' })}
                  className="hover:text-stone-900"
                >
                  Test Bakery &amp; Nutrition Standards
                </a>
              </li>
              <li>
                <a href="#about" onClick={go({ view: 'about' })} className="hover:text-stone-900">
                  About Crumb &amp; Whisk
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold tracking-wide text-stone-900 mb-3">
              Policies &amp; Reader Trust
            </h2>
            <ul className="space-y-2.5 text-sm text-stone-600">
              <li>
                <a
                  href="#privacy"
                  onClick={go({ view: 'privacy' })}
                  className="hover:text-stone-900"
                >
                  Privacy Policy &amp; Advertising Disclosure
                </a>
              </li>
              <li>
                <a href="#terms" onClick={go({ view: 'terms' })} className="hover:text-stone-900">
                  Terms of Use &amp; Allergen Disclaimer
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={go({ view: 'contact' })}
                  className="hover:text-stone-900"
                >
                  Contact the Test Bakery
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} Crumb &amp; Whisk. Nutrition labels are informational
            estimates derived from USDA FoodData Central standard gram weights.
          </p>
          <p className="whitespace-nowrap shrink-0">Independent Home Baking Journal</p>
        </div>
      </div>
    </footer>
  );
}
