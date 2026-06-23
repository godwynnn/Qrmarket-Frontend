import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import {
  Utensils,
  AtSign,
  Lock,
  Eye,
  ScanLine
} from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';



export default function Login() {
  const router = useRouter();
  const dispatch = useDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/users/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        dispatch(setCredentials({
          user: data.user,
          access: data.access,
          refresh: data.refresh
        }));
        router.push('/dashboard');
      } else {
        setError(data.error || 'Invalid Email or password');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      setIsLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/users/auth/social/google-oauth2/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_token: tokenResponse.access_token,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          dispatch(setCredentials({
            access: data.tokens.access_token,
            refresh: data.tokens.refresh_token,
            user: data.user
          }));
          router.push('/dashboard');
        } else {

          setError('Google login failed at backend. Please try again.');
        }
      } catch (err) {
        setError('Google login error. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => setError('Google Login Failed'),
  });


  return (
    <>
      <Head>
        <title>Login | Qr Market</title>
      </Head>
      <div className="bg-surface-bright text-on-background min-h-screen flex overflow-hidden">
        {/* Left Side: QR Scan Hero Visual */}
        <section className="hidden lg:block relative w-1/2 h-full overflow-hidden">
          <style dangerouslySetInnerHTML={{ __html: `
            @keyframes float-y-slow {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-20px) rotate(2deg); }
            }
            @keyframes float-y-medium {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-12px) rotate(-2deg); }
            }
            @keyframes pulse-ring {
              0% { transform: scale(0.95); opacity: 0.25; }
              50% { transform: scale(1.05); opacity: 0.45; }
              100% { transform: scale(0.95); opacity: 0.25; }
            }
            @keyframes dash {
              to {
                stroke-dashoffset: -40;
              }
            }
            .float-slow {
              transform-origin: center;
              animation: float-y-slow 6s ease-in-out infinite;
            }
            .float-medium {
              transform-origin: center;
              animation: float-y-medium 4.5s ease-in-out infinite;
            }
            .pulse-glow {
              transform-origin: center;
              animation: pulse-ring 4s ease-in-out infinite;
            }
            .dash-line {
              stroke-dasharray: 8, 4;
              animation: dash 5s linear infinite;
            }
          ` }} />
          
          <div className="absolute inset-0 bg-gradient-to-br from-[#0c1017] via-[#111721] to-[#151c27] z-0"></div>

          {/* Central Interactive SVG Canvas */}
          <div className="absolute inset-0 flex items-center justify-center z-10 p-12">
            <svg viewBox="0 0 800 800" className="w-full h-full max-h-[75vh] select-none pointer-events-none">
              <defs>
                <linearGradient id="storeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="cartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
                <linearGradient id="chartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
                <linearGradient id="qrGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#0891B2" />
                </linearGradient>
                <radialGradient id="bgGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Radial glow background */}
              <circle cx="400" cy="400" r="300" fill="url(#bgGlow)" className="pulse-glow" />

              {/* Cyber Grid Lines */}
              <g stroke="#ffffff" strokeOpacity="0.03" strokeWidth="1">
                <line x1="100" y1="400" x2="700" y2="400" />
                <line x1="400" y1="100" x2="400" y2="700" />
                <circle cx="400" cy="400" r="150" fill="none" />
                <circle cx="400" cy="400" r="250" fill="none" />
              </g>

              {/* Connective pulses */}
              <g stroke="#10B981" strokeOpacity="0.15" strokeWidth="2" fill="none">
                <path d="M 400,400 L 250,250" className="dash-line" />
                <path d="M 400,400 L 550,250" className="dash-line" />
                <path d="M 400,400 L 220,480" className="dash-line" />
                <path d="M 400,400 L 580,480" className="dash-line" />
              </g>

              {/* 1. Shop Front Canopy Hub */}
              <g transform="translate(340, 320)" className="float-medium">
                <rect x="10" y="90" width="100" height="40" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="2" />
                <rect x="25" y="30" width="10" height="60" fill="#475569" />
                <rect x="85" y="30" width="10" height="60" fill="#475569" />
                <path d="M 10,30 L 110,30 L 120,10 L 0,10 Z" fill="url(#storeGrad)" />
                <path d="M 20,30 L 30,30 L 25,10 L 15,10 Z" fill="#ffffff" fillOpacity="0.2" />
                <path d="M 50,30 L 60,30 L 55,10 L 45,10 Z" fill="#ffffff" fillOpacity="0.2" />
                <path d="M 80,30 L 90,30 L 85,10 L 75,10 Z" fill="#ffffff" fillOpacity="0.2" />
                <rect x="45" y="55" width="30" height="35" rx="4" fill="#0c1017" stroke="#10B981" strokeWidth="1" />
              </g>

              {/* 2. Floating Shopping Cart Node */}
              <g transform="translate(250, 250)" className="float-slow">
                <circle cx="0" cy="0" r="45" fill="#0c1017" stroke="#3b82f6" strokeWidth="2" />
                <path d="M -15,-10 H -5 L 0,10 H 15 L 20,-5 H 0" fill="none" stroke="url(#cartGrad)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="-2" cy="16" r="3" fill="#3b82f6" />
                <circle cx="12" cy="16" r="3" fill="#3b82f6" />
              </g>

              {/* 3. Floating Analytics Bar Chart Node */}
              <g transform="translate(550, 250)" className="float-medium">
                <circle cx="0" cy="0" r="45" fill="#0c1017" stroke="#f59e0b" strokeWidth="2" />
                <rect x="-18" y="-5" width="8" height="20" rx="2" fill="url(#chartGrad)" />
                <rect x="-5" y="-15" width="8" height="30" rx="2" fill="url(#chartGrad)" />
                <rect x="8" y="-22" width="8" height="37" rx="2" fill="url(#chartGrad)" />
              </g>

              {/* 4. Floating QR Code Scanner Node */}
              <g transform="translate(220, 480)" className="float-medium">
                <circle cx="0" cy="0" r="45" fill="#0c1017" stroke="#06b6d4" strokeWidth="2" />
                <rect x="-15" y="-15" width="30" height="30" rx="6" fill="none" stroke="url(#qrGrad)" strokeWidth="3" />
                <rect x="-10" y="-10" width="8" height="8" fill="#06b6d4" />
                <rect x="2" y="-10" width="8" height="8" fill="#06b6d4" />
                <rect x="-10" y="2" width="8" height="8" fill="#06b6d4" />
                <rect x="4" y="4" width="4" height="4" fill="#06b6d4" />
              </g>

              {/* 5. Floating Coin Transaction Node */}
              <g transform="translate(580, 480)" className="float-slow">
                <circle cx="0" cy="0" r="45" fill="#0c1017" stroke="#10b981" strokeWidth="2" />
                <circle cx="0" cy="0" r="22" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="2" />
                <text x="0" y="6" textAnchor="middle" fill="#10b981" fontSize="20" fontWeight="900">₦</text>
              </g>
            </svg>
          </div>

          {/* Ambient Brand Overlay */}
          <div className="absolute bottom-12 left-12 z-30 max-w-lg">
            <div className="bg-white/10 backdrop-blur-xl p-8 rounded-[32px] border border-white/20 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary-container rounded-lg">
                  <ScanLine className="text-white w-6 h-6" />
                </div>
                <span className="text-white font-bold tracking-widest text-[12px] uppercase opacity-80">Instant Access</span>
              </div>
              <p className="text-white font-h2 text-[32px] leading-[1.1] mb-6 tracking-tight">Precision scanning for the modern dining experience.</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-[1px] bg-white/40"></div>
                <span className="text-white/60 font-medium text-[13px] uppercase tracking-wider">Qr Market Technology</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Minimalist Login Form */}
        <main className="w-full lg:w-1/2 flex items-center justify-center lg:justify-start lg:pl-[10%] p-10 relative bg-surface-bright">
          <div className="w-full max-w-[400px]">
            {/* Branding */}
            <header className="mb-14 flex items-center gap-3">
              <div className="flex items-center justify-center w-11 h-11 bg-primary rounded-xl shadow-lg">
                <Utensils className="text-white w-6 h-6" />
              </div>
              <span className="font-h3 text-[24px] text-on-surface tracking-tighter font-bold">Qr Market</span>
            </header>

            {/* Title Section */}
            <div className="mb-10">
              <h1 className="font-h1 text-[40px] text-on-surface mb-2 tracking-tight leading-none">Welcome back</h1>
              <p className="font-body-md text-on-surface-variant/70 text-[16px]">Manage your restaurant environment</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-[14px] font-medium border border-red-100 italic">
                  {error}
                </div>
              )}
              {/* Email Field */}
              <div className="space-y-1.5">
                <label className="block text-[13px] text-on-surface-variant font-semibold ml-1" htmlFor="email">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <AtSign className="text-outline/50 group-focus-within:text-primary transition-colors w-5 h-5" />
                  </div>
                  <input
                    className="glass-input block w-full pl-11 pr-4 py-4 bg-white border border-outline-variant/30 rounded-2xl font-body-md text-[15px] focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all outline-none shadow-sm"
                    id="email"
                    name="email"
                    placeholder="name@restaurant.com"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label className="block text-[13px] text-on-surface-variant font-semibold" htmlFor="password">Password</label>
                  <a className="text-[13px] text-primary font-bold hover:underline transition-all" href="#">Recover</a>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="text-outline/50 group-focus-within:text-primary transition-colors w-5 h-5" />
                  </div>
                  <input
                    className="glass-input block w-full pl-11 pr-12 py-4 bg-white border border-outline-variant/30 rounded-2xl font-body-md text-[15px] focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all outline-none shadow-sm"
                    id="password"
                    name="password"
                    placeholder="••••••••"
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button className="absolute inset-y-0 right-0 pr-4 flex items-center text-outline/50 hover:text-on-surface transition-colors" type="button">
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                <button
                  className="w-full flex justify-center items-center py-4 px-6 rounded-2xl shadow-md font-bold text-[15px] text-white bg-primary hover:bg-[#005a3d] focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : 'Sign In'}
                </button>
              </div>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-outline-variant/20"></div>
                </div>
                <div className="relative flex justify-center text-[12px] uppercase tracking-widest font-bold">
                  <span className="bg-surface-bright px-4 text-outline/40">Or login with</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full bg-white border border-outline-variant/30 text-on-surface font-bold py-3.5 rounded-xl flex items-center justify-center gap-3 hover:bg-surface-variant/10 transition-all active:scale-[0.98] shadow-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M24 12.27c0-.85-.07-1.68-.21-2.48H12.27v4.69h6.58c-.28 1.53-1.14 2.82-2.44 3.7v3.07h3.95c2.31-2.13 3.64-5.26 3.64-8.98z" />
                  <path fill="#34A853" d="M12.27 24c3.24 0 5.96-1.07 7.95-2.91l-3.95-3.07c-1.1.74-2.5 1.18-4 1.18-3.08 0-5.69-2.08-6.62-4.87H1.62v3.13C3.65 21.43 7.71 24 12.27 24z" />
                  <path fill="#FBBC05" d="M5.65 14.33c-.24-.74-.38-1.53-.38-2.33s.14-1.59.38-2.33V6.54H1.62C.59 8.6 0 10.24 0 12s.59 3.4 1.62 5.46l4.03-3.13z" />
                  <path fill="#4285F4" d="M12.27 4.75c1.76 0 3.35.61 4.6 1.8l3.45-3.45C18.23 1.14 15.5 0 12.27 0 7.71 0 3.65 2.57 1.62 6.54l4.03 3.13c.93-2.79 3.54-4.92 6.62-4.92z" />
                </svg>
                Continue with Google
              </button>

            </form>


            <footer className="mt-12 text-center lg:text-left pt-8 border-t border-outline-variant/20">
              <p className="text-[15px] text-on-surface-variant/70">
                New here?{' '}
                <Link className="font-bold text-[#10B981] hover:underline transition-colors" href="/signup">
                  Create Account
                </Link>
              </p>
              <div className="mt-8 flex justify-center lg:justify-start items-center gap-6 text-[12px] font-bold text-outline/40 uppercase tracking-widest">
                <a className="hover:text-primary transition-colors" href="#">Legal</a>
                <a className="hover:text-primary transition-colors" href="#">Privacy</a>
                <a className="hover:text-primary transition-colors" href="#">Support</a>
              </div>
            </footer>
          </div>
        </main>
      </div>

      <style jsx>{`
        @keyframes scan {
          0%, 100% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; }
        }
        .animate-scan-line {
          animation: scan 3s ease-in-out infinite;
          position: absolute;
          width: 100%;
        }
      `}</style>
    </>
  );
}

Login.getLayout = function getLayout(page) {
  return page;
};
