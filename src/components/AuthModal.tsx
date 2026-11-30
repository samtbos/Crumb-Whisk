import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Mail, RefreshCw, X } from 'lucide-react';
import { BLUEPRINT_LIMITS } from '../firebase';
import { useFirebase } from '../context/FirebaseContext';

function GoogleMark() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

export function AuthModal() {
  const {
    user,
    isVerified,
    authLoading,
    authError,
    clearAuthError,
    authModalOpen,
    authModalMode,
    closeAuthModal,
    signInWithGoogle,
    signInWithApple,
    signUpWithEmail,
    signInWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshEmailVerification,
    signOutUser,
  } = useFirebase();

  const [tab, setTab] = useState<'signup' | 'signin' | 'reset'>(authModalMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [verificationResent, setVerificationResent] = useState(false);

  useEffect(() => {
    if (authModalOpen) {
      setTab(authModalMode);
      setResetSent(false);
      setVerificationResent(false);
      setPassword('');
    }
  }, [authModalOpen, authModalMode]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const needsVerification = Boolean(user && !isVerified);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'signup') {
      await signUpWithEmail({ displayName, email, password });
    } else if (tab === 'signin') {
      await signInWithEmail({ email, password });
    } else {
      const ok = await sendPasswordReset(email);
      if (ok) setResetSent(true);
    }
  };

  const handleResend = async () => {
    setVerificationResent(false);
    const ok = await resendVerificationEmail();
    if (ok) setVerificationResent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-heading"
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-md bg-white border border-stone-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-stone-200 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-rose-900">Crumb &amp; Whisk Baker Account</p>
            <h2
              id="auth-modal-heading"
              className="mt-1 font-serif text-2xl font-medium text-stone-900"
            >
              {needsVerification
                ? 'Verify your email address'
                : tab === 'signup'
                ? 'Create your baking journal'
                : tab === 'signin'
                ? 'Welcome back to the oven'
                : 'Reset your password'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close account modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-6 max-h-[80vh] overflow-y-auto">
          {needsVerification ? (
            <div className="space-y-4">
              <div className="bg-[#F7F5F2] border border-stone-200 p-4 flex items-start gap-3">
                <Mail className="w-5 h-5 text-rose-900 shrink-0 mt-0.5" />
                <div className="text-sm leading-relaxed text-stone-700">
                  <p className="font-medium text-stone-900">Check your inbox</p>
                  <p className="mt-1 text-xs text-stone-600">
                    We sent a verification link to{' '}
                    <strong className="text-stone-900">{user?.email}</strong>. Click the link
                    to activate your account and sync your baking history across devices.
                  </p>
                </div>
              </div>

              {verificationResent && (
                <p className="text-xs text-stone-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-rose-900 shrink-0" />
                  <span>Verification email sent again. Check your inbox or spam folder.</span>
                </p>
              )}

              {authError && <p className="text-xs text-rose-900 font-medium">{authError}</p>}

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void refreshEmailVerification()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-11"
                >
                  <RefreshCw className={`w-4 h-4 ${authLoading ? 'animate-spin' : ''}`} />
                  <span>I’ve Verified — Continue</span>
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleResend}
                  className="w-full px-4 py-2 text-xs font-medium text-stone-700 border border-stone-300 bg-white hover:border-stone-500 rounded-md transition-colors cursor-pointer min-h-10"
                >
                  Resend Verification Email
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await signOutUser();
                    setTab('signin');
                  }}
                  className="w-full py-1.5 text-xs text-stone-500 hover:text-stone-900 underline underline-offset-4 cursor-pointer"
                >
                  Use a different email or sign-in provider
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Create Account / Sign In Switcher */}
              {tab !== 'reset' && (
                <div
                  role="tablist"
                  aria-label="Account mode"
                  className="grid grid-cols-2 bg-stone-100 p-1 rounded-md mb-5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'signup'}
                    onClick={() => {
                      clearAuthError();
                      setTab('signup');
                    }}
                    className={`py-2 text-xs sm:text-sm font-medium rounded transition-colors cursor-pointer ${
                      tab === 'signup'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Create Account
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'signin'}
                    onClick={() => {
                      clearAuthError();
                      setTab('signin');
                    }}
                    className={`py-2 text-xs sm:text-sm font-medium rounded transition-colors cursor-pointer ${
                      tab === 'signin'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Sign In
                  </button>
                </div>
              )}

              {/* Social Sign-Up / Sign-In Buttons (Google + Apple) */}
              {tab !== 'reset' && (
                <>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void signInWithGoogle()}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-medium text-stone-800 bg-white border border-stone-300 hover:border-stone-500 hover:bg-stone-50 disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-11"
                    >
                      <GoogleMark />
                      <span>
                        {tab === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void signInWithApple()}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-medium text-white bg-stone-900 hover:bg-stone-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-11"
                    >
                      <AppleMark />
                      <span>
                        {tab === 'signup' ? 'Sign up with Apple' : 'Continue with Apple'}
                      </span>
                    </button>
                  </div>

                  {/* Editorial Hairline Divider */}
                  <div className="relative my-5 flex items-center">
                    <div className="flex-1 border-t border-stone-200" />
                    <span className="px-3 text-xs text-stone-500 bg-white">
                      or continue with email
                    </span>
                    <div className="flex-1 border-t border-stone-200" />
                  </div>
                </>
              )}

              {/* Email & Password Form */}
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                {tab === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-display-name"
                      className="block text-xs font-medium text-stone-700 mb-1.5"
                    >
                      Baker Name
                    </label>
                    <input
                      id="auth-display-name"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Clara Bennett"
                      className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 placeholder:text-stone-400 focus:border-rose-900"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-stone-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 placeholder:text-stone-400 focus:border-rose-900"
                  />
                </div>

                {tab !== 'reset' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-medium text-stone-700"
                      >
                        Password
                      </label>
                      {tab === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            clearAuthError();
                            setResetSent(false);
                            setTab('reset');
                          }}
                          className="text-xs text-rose-900 hover:underline underline-offset-4 cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          tab === 'signup' ? 'At least 6 characters' : 'Enter your password'
                        }
                        className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-stone-300 rounded-md bg-white text-stone-900 placeholder:text-stone-400 focus:border-rose-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {resetSent && tab === 'reset' && (
                  <p className="text-xs text-stone-700 bg-[#F7F5F2] border border-stone-200 p-3 leading-relaxed">
                    Password reset link sent to <strong>{email}</strong>. Check your inbox to
                    choose a new password.
                  </p>
                )}

                {authError && (
                  <p className="text-xs text-rose-900 font-medium leading-relaxed">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full px-4 py-2.5 text-sm font-medium text-white bg-rose-900 hover:bg-rose-950 disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-11"
                >
                  {authLoading
                    ? 'Please wait...'
                    : tab === 'signup'
                    ? 'Create Account with Email'
                    : tab === 'signin'
                    ? 'Sign In with Email'
                    : 'Send Reset Link'}
                </button>

                {tab === 'reset' && (
                  <button
                    type="button"
                    onClick={() => {
                      clearAuthError();
                      setTab('signin');
                    }}
                    className="w-full py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                )}
              </form>

              <p className="mt-5 text-[11px] leading-relaxed text-stone-500">
                Your baking history, saved recipes, and oven notes are stored privately under your
                account and never shared publicly.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
