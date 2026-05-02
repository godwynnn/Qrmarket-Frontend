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

    try {
      const response = await fetch('http://localhost:8000/api/users/login/', {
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
    } catch (err) {
      setError('An error occurred connecting to the server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Login | BistroFresh</title>
      </Head>
      <div className="bg-surface-bright text-on-background min-h-screen flex overflow-hidden">
        {/* Left Side: QR Scan Hero Visual */}
        <section className="hidden lg:block relative w-1/2 h-full overflow-hidden">
          <div className="absolute inset-0 bg-primary/20 z-10 backdrop-overlay"></div>
          {/* Main Background - Using generated scan preview */}
          <img 
            alt="Smartphone scanning QR code" 
            className="absolute inset-0 w-full h-full object-cover grayscale-[20%] brightness-[0.85]" 
            src="/images/qr_scan.png"
          />
          
          {/* Scan Animation Overlay */}
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
            <div className="relative">
              <div className="w-[300px] h-[300px] border-2 border-white/30 rounded-[40px] flex items-center justify-center">
                 <div className="absolute inset-x-[-20px] top-1/2 h-[2px] bg-primary-container/60 shadow-[0_0_15px_#10B981] animate-scan-line"></div>
              </div>
            </div>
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
                <span className="text-white/60 font-medium text-[13px] uppercase tracking-wider">BistroFresh Technology</span>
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
              <span className="font-h3 text-[24px] text-on-surface tracking-tighter font-bold">BistroFresh</span>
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
