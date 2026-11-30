import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  BAKING_STAPLES,
  TROUBLESHOOTING_GUIDE,
  type BakingStaple,
} from '../data/pantryGuide';
import {
  BLUEPRINT_LIMITS,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { useFirebase } from '../context/FirebaseContext';
import type { PageRoute } from './RecipeJsonLd';

interface EditorialPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function BakingGuidePage({ onNavigate }: EditorialPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | BakingStaple['category']>('All');

  const categories: ('All' | BakingStaple['category'])[] = [
    'All',
    'Flours & Starches',
    'Fats & Dairy',
    'Sugars & Cocoa',
    'Leaveners & Flavors',
  ];

  const visibleStaples = BAKING_STAPLES.filter(
    (s) => categoryFilter === 'All' || s.category === categoryFilter
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Recipes</span>
      </button>

      <header className="max-w-3xl">
        <p className="text-xs text-stone-500">
          Home Baker’s Reference · 12 Core Ingredients · Standard Cup-to-Gram Chart
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-medium tracking-tight text-stone-900 leading-tight">
          Baker’s Pantry Weights &amp; Troubleshooting Guide
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-stone-600">
          Great home baking relies on twelve everyday supermarket staples and accurate
          measuring. Use this gram-to-cup conversion chart and quick-fix reference whenever
          you bake cakes, muffins, waffles, doughnuts, or scones.
        </p>
      </header>

      {/* Filter Controls */}
      <div className="mt-10 pb-4 border-b border-stone-200">
        <div
          role="group"
          aria-label="Filter baking pantry staples"
          className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-md w-fit"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Conversion & Pantry Reference Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-stone-300 text-xs font-semibold text-stone-500">
              <th className="py-3 pr-4">Baking Staple</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4 text-right">Standard Weight</th>
              <th className="py-3 px-4">Shelf Life</th>
              <th className="py-3 px-4">Why It Matters</th>
              <th className="py-3 pl-4">Baker’s Handling Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 text-sm">
            {visibleStaples.map((item) => (
              <tr key={item.id} className="hover:bg-[#F7F5F2]/70 transition-colors">
                <td className="py-4 pr-4 align-top font-medium text-stone-900">
                  {item.name}
                </td>
                <td className="py-4 px-4 align-top text-xs text-stone-600 whitespace-nowrap">
                  {item.category}
                </td>
                <td className="py-4 px-4 align-top text-right font-mono text-xs font-semibold text-rose-900 tabular-nums whitespace-nowrap">
                  {item.gramsPerCup}
                </td>
                <td className="py-4 px-4 align-top text-xs text-stone-600 whitespace-nowrap">
                  {item.shelfLife}
                </td>
                <td className="py-4 px-4 align-top text-xs leading-relaxed text-stone-700 max-w-xs">
                  {item.roleInBaking}
                </td>
                <td className="py-4 pl-4 align-top text-xs leading-relaxed text-stone-600 max-w-xs">
                  {item.storageAdvice}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Classic Confectionery Troubleshooting */}
      <section className="mt-16 pt-12 border-t border-stone-200">
        <div className="max-w-2xl">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-stone-900">
            Common Baking Problems &amp; Proven Fixes
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-stone-600">
            Most baking setbacks trace back to oven temperature drift, ingredient temperature,
            or over-mixing flour. Here are the four most common home-kitchen issues and how to
            solve them on your next batch.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {TROUBLESHOOTING_GUIDE.map((item, idx) => (
            <div key={item.issue} className="border border-stone-200 bg-[#F7F5F2] p-6">
              <div className="text-xs text-stone-500 font-mono tabular-nums">
                0{idx + 1}. {item.category}
              </div>
              <h3 className="mt-2 font-serif text-xl font-medium text-stone-900 leading-snug">
                {item.issue}
              </h3>
              <dl className="mt-4 space-y-3 text-sm border-t border-stone-200 pt-4">
                <div>
                  <dt className="text-xs font-semibold text-stone-500">Likely Cause</dt>
                  <dd className="mt-1 text-stone-700 leading-relaxed">{item.cause}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-rose-900">Tested Fix</dt>
                  <dd className="mt-1 text-stone-900 leading-relaxed">{item.fix}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function NutritionMethodPage({ onNavigate }: EditorialPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Recipes</span>
      </button>

      <header>
        <p className="text-xs text-stone-500">
          Test Bakery Protocol · USDA FoodData Central · FDA 2020 Reference Values
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-stone-900">
          How We Test Recipes &amp; Calculate Nutrition Labels
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-stone-600">
          Every cake, muffin, waffle, doughnut, scone, and brownie on Crumb &amp; Whisk is
          triple-tested in standard residential ovens and paired with an honest, gram-derived
          Nutrition Facts label.
        </p>
      </header>

      <div className="mt-10 space-y-10 text-[15px] leading-[1.8] text-stone-700">
        <section className="pt-6 border-t border-stone-200">
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            01. Triple-Testing &amp; Dual Measurement Verification
          </h2>
          <p className="mt-3">
            Volume measuring cups vary wildly—one baker’s cup of scooped all-purpose flour can
            weigh 155 grams while a spooned-and-leveled cup weighs 125 grams. We develop every
            formula first in metric grams, then convert carefully to U.S. cups and verify that
            both measurements produce identical crumb, rise, and baking times.
          </p>
        </section>

        <section className="pt-6 border-t border-stone-200">
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            02. USDA FoodData Central &amp; FDA % Daily Values
          </h2>
          <p className="mt-3">
            Nutrition panels are calculated from exact metric ingredient weights cross-checked
            against USDA FoodData Central Foundation Foods and SR Legacy entries. For fried
            doughnuts, oil absorption is modeled using standard USDA yeast-raised frying
            retention factors (~8% of finished doughnut weight) rather than the full pot of
            frying oil.
          </p>
        </section>

        <section className="pt-6 border-t border-stone-200">
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            03. Informational Nutrition &amp; Allergen Notice
          </h2>
          <p className="mt-3">
            Bakery nutrition figures are published to help readers plan portions transparently
            and are not intended as medical advice. Because baking ingredients commonly include
            wheat gluten, dairy, and eggs, always inspect your own grocery packaging for
            allergen warnings and cross-contact notices.
          </p>
        </section>
      </div>
    </div>
  );
}

export function AboutPage({ onNavigate }: EditorialPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Recipes</span>
      </button>

      <header>
        <p className="text-xs text-stone-500">About Crumb &amp; Whisk · Editorial Standards</p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium tracking-tight text-stone-900">
          Classic Confectionery, Written for Real Home Kitchens
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-stone-600">
          Crumb &amp; Whisk was founded by pastry editors and home bakers who believe classic
          bakery staples—layer cakes, tall muffins, crisp waffles, glazed yeast doughnuts,
          flaky scones, and crackly brownies—should be approachable, reliable, and free of
          clutter.
        </p>
      </header>

      <div className="mt-10 space-y-10 text-[15px] leading-[1.8] text-stone-700">
        <section className="pt-6 border-t border-stone-200">
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            Everyday Supermarket Ingredients
          </h2>
          <p className="mt-3">
            You do not need specialty pastry supply stores to bake extraordinary confections.
            Our formulas are built around all-purpose flour, unsalted butter, eggs, milk,
            buttermilk, brown and white sugar, cocoa powder, and seasonal fruit available in
            any neighborhood supermarket.
          </p>
        </section>

        <section className="pt-6 border-t border-stone-200">
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            Visual Cues Over Guesswork
          </h2>
          <p className="mt-3">
            Every oven runs differently. That is why every step-by-step recipe on Crumb &amp;
            Whisk pairs exact timers with clear sensory cues—what the batter should feel like
            between your fingers, what color the edges turn, and how a toothpick or skewer
            should look when a cake or brownie is truly ready.
          </p>
        </section>

        <section className="pt-6 border-t border-stone-200">
          <h2 className="font-serif text-2xl font-medium text-stone-900">
            Editorial Independence &amp; Reader Support
          </h2>
          <p className="mt-3">
            Recipes are created and tested by Pastry Editor Hannah Mercer and Test Kitchen
            Baker Marcus Lin, with nutrition panels reviewed by Food Scientist Daniel Brooks.
            Crumb &amp; Whisk is supported by display advertising (including Google AdSense)
            so every recipe and baking guide remains completely free to home bakers.
          </p>
        </section>

        <div className="pt-6 border-t border-stone-200 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ view: 'baking-guide' })}
            className="px-4 py-2 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer"
          >
            Open Baker’s Weight &amp; Pantry Guide
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'contact' })}
            className="px-4 py-2 text-sm font-medium text-stone-800 border border-stone-300 hover:border-stone-500 rounded-md transition-colors cursor-pointer"
          >
            Contact the Test Bakery
          </button>
        </div>
      </div>
    </div>
  );
}

interface InquiryDoc {
  id: string;
  topic: string;
  message: string;
  status: string;
  createdAt: Timestamp | null;
}

export function LegalPage({
  page,
  onNavigate,
}: {
  page: 'privacy' | 'terms' | 'contact';
  onNavigate: (route: PageRoute) => void;
}) {
  const { user, isVerified, userProfile, openAuthModal } = useFirebase();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<(typeof BLUEPRINT_LIMITS.VALID_CONTACT_TOPICS)[number]>(
    'Baking Question or Recipe Help'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [pastInquiries, setPastInquiries] = useState<InquiryDoc[]>([]);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || userProfile?.displayName || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user, userProfile]);

  useEffect(() => {
    if (page !== 'contact' || !user || !isVerified) {
      setPastInquiries([]);
      return;
    }
    const path = 'contactInquiries';
    const q = query(collection(db, path), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: InquiryDoc[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            topic: String(data.topic ?? ''),
            message: String(data.message ?? ''),
            status: String(data.status ?? 'submitted'),
            createdAt: (data.createdAt as Timestamp) ?? null,
          });
        });
        list.sort((a, b) => {
          const aMs = a.createdAt ? a.createdAt.toMillis() : Date.now();
          const bMs = b.createdAt ? b.createdAt.toMillis() : Date.now();
          return bMs - aMs;
        });
        setPastInquiries(list);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Logged for diagnostics
        }
      }
    );
    return () => unsubscribe();
  }, [page, user, isVerified]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!user || !isVerified) {
      setSubmitError('Please sign in with a verified account to submit a message to the Test Bakery.');
      return;
    }

    const safeName = name.trim().slice(0, BLUEPRINT_LIMITS.CONTACT_NAME_MAX);
    const safeEmail = email.trim().slice(0, BLUEPRINT_LIMITS.CONTACT_EMAIL_MAX);
    const safeMessage = message.trim().slice(0, BLUEPRINT_LIMITS.CONTACT_MESSAGE_MAX);

    if (!safeName || safeEmail.length < 3) {
      setSubmitError('Please provide your name and email address.');
      return;
    }
    if (safeMessage.length < BLUEPRINT_LIMITS.CONTACT_MESSAGE_MIN) {
      setSubmitError(
        `Please enter at least ${BLUEPRINT_LIMITS.CONTACT_MESSAGE_MIN} characters in your message.`
      );
      return;
    }

    setSubmitting(true);
    const inquiryId = `inq_${user.uid.slice(0, 24)}_${Date.now()}`;
    const docPath = `contactInquiries/${inquiryId}`;

    try {
      await setDoc(doc(db, 'contactInquiries', inquiryId), {
        userId: user.uid,
        name: safeName,
        email: safeEmail,
        topic,
        message: safeMessage,
        status: 'submitted',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (error) {
      setSubmitError('Unable to send your message right now. Please try again.');
      try {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      } catch {
        // Logged
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Recipes</span>
      </button>

      {page === 'privacy' && (
        <div className="space-y-8 text-[15px] leading-[1.8] text-stone-700">
          <header>
            <p className="text-xs text-stone-500">Effective Date: November 1, 2026</p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-stone-900">
              Privacy Policy &amp; Advertising Disclosure
            </h1>
          </header>

          <section className="pt-6 border-t border-stone-200">
            <h2 className="font-serif text-xl font-medium text-stone-900">
              1. Information We Collect &amp; Optional Account Sync
            </h2>
            <p className="mt-2">
              Crumb &amp; Whisk does not require an account to browse recipes, convert cups to
              grams, or print baking cards. Guest bookmarks stay locally in your browser via{' '}
              <code>localStorage</code>. If you choose to sign in with Google via Firebase
              Authentication, we store your bookmarked recipes, private oven notes, and
              contact desk inquiries securely in Cloud Firestore under owner-only access rules.
              Public baker reviews display only your chosen display name—never your email
              address.
            </p>
          </section>

          <section className="pt-6 border-t border-stone-200">
            <h2 className="font-serif text-xl font-medium text-stone-900">
              2. Google AdSense &amp; Third-Party Cookies
            </h2>
            <p className="mt-2">
              To keep all baking recipes, step-by-step guides, and conversion charts free to
              read, Crumb &amp; Whisk participates in display advertising networks including
              Google AdSense. Third-party vendors, including Google, use cookies to serve ads
              based on a visitor’s prior visits to this website or other websites across the
              internet.
            </p>
            <p className="mt-3">
              Google’s use of advertising cookies enables it and its partners to serve
              relevant ads to visitors. You may opt out of personalized advertising at any
              time through Google’s Ads Settings or via your browser’s cookie management
              controls.
            </p>
          </section>

          <section className="pt-6 border-t border-stone-200">
            <h2 className="font-serif text-xl font-medium text-stone-900">
              3. Server Logs &amp; Your Privacy Rights
            </h2>
            <p className="mt-2">
              Standard web logs record aggregate, non-personal technical data such as browser
              type and page load performance. We never sell or broker reader contact details.
              Under applicable data protection laws (including GDPR and CCPA/CPRA), you may
              delete your own saved recipes or public reviews directly in the app, or request
              deletion of any correspondence sent through our contact form at any time.
            </p>
          </section>
        </div>
      )}

      {page === 'terms' && (
        <div className="space-y-8 text-[15px] leading-[1.8] text-stone-700">
          <header>
            <p className="text-xs text-stone-500">Effective Date: November 1, 2026</p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-stone-900">
              Terms of Use &amp; Allergen Disclaimer
            </h1>
          </header>

          <section className="pt-6 border-t border-stone-200">
            <h2 className="font-serif text-xl font-medium text-stone-900">
              1. Nutritional &amp; Allergen Disclaimer
            </h2>
            <p className="mt-2">
              All nutrition labels, calorie estimates, and dietary notes on Crumb &amp; Whisk
              are informational estimates based on standard USDA ingredient profiles and do
              not constitute medical or dietary advice. Confectionery recipes routinely
              contain wheat, eggs, milk, and tree-nut or soy cross-contact risks—always check
              ingredient labels on the products you purchase.
            </p>
          </section>

          <section className="pt-6 border-t border-stone-200">
            <h2 className="font-serif text-xl font-medium text-stone-900">
              2. Kitchen &amp; Hot-Oil Safety
            </h2>
            <p className="mt-2">
              Home bakers are responsible for safe oven operation, handling hot frying oil
              (for yeast doughnuts), verifying safe cooking of raw flour and eggs, and
              adjusting bake times for individual appliance variations.
            </p>
          </section>

          <section className="pt-6 border-t border-stone-200">
            <h2 className="font-serif text-xl font-medium text-stone-900">
              3. Personal Use &amp; Copyright
            </h2>
            <p className="mt-2">
              Readers are encouraged to print and save recipes for personal home baking and
              share direct links to Crumb &amp; Whisk. Republishing complete recipe text,
              tables, or photography commercially without written permission is prohibited.
            </p>
          </section>
        </div>
      )}

      {page === 'contact' && (
        <div>
          <header>
            <p className="text-xs text-stone-500">Test Bakery Desk · Reader Support</p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-stone-900">
              Contact Crumb &amp; Whisk
            </h1>
            <p className="mt-3 text-base leading-relaxed text-stone-600">
              Need help adapting a pan size, substituting buttermilk, or troubleshooting a
              bake? Send a message to our pastry editors.
            </p>
          </header>

          {!user ? (
            <div className="mt-8 p-6 border border-stone-200 bg-[#F7F5F2]">
              <h2 className="font-serif text-xl font-medium text-stone-900">
                Sign in to message the Test Bakery
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                To prevent spam and keep your inquiry private to your account, sign in or create
                an account with Google, Apple, or Email before sending a note.
              </p>
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="mt-4 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer min-h-11"
              >
                Sign In / Create Account
              </button>
            </div>
          ) : !isVerified ? (
            <div className="mt-8 p-6 border border-stone-200 bg-[#F7F5F2]">
              <h2 className="font-serif text-xl font-medium text-stone-900">
                Verify your email to send a message
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Please verify your email address (<strong>{user.email}</strong>) before submitting
                a note to our test bakery desk.
              </p>
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="mt-4 px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 rounded-md transition-colors cursor-pointer min-h-11"
              >
                Verify Email
              </button>
            </div>
          ) : submitted ? (
            <div className="mt-8 p-6 border border-stone-200 bg-[#F7F5F2]">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-rose-900 mt-0.5 shrink-0" />
                <div>
                  <h2 className="font-serif text-xl font-medium text-stone-900">
                    Message saved for the Test Bakery
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    Thank you, {name}. Your message regarding “{topic}” has been recorded
                    securely for our pastry team. We typically reply within two business days.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMessage('');
                      setSubmitted(false);
                    }}
                    className="mt-4 text-sm font-medium text-rose-900 underline underline-offset-4 cursor-pointer"
                  >
                    Send another note
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5 max-w-xl">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-stone-700 mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.CONTACT_NAME_MAX}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Samira Cole"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 focus:border-rose-900"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-stone-700 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={BLUEPRINT_LIMITS.CONTACT_EMAIL_MAX}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="samira@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 focus:border-rose-900"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-medium text-stone-700 mb-1.5"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) =>
                    setTopic(
                      e.target.value as (typeof BLUEPRINT_LIMITS.VALID_CONTACT_TOPICS)[number]
                    )
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 focus:border-rose-900"
                >
                  {BLUEPRINT_LIMITS.VALID_CONTACT_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-stone-700 mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={BLUEPRINT_LIMITS.CONTACT_MESSAGE_MAX}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us which bake you are making and how we can help..."
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 focus:border-rose-900"
                />
              </div>

              {submitError && (
                <p className="text-xs font-medium text-rose-900">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-11"
              >
                {submitting ? 'Sending...' : 'Send to Test Bakery'}
              </button>
            </form>
          )}

          {user && pastInquiries.length > 0 && (
            <section className="mt-12 pt-8 border-t border-stone-200 max-w-xl">
              <h2 className="font-serif text-xl font-medium text-stone-900">
                Your Recent Bakery Inquiries
              </h2>
              <ul className="mt-4 divide-y divide-stone-200">
                {pastInquiries.map((inq) => (
                  <li key={inq.id} className="py-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                      <span className="font-medium text-stone-800">{inq.topic}</span>
                      <span className="font-mono capitalize">{inq.status}</span>
                    </div>
                    <p className="mt-1 text-sm text-stone-600 line-clamp-2">{inq.message}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
