import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Utensils,
  CheckCircle,
  User,
  Mail,
  Store,
  Lock,
  Eye,
  ArrowRight,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import { useGoogleLogin } from '@react-oauth/google';



export default function Signup() {
  const router = useRouter();
  const dispatch = useDispatch();


  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [restaurant, setRestaurant] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!terms) {
      setError('You must agree to the Terms and Conditions.');
      return;
    }

    setIsLoading(true);
    setError('');

    const nameParts = name.trim().split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/users/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          first_name: firstName,
          last_name: lastName
        })
      });


      const data = await response.json();

      if (response.ok) {
        router.push('/login');
      } else {
        const errorMsg = data.email
          ? `Email: ${data.email[0]}`
          : (data.password ? `Password: ${data.password[0]}` : 'Failed to register.');
        setError(errorMsg);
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
        <title>Join Qr Market - Restaurant Owner Signup</title>
      </Head>
      <div className="bg-[#f8fafc] text-on-background font-body-md antialiased min-h-screen flex items-center justify-center p-4">
        {/* Main Auth Container - Centered Card */}
        <main className="w-full max-w-[1100px] grid lg:grid-cols-2 bg-white rounded-[24px] overflow-hidden shadow-[0px_4px_30px_rgba(0,0,0,0.08)] border border-outline-variant/30">

          {/* Left Column: Visual Branding & Value Prop */}
          <section className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-primary">
            {/* Dotted Background Pattern */}
            <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-16">
                <Utensils className="text-white w-10 h-10" />
                <span className="text-[28px] font-h3 text-white tracking-tight">Qr Market</span>
              </div>

              <h1 className="text-[40px] leading-[1.1] font-h2 text-white mb-6  tracking-[-0.03em]">
                Elevate your restaurant's digital presence.
              </h1>

              <p className="text-[17px] font-body-md text-white/80 max-w-[340px] mb-10 leading-relaxed">
                Join thousands of restaurant owners managing menus, QR codes, and customer insights in one seamless platform.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-white/95">
                  <CheckCircle className="text-primary-fixed-dim w-5 h-5" />
                  <span className="text-[15px] font-medium font-label-sm">Dynamic Digital Menus</span>
                </div>
                <div className="flex items-center gap-3 text-white/95">
                  <CheckCircle className="text-primary-fixed-dim w-5 h-5" />
                  <span className="text-[15px] font-medium font-label-sm">Instant QR Code Generation</span>
                </div>
                <div className="flex items-center gap-3 text-white/95">
                  <CheckCircle className="text-primary-fixed-dim w-5 h-5" />
                  <span className="text-[15px] font-medium font-label-sm">Real-time Analytics Dashboard</span>
                </div>
              </div>
            </div>

            {/* Testimonial Card */}
            <div className="relative z-10 mt-12">
              <div className="rounded-2xl glass-effect p-6 border border-white/20 shadow-xl max-w-[400px]">
                <div className="flex items-center gap-4 mb-4">
                  <img
                    alt="Chef Julian Rossi"
                    className="w-14 h-14 rounded-full object-cover border-2 border-white/30"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAWQdNA_whUfBfpXYQBhfKW2Q8u5hn_wutchLrXpLnQnj2mHnB6jUebVt6G53vbJx7Yk1BzzX6GrYBzIiMAUPrNq83cGGz9q8Nyi8mnE9Nl_cyNlsYXO_l2P4S5eVE195wxaYqF4GYhnKVDEl9VyBCUuMqktZVMWoORQFXAE1XJz2YftzAmaX0Vr_Ckl00kfmy5e5At9uYHKjUDzLYgGdyv1OAukbv7k5l9KcCc4tBeQ56-FGbFjafEmsKJVOxn7GuoX7cjyFl5UDk"
                  />
                  <div>
                    <p className="text-on-surface font-bold text-[16px]">Chef Julian Rossi</p>
                    <p className="text-on-surface-variant text-[13px] opacity-75">L'Osteria Modern</p>
                  </div>
                </div>
                <p className="text-on-surface-variant text-[14px] leading-relaxed italic opacity-90">
                  "Qr Market transformed how we interact with diners. The setup was instant and our revenue grew by 15% in the first quarter."
                </p>
              </div>
            </div>

            {/* Visual Flare */}
            <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          </section>

          {/* Right Column: Signup Form */}
          <section className="p-8 lg:p-14 flex flex-col justify-center bg-[#fcfcfc]">
            <div className="max-w-[420px] mx-auto w-full">
              {/* Mobile Branding */}
              <div className="lg:hidden flex items-center gap-2 mb-8">
                <Utensils className="text-primary w-8 h-8" />
                <span className="text-[24px] font-h3 text-primary tracking-tight">Qr Market</span>
              </div>

              <div className="mb-10">
                <h2 className="text-[28px] font-h3 text-on-surface mb-1 font-bold tracking-tight">Create Account</h2>
                <p className="text-[15px] font-body-md text-on-surface-variant opacity-70">Start your 14-day free trial today.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-[18px]">
                {error && (
                  <div className="p-4 bg-red-50 text-red-600 rounded-xl text-[13px] font-medium border border-red-100 italic">
                    {error}
                  </div>
                )}

                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-on-surface-variant/80 ml-1" htmlFor="name">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline/60 group-focus-within:text-primary transition-colors w-5 h-5" />
                    <input
                      className="w-full pl-11 pr-4 py-3.5 bg-white border border-outline-variant/40 rounded-xl text-[15px] focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all outline-none placeholder:text-outline/40 shadow-sm"
                      id="name"
                      placeholder="John Doe"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-on-surface-variant/80 ml-1" htmlFor="email">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline/60 group-focus-within:text-primary transition-colors w-5 h-5" />
                    <input
                      className="w-full pl-11 pr-4 py-3.5 bg-white border border-outline-variant/40 rounded-xl text-[15px] focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all outline-none placeholder:text-outline/40 shadow-sm"
                      id="email"
                      placeholder="john@restaurant.com"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Restaurant Name */}


                {/* Password Field */}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-on-surface-variant/80 ml-1" htmlFor="password">Create Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline/60 group-focus-within:text-primary transition-colors w-5 h-5" />
                    <input
                      className="w-full pl-11 pr-12 py-3.5 bg-white border border-outline-variant/40 rounded-xl text-[15px] focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all outline-none placeholder:text-outline/40 shadow-sm"
                      id="password"
                      placeholder="••••••••"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline/60 hover:text-on-surface transition-colors" type="button">
                      <Eye className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Terms Agreement */}
                <div className="flex items-start gap-3 py-2 px-1">
                  <div className="flex items-center h-5 mt-0.5">
                    <input
                      className="w-[18px] h-[18px] text-primary border-outline-variant/60 rounded-[4px] focus:ring-primary/20 cursor-pointer transition-all"
                      id="terms"
                      type="checkbox"
                      checked={terms}
                      onChange={(e) => setTerms(e.target.checked)}
                    />
                  </div>
                  <label className="text-[13px] text-on-surface-variant/80 leading-snug cursor-pointer" htmlFor="terms">
                    I agree to the <a className="text-primary font-bold hover:underline" href="#">Terms and Conditions</a> and <a className="text-primary font-bold hover:underline" href="#">Privacy Policy</a>.
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  className="w-full py-4 px-6 bg-primary hover:bg-[#005a3d] text-white font-bold text-[15px] rounded-xl shadow-md transition-all transform active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                  <ArrowRight className="w-5 h-5" />
                </button>


                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-outline-variant/30"></div>
                  </div>
                  <div className="relative flex justify-center text-[12px] uppercase tracking-widest font-bold">
                    <span className="bg-[#fcfcfc] px-4 text-outline/40">Or continue with</span>
                  </div>
                </div>

                <div className="flex justify-center">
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

                </div>
              </form>


              {/* Footer */}
              <div className="mt-10 pt-8 border-t border-outline-variant/30 text-center">
                <p className="text-[15px] text-on-surface-variant/80">
                  Already have an account?
                  <Link className="text-[#10B981] font-bold hover:underline ml-1.5" href="/login">Sign in instead</Link>
                </p>
              </div>

              {/* Security Tags */}
              <div className="mt-12 flex justify-center gap-8 opacity-40 grayscale pointer-events-none">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-[10px] font-black tracking-widest uppercase">SSL SECURE</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  <span className="text-[10px] font-black tracking-widest uppercase">ENCRYPTED</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}

Signup.getLayout = function getLayout(page) {
  return page;
};
