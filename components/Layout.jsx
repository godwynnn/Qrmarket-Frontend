import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './Sidebar';
import { Bell, Search, UserCircle, Menu, LogOut, User as UserIcon, ChevronDown } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { useRouter } from 'next/router';

export default function Layout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const dispatch = useDispatch();

  const router = useRouter();
  const { user, refreshToken } = useSelector((state) => state.auth);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      await fetch(`${API_URL}/api/users/logout/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken })
      });

    } catch (err) {
      console.error('Logout API failed:', err);
    } finally {
      dispatch(logout());
      router.push('/login');
    }
  };

  return (
    <div className="flex bg-[#f9f9ff] text-[#151c27] min-h-screen relative">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div className="flex-1 flex flex-col min-w-0">

        <header className="h-16 border-b border-[#e2e8f8] bg-white flex items-center justify-between px-4 md:px-8 sticky top-0 z-20 shrink-0">
          <div className="flex items-center">
            <button
              className="md:hidden mr-3 p-2 text-[#6c7a71] hover:text-[#10B981] transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:flex items-center text-[#6c7a71] bg-zinc-50 px-4 py-2 rounded-xl border border-zinc-100 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/5 transition-all">
              <Search size={18} className="mr-2 text-zinc-300" />
              <input type="text" placeholder="Search analytics..." className="bg-transparent border-none outline-none text-sm placeholder:text-[#99a69e] font-medium" />
            </div>
            {/* Show title for mobile */}
            <h1 className="md:hidden text-lg font-bold text-[#006c49]">QRMarket</h1>
          </div>
          <div className="flex items-center space-x-4 md:space-x-6 text-[#55615a]">
            <button className="relative p-2 text-zinc-400 hover:text-emerald-600 transition-colors bg-zinc-50 rounded-lg">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>

            {/* User Profile Dropdown */}
            <div
              className="relative"
              ref={userMenuRef}
            >
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-3 p-1.5 pr-3 hover:bg-zinc-50 rounded-2xl transition-all border border-transparent hover:border-zinc-100 group"
              >

                <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shadow-sm">
                  {user?.first_name?.[0] || <UserCircle size={24} />}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-[13px] font-black leading-none text-[#151c27]">{user?.first_name || 'Owner'}</p>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">Merchant</p>
                </div>
                <ChevronDown size={14} className={`text-zinc-300 transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180 text-emerald-600' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              <div className={`absolute right-0 mt-2 w-56 bg-white rounded-3xl border border-zinc-100 shadow-2xl overflow-hidden transition-all duration-300 origin-top-right z-50 ${isUserMenuOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'}`}>
                <div className="p-4 border-b border-zinc-50 bg-zinc-50/50">
                  <p className="text-xs font-black text-zinc-400 uppercase tracking-[0.2em] mb-1">Signed in as</p>
                  <p className="text-sm font-bold text-[#151c27] truncate">{user?.email || 'owner@Qr Market.com'}</p>
                </div>
                <div className="p-2">
                  <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-zinc-600 hover:bg-emerald-50 hover:text-emerald-700 rounded-2xl transition-all group/item">
                    <div className="p-2 bg-zinc-100 rounded-lg group-hover/item:bg-emerald-100 transition-colors">
                      <UserIcon size={16} />
                    </div>
                    Profile Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-2xl transition-all group/item"
                  >
                    <div className="p-2 bg-red-50 rounded-lg group-hover/item:bg-red-100 transition-colors">
                      <LogOut size={16} />
                    </div>
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>
        <main className="p-4 md:p-8 flex-1">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-[#151c27]/40 z-20 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
