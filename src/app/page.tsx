'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ShieldCheck, Key, Loader2, Mail, RefreshCw, Eye, EyeOff } from 'lucide-react';
import RalixLogo from '@/components/ui/logo';
import Cookies from 'js-cookie';

export default function LandingPage() {
  const router = useRouter();
  
  // State variables
  const [email, setEmail] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [showPricing, setShowPricing] = useState(false);
  const [needsKey, setNeedsKey] = useState(false); // Controls transition to key validation
  const [rememberMe, setRememberMe] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  
  // If already logged in, redirect directly to dashboard
  useEffect(() => {
    const checkActiveSession = async () => {
      const token = Cookies.get('ralix_session_token');
      if (!token) return;

      try {
        const res = await fetch('/api/session');
        if (res.ok) {
          const data = await res.json();
          if (data.authorized) {
            router.push('/dashboard');
          }
        }
      } catch (err) {
        console.error('Session check failed:', err);
      }
    };
    checkActiveSession();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    // Case 1: Email is verified, user is entering the License Key to activate
    if (needsKey) {
      if (!licenseKey || licenseKey.trim().length < 12) {
        setError('Please enter a valid license key.');
        return;
      }

      setLoading(true);
      setError('');

      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, licenseKey, rememberMe }),
        });

        const data = await res.json();

        if (res.ok && data.authorized) {
          setIsAuthorized(true);
          // Successful activation & login
          setTimeout(() => {
            router.push('/dashboard');
          }, 1200);
        } else {
          setError(data.error || 'Invalid license key.');
        }
      } catch {
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Case 1B: User has a password and is entering it to log in
    if (needsPassword) {
      if (!password || password.trim().length < 6) {
        setError('Please enter your password.');
        return;
      }

      setLoading(true);
      setError('');

      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, rememberMe }),
        });

        const data = await res.json();

        if (res.ok && data.authorized) {
          setIsAuthorized(true);
          // Successful login
          setTimeout(() => {
            router.push('/dashboard');
          }, 1200);
        } else {
          setError(data.error || 'Incorrect password.');
        }
      } catch {
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Case 2: User is checking their email access status
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, rememberMe }),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.authorized && data.status === 'active') {
          setIsAuthorized(true);
          // Successful login (already has active key & no password configured yet)
          setTimeout(() => {
            router.push('/dashboard');
          }, 1200);
        } else if (data.status === 'needs_password') {
          setNeedsPassword(true);
        } else {
          // Email exists but has expired key, or email has no key bound yet
          setNeedsKey(true);
          setError(data.error || 'License key required.');
        }
      } else {
        setError(data.error || 'Verification failed.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetForm = () => {
    setNeedsKey(false);
    setNeedsPassword(false);
    setLicenseKey('');
    setPassword('');
    setError('');
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-neutral-950 bg-cyber-grid text-white p-4">
      
      {/* Premium Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse-slow" />

      {/* Breathtaking Blurred-out Dashboard Preview in the Background */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-20 filter blur-[32px] pointer-events-none select-none scale-110">
        <div className="w-full max-w-5xl h-[500px] rounded-3xl border border-cyan-500/20 bg-neutral-900/60 p-8 flex gap-8">
          <div className="w-1/3 flex flex-col gap-4">
            <div className="h-10 bg-neutral-800/80 rounded-xl" />
            <div className="flex-1 bg-neutral-800/40 rounded-xl p-4 flex flex-col gap-3">
              <div className="h-6 bg-neutral-700/60 rounded" />
              <div className="h-6 bg-neutral-700/60 rounded" />
              <div className="h-6 bg-neutral-700/60 rounded w-2/3" />
            </div>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center relative border border-white/5 rounded-xl bg-neutral-950/40">
            <div className="w-48 h-48 rounded-full border-4 border-cyan-400/30 flex items-center justify-center">
              <div className="w-36 h-36 rounded-full border-2 border-dashed border-cyan-400/10" />
            </div>
            <div className="h-8 w-24 bg-neutral-800/80 rounded-lg mt-6" />
          </div>
        </div>
      </div>

      {/* Authentication Card Wrapper */}
      <div className="relative z-10 w-full max-w-md">
        
        {/* Subtle hover neon shadow wrapper */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="glass-panel rounded-2xl border border-white/10 p-8 shadow-glass md:p-10 relative overflow-hidden"
        >
          {/* Top colored aesthetic bar */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 shadow-[0_1px_10px_rgba(34,211,238,0.5)]" />
          
          <div className="flex flex-col items-center text-center">
            
            {/* Ralix Cybernetic Logo */}
            <RalixLogo size="lg" className="mb-6 animate-float" />
            
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">
              Lock in. <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Level up.</span>
            </h1>
            
            <p className="text-neutral-400 text-sm mb-8">
              The gamified tracker for premium code discipline.
            </p>

            <AnimatePresence mode="wait">
              {isAuthorized === true ? (
                /* Success animation state */
                <motion.div
                  key="success"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex flex-col items-center py-6 gap-3"
                >
                  <div className="w-14 h-14 bg-cyan-950 border border-cyan-500/30 rounded-full flex items-center justify-center shadow-glow-cyan animate-pulse">
                    <ShieldCheck className="w-7 h-7 text-cyan-400" />
                  </div>
                  <p className="text-cyan-400 font-medium tracking-wide">Access Granted. Locking in...</p>
                </motion.div>
              ) : showPricing ? (
                /* Pricing Tiers Selection */
                <motion.div
                  key="pricing"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="w-full flex flex-col items-center"
                >
                  <h2 className="text-lg font-black tracking-tight text-white mb-5">
                    Select Your Focus Sprint
                  </h2>
                  <div className="space-y-3 w-full">
                    {/* Weekly Pass */}
                    <div className="flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-neutral-900/40 hover:border-cyan-500/30 transition-all duration-300">
                      <div className="text-left">
                        <span className="text-sm font-bold text-neutral-200">Weekly Pass</span>
                        <p className="text-[10px] text-neutral-500">7 days of full core charge</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-mono font-bold text-cyan-400">$2.99</span>
                        <a 
                          href="https://ralix.mysellauth.com/product/ralix-weekly" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-black rounded-lg transition-all duration-300 shadow-glow-cyan hover:shadow-glow-cyan-lg"
                        >
                          Buy
                        </a>
                      </div>
                    </div>

                    {/* Monthly Sub */}
                    <div className="flex items-center justify-between p-3.5 rounded-xl border border-cyan-500/20 bg-neutral-900/60 hover:border-cyan-400/40 transition-all duration-300 relative overflow-hidden">
                      <div className="absolute top-0 right-0 bg-cyan-400 text-black text-[8px] font-black uppercase px-2 py-0.5 rounded-bl tracking-widest">
                        Popular
                      </div>
                      <div className="text-left">
                        <span className="text-sm font-bold text-white">Monthly Sub</span>
                        <p className="text-[10px] text-neutral-400">30 days of discipline</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-mono font-bold text-cyan-400">$7.99</span>
                        <a 
                          href="https://ralix.mysellauth.com/product/ralix-monthly" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-black rounded-lg transition-all duration-300 shadow-glow-cyan hover:shadow-glow-cyan-lg"
                        >
                          Buy
                        </a>
                      </div>
                    </div>

                    {/* Annual Pass */}
                    <div className="flex items-center justify-between p-3.5 rounded-xl border border-white/5 bg-neutral-900/40 hover:border-cyan-500/30 transition-all duration-300">
                      <div className="text-left">
                        <span className="text-sm font-bold text-neutral-200">Annual Pass</span>
                        <p className="text-[10px] text-neutral-500">365 days lock-in (48% off)</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-mono font-bold text-cyan-400">$49.99</span>
                        <a 
                          href="https://ralix.mysellauth.com/product/ralix-yearly" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-black rounded-lg transition-all duration-300 shadow-glow-cyan hover:shadow-glow-cyan-lg"
                        >
                          Buy
                        </a>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowPricing(false)} 
                    type="button"
                    className="mt-5 text-xs text-neutral-500 hover:text-white transition-colors underline"
                  >
                    Back to Verify
                  </button>
                </motion.div>
              ) : (
                /* Form validation state */
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full"
                >
                  <form onSubmit={handleLogin} className="space-y-4">
                    {/* Email Input */}
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 h-5 w-5 text-neutral-500" />
                      <input
                        id="email-input"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Enter your Email Address"
                        disabled={loading || needsKey}
                        className={`w-full glass-input rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none transition-opacity ${
                          needsKey ? 'opacity-50 select-none' : ''
                        }`}
                      />
                    </div>

                    {/* Remember Me Checkbox */}
                    {(!needsKey || needsPassword) && (
                      <div className="flex items-center gap-2.5 pl-1 select-none text-left">
                        <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-400 hover:text-neutral-200 transition-colors">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-4.5 h-4.5 rounded border-white/10 bg-neutral-900 text-cyan-500 focus:ring-cyan-500/20 focus:ring-offset-neutral-950 accent-cyan-400 cursor-pointer"
                          />
                          <span>Remember me (keeps me logged in for 1 week)</span>
                        </label>
                      </div>
                    )}

                    {/* Password Input (Renders when needsPassword is true) */}
                    {needsPassword && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative"
                      >
                        <Key className="absolute left-3.5 top-3.5 h-5 w-5 text-neutral-500" />
                        <input
                          id="password-input"
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="Enter your Password"
                          disabled={loading}
                          className="w-full glass-input rounded-xl py-3.5 pl-11 pr-12 text-sm focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-3.5 text-neutral-500 hover:text-cyan-400 transition-colors focus:outline-none"
                        >
                          {showPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </motion.div>
                    )}

                    {/* License Key Input (Renders when needsKey is true) */}
                    {needsKey && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative"
                      >
                        <Key className="absolute left-3.5 top-3.5 h-5 w-5 text-neutral-500" />
                        <input
                          id="license-input"
                          type="text"
                          required
                          value={licenseKey}
                          onChange={(e) => {
                            setLicenseKey(e.target.value);
                            if (error) setError('');
                          }}
                          placeholder="Enter your License Key"
                          disabled={loading}
                          className="w-full glass-input rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none tracking-widest font-mono text-center uppercase"
                        />
                      </motion.div>
                    )}

                    <button
                      id="login-submit-btn"
                      type="submit"
                      disabled={loading}
                      className="w-full group relative flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 py-3.5 text-sm font-semibold text-black shadow-glow-cyan hover:shadow-glow-cyan-lg"
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin text-black" />
                      ) : needsPassword ? (
                        <>
                          <ShieldCheck className="w-4 h-4 text-black" />
                          <span>Verify Password & Login</span>
                        </>
                      ) : needsKey ? (
                        <>
                          <ShieldCheck className="w-4 h-4 text-black" />
                          <span>Activate License Key</span>
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-4 h-4 text-black group-hover:translate-x-1 transition-transform duration-300" />
                          <span>Check Access</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Reset/Change Email toggle */}
                  {(needsKey || needsPassword) && (
                    <div className="mt-3 text-center">
                      <button
                        onClick={handleResetForm}
                        type="button"
                        className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors flex items-center justify-center gap-1 mx-auto"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Use a different email</span>
                      </button>
                    </div>
                  )}

                  <div className="mt-5 text-center">
                    <button 
                      onClick={() => setShowPricing(true)} 
                      type="button"
                      className="text-xs text-neutral-400 hover:text-cyan-400 transition-all duration-300"
                    >
                      Don&apos;t have a key? <span className="underline font-semibold text-cyan-400">Get one</span>
                    </button>
                  </div>

                  {/* Error State */}
                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mt-6 text-left"
                      >
                        <div className="bg-red-950/40 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-lg flex items-start gap-2.5">
                          <span className="mt-0.5 font-bold">!</span>
                          <span>{error}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
            
          </div>
        </motion.div>

        {/* Footer notes */}
        <div className="mt-6 text-center text-xs text-neutral-600 flex flex-col items-center gap-1.5">
          <div>
            © {new Date().getFullYear()} Ralix. Engineered for hyper-focus.
          </div>
          <div className="flex gap-4">
            <Link href="/terms" className="hover:text-neutral-400 transition-colors duration-300">Terms of Service</Link>
            <span className="text-neutral-850">|</span>
            <Link href="/privacy" className="hover:text-neutral-400 transition-colors duration-300">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
