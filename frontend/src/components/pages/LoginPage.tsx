import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LogOut, CheckCircle2, Mail } from 'lucide-react';
import { LEMON_LAVENDER_IMAGE } from '../../data/folkData';
import type { AuthMode, AuthUser } from '../../utils/authLogic';
import { deriveDisplayName, validateAuthForm } from '../../utils/authLogic';

interface LoginPageProps {
  user: AuthUser | null;
  onLoginSuccess: (user: AuthUser) => void;
  onLogout: () => void;
  onBackHome: () => void;
  onExploreFlavors: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({
  user,
  onLoginSuccess,
  onLogout,
  onBackHome,
  onExploreFlavors,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (forgotMode) {
      const check = validateAuthForm('login', {
        name: '',
        email,
        password: 'placeholder-password',
      });
      if (!check.valid) {
        setError(check.error ?? 'Please enter a valid email address.');
        return;
      }
      setResetSent(true);
      return;
    }

    const result = validateAuthForm(mode, { name, email, password });
    if (!result.valid) {
      setError(result.error ?? 'Please check your details.');
      return;
    }

    onLoginSuccess({
      id: `bloomonade_${Date.now()}`,
      name: deriveDisplayName(email, mode === 'signup' ? name : undefined),
      email: email.trim(),
    });
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setForgotMode(false);
    setResetSent(false);
    setError(null);
  };

  const handleLogoutClick = () => {
    setMode('login');
    setForgotMode(false);
    setResetSent(false);
    setPassword('');
    setError(null);
    onLogout();
  };

  return (
    <section
      aria-label="Bloomonade Account Login"
      className="w-full flex-1 min-h-[calc(100vh-76px)] bg-[#FAF5EC] flex items-center justify-center px-4 sm:px-8 py-10 sm:py-14"
    >
      <div className="w-full max-w-[980px] bg-white text-[#111111] grid grid-cols-1 md:grid-cols-2 border border-[#111111]/10 shadow-[0_20px_50px_rgba(17,17,17,0.08)] overflow-hidden">
        {/* Left Botanical Brand Column */}
        <div className="hidden md:flex bg-[#F5D8BC] text-[#111111] p-7 sm:p-10 flex-col justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#111111]/70">
              BLOOMONADE™ · INDIA
            </p>
            <h1 className="mt-2 font-extrabold text-[30px] sm:text-[36px] leading-[1.1] tracking-[-0.02em]">
              Pause. Pour. Peace.
            </h1>
            <p className="mt-3 text-[13px] sm:text-[14px] leading-[1.6] text-[#111111]/80 max-w-[360px]">
              Sign in to manage your flower-crafted lemonade boxes, save seasonal pours, and track free delivery across India over ₹999.
            </p>
          </div>

          <div className="bg-[#E7F6F8] p-4 sm:p-5">
            <img
              src={LEMON_LAVENDER_IMAGE}
              alt="Chilled Bloomonade Blue Pea & Lavender and Chamomile Lemon bottles"
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover block"
            />
            <div className="mt-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] text-[#111111]/75">
              <span>No Carbonated</span>
              <span>Zero Caffeine</span>
              <span>Flower Crafted</span>
            </div>
          </div>
        </div>

        {/* Right Login / Account Form Column */}
        <div className="p-7 sm:p-10 md:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2E8E99] hover:text-[#111111] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Bloomonade</span>
            </button>
          </div>

          {user ? (
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-[#3B8D67] text-[12px] font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Signed In</span>
                </div>
                <h2 className="mt-2 font-bold text-[26px] leading-tight">
                  Welcome, {user.name}
                </h2>
                <p className="mt-1 text-[13px] text-[#111111]/65">{user.email}</p>
              </div>

              <div className="bg-[#E7F6F8] p-4 space-y-2 text-[13px]">
                <div className="flex justify-between gap-2">
                  <span className="text-[#111111]/65">Membership</span>
                  <span className="font-semibold">Bloomonade™ India</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#111111]/65">Delivery Perk</span>
                  <span className="font-semibold">Free over ₹999</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={onExploreFlavors}
                  className="flex-1 py-3 px-5 rounded-full bg-[#39A1AC] text-white text-[13px] font-semibold hover:bg-[#2E8E99] transition-colors cursor-pointer"
                >
                  Explore Flavors
                </button>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="py-3 px-5 rounded-full border border-[#111111]/25 text-[#111111] text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Mode Switch Tabs */}
              <div
                className="flex items-center gap-2 p-1 bg-[#F3F1EF] rounded-full mb-6"
                role="tablist"
                aria-label="Account access mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login' && !forgotMode}
                  onClick={() => switchMode('login')}
                  className={`flex-1 py-2 px-4 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                    mode === 'login' && !forgotMode
                      ? 'bg-[#39A1AC] text-white'
                      : 'text-[#111111]/70 hover:text-[#111111]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup' && !forgotMode}
                  onClick={() => switchMode('signup')}
                  className={`flex-1 py-2 px-4 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                    mode === 'signup' && !forgotMode
                      ? 'bg-[#39A1AC] text-white'
                      : 'text-[#111111]/70 hover:text-[#111111]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {forgotMode ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <h2 className="font-bold text-[24px] leading-tight">
                      Reset your password
                    </h2>
                    <p className="mt-1 text-[13px] text-[#111111]/65">
                      Enter the email linked to your Bloomonade™ account.
                    </p>
                  </div>

                  {resetSent ? (
                    <div className="p-4 bg-[#F5D8BC]/60 text-[13px] text-[#111111] space-y-2">
                      <div className="flex items-center gap-2 font-semibold">
                        <Mail className="w-4 h-4 text-[#2E8E99]" />
                        <span>Reset link sent</span>
                      </div>
                      <p className="text-[#111111]/80">
                        Check <strong>{email.trim()}</strong> for instructions to reset your password.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="reset-email"
                        className="block text-[12px] font-semibold text-[#111111]/80 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 border border-[#111111]/20 text-[14px] focus:outline-none focus:border-[#39A1AC]"
                      />
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="text-[12px] font-medium text-[#B91C1C]">
                      {error}
                    </p>
                  )}

                  <div className="pt-1 flex flex-col gap-2.5">
                    {!resetSent && (
                      <button
                        type="submit"
                        className="w-full py-3 rounded-full bg-[#39A1AC] text-white text-[14px] font-semibold hover:bg-[#2E8E99] transition-colors cursor-pointer"
                      >
                        Send Reset Link
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(false);
                        setResetSent(false);
                        setError(null);
                      }}
                      className="w-full py-2.5 text-[13px] font-semibold text-[#111111]/70 hover:text-[#111111] cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <h2 className="font-bold text-[24px] leading-tight">
                      {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
                    </h2>
                    <p className="mt-1 text-[13px] text-[#111111]/65">
                      {mode === 'login'
                        ? 'Welcome back. Enjoy still, floral refreshment.'
                        : 'Join Bloomonade™ India for effortless floral pours.'}
                    </p>
                  </div>

                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-[12px] font-semibold text-[#111111]/80 mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ananya Rao"
                        className="w-full px-4 py-3 border border-[#111111]/20 text-[14px] focus:outline-none focus:border-[#39A1AC]"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-[12px] font-semibold text-[#111111]/80 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 border border-[#111111]/20 text-[14px] focus:outline-none focus:border-[#39A1AC]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-[12px] font-semibold text-[#111111]/80 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full px-4 py-3 pr-11 border border-[#111111]/20 text-[14px] focus:outline-none focus:border-[#39A1AC]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#111111]/60 hover:text-[#111111] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[12px]">
                    <label className="inline-flex items-center gap-2 text-[#111111]/75 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="accent-[#39A1AC] w-3.5 h-3.5"
                      />
                      <span>Keep me signed in</span>
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(true);
                          setError(null);
                        }}
                        className="font-semibold text-[#2E8E99] hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  {error && (
                    <p role="alert" className="text-[12px] font-medium text-[#B91C1C]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#39A1AC] text-white text-[14px] font-semibold hover:bg-[#2E8E99] transition-colors cursor-pointer"
                  >
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
