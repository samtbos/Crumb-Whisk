import { useState } from 'react';
import { Menu, User as UserIcon, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import type { PageRoute } from './RecipeJsonLd';

interface HeaderProps {
  route: PageRoute;
  savedCount: number;
  onNavigate: (route: PageRoute) => void;
  onOpenSaved: () => void;
}

export function Header({ route, savedCount, onNavigate, onOpenSaved }: HeaderProps) {
  const { user, userProfile, openAuthModal } = useFirebase();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; target: PageRoute; active: boolean }[] = [
    {
      label: 'Recipes',
      target: { view: 'home' },
      active: route.view === 'home' || route.view === 'recipe',
    },
    {
      label: 'Baking Guide',
      target: { view: 'baking-guide' },
      active: route.view === 'baking-guide',
    },
    {
      label: 'Baking History',
      target: { view: 'baking-history' },
      active: route.view === 'baking-history',
    },
    {
      label: 'About',
      target: { view: 'about' },
      active: route.view === 'about',
    },
  ];

  const handleNav = (target: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  const firstName = (
    userProfile?.displayName ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'Account'
  )
    .trim()
    .split(/\s+/)[0]
    .slice(0, 14);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav({ view: 'home' });
          }}
          className="font-serif text-xl sm:text-[23px] font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 hover:text-rose-900 transition-colors"
        >
          Crumb &amp; Whisk
        </a>

        {/* Zone 2: 4 Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={`#${item.target.view}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.target);
              }}
              aria-current={item.active ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                item.active
                  ? 'text-stone-900 border-rose-900'
                  : 'border-transparent hover:text-stone-900 hover:border-stone-300'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Account Access & Primary Saved Bakes Action */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleNav({ view: 'baking-history' })}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-stone-700 border border-stone-300 bg-white hover:border-stone-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
            >
              <UserIcon className="w-3.5 h-3.5 text-rose-900" />
              <span>{firstName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="hidden sm:inline-flex items-center px-3 py-2 text-xs sm:text-sm font-medium text-stone-700 border border-stone-300 bg-white hover:border-stone-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSaved}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-10"
          >
            {savedCount > 0 ? `Saved (${savedCount})` : 'Saved Bakes'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={`#${item.target.view}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.target);
              }}
              className={`block px-3 py-2.5 text-sm font-medium rounded-md ${
                item.active
                  ? 'bg-stone-100 text-stone-900'
                  : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
              }`}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 mt-2 border-t border-stone-200">
            {user ? (
              <button
                type="button"
                onClick={() => handleNav({ view: 'baking-history' })}
                className="w-full text-left px-3 py-2.5 text-sm font-medium text-rose-900 hover:bg-stone-50 rounded-md cursor-pointer"
              >
                Account &amp; Baking History ({firstName})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('signup');
                }}
                className="w-full text-left px-3 py-2.5 text-sm font-medium text-rose-900 hover:bg-stone-50 rounded-md cursor-pointer"
              >
                Create Account / Sign In
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
