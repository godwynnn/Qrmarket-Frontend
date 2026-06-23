import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './Sidebar';
import { Bell, Search, UserCircle, Menu, LogOut, User as UserIcon, ChevronDown, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { useRouter } from 'next/router';

const DUMMY_NOTIFICATION_AUDIO = "/assets/beep.mp3";

export default function Layout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const dispatch = useDispatch();

  const router = useRouter();
  const { user, refreshToken, accessToken } = useSelector((state) => state.auth);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notificationsRef = useRef(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    if (!accessToken) return;
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/orders/notifications/`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/orders/notifications/${notificationId}/read/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
        );
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!accessToken) return;
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/orders/notifications/read-all/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => ({ ...n, is_read: true }))
        );
      }
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchNotifications();
    }
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) return;

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const source = new EventSource(`${API_URL}/api/orders/notifications/stream/?token=${accessToken}`);

    source.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'new_order') {
          // Play sound
          const audio = new Audio(DUMMY_NOTIFICATION_AUDIO);
          audio.play().catch(err => console.error("Audio playback failed:", err));

          // Fetch fresh notifications
          fetchNotifications();

          // Set global toast
          setToast({
            title: data.title || "New Order Received!",
            message: data.message || "A customer has placed a new order.",
            store: data.store || null,
            order_group_id: data.order_group_id || null
          });

          // Auto-hide toast after 6 seconds
          setTimeout(() => {
            setToast(prev => (prev && prev.message === data.message ? null : prev));
          }, 6000);

          // Dispatch custom event to notify current page if it is listening
          window.dispatchEvent(new CustomEvent('new-order-received', { detail: data }));
        }
      } catch (err) {
        console.error("Failed to parse SSE data in Layout:", err);
      }
    };

    source.onerror = (err) => {
      console.error("SSE stream error in Layout:", err);
    };

    return () => {
      source.close();
    };
  }, [accessToken]);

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

  const unreadCount = notifications.filter(n => !n.is_read).length;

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
            {/* Notifications Dropdown Container */}
            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative p-2 text-zinc-400 hover:text-emerald-600 transition-colors bg-zinc-50 rounded-lg active:scale-95"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white px-1">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown Panel */}
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl border border-zinc-100 shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="p-5 border-b border-zinc-50 bg-zinc-50/50 flex items-center justify-between">
                    <h4 className="text-sm font-black text-[#151c27]">Notifications</h4>
                    {unreadCount > 0 && (
                      <span className="text-[9px] font-black bg-emerald-50 border border-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <div className="divide-y divide-zinc-50 max-h-[300px] overflow-y-auto custom-scrollbar">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            if (!notif.is_read) {
                              handleMarkAsRead(notif.id);
                            }
                            setIsNotificationsOpen(false);
                            if (notif.order_group_id) {
                              router.push(`/dashboard/orders/${notif.order_group_id}`);
                            } else if (notif.store) {
                              router.push(`/dashboard/stores/${notif.store}?tab=orders`);
                            }
                          }}
                          className={`p-4 hover:bg-zinc-50/50 transition-colors cursor-pointer flex items-start gap-3 ${!notif.is_read ? 'bg-emerald-50/5' : ''}`}
                        >
                          <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${!notif.is_read ? 'bg-emerald-500' : 'bg-transparent'}`} />
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <p className="text-xs font-black text-[#151c27] truncate">{notif.title}</p>
                            <p className="text-[11px] text-zinc-500 font-semibold leading-relaxed line-clamp-2">{notif.message}</p>
                            <p className="text-[9px] text-zinc-400 font-bold mt-1">
                              {new Date(notif.created_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-zinc-400 space-y-2">
                        <Bell size={24} className="mx-auto opacity-35" />
                        <p className="text-xs font-bold">No notifications yet</p>
                      </div>
                    )}
                  </div>
                  {notifications.length > 0 && unreadCount > 0 && (
                    <div className="p-3 border-t border-zinc-50 bg-[#fbfbfe] text-center shrink-0">
                      <button
                        onClick={handleMarkAllAsRead}
                        className="text-xs font-black text-emerald-600 hover:text-emerald-700 transition-colors py-1.5 px-4 hover:bg-emerald-50 rounded-xl"
                      >
                        Mark all as read
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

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

      {/* Global Real-time Order Toast Alert */}
      {toast && (
        <div
          onClick={() => {
            setToast(null);
            if (toast.order_group_id) {
              router.push(`/dashboard/orders/${toast.order_group_id}`);
            } else if (toast.store) {
              router.push(`/dashboard/stores/${toast.store}?tab=orders`);
            }
          }}
          className="fixed bottom-6 right-6 z-[110] max-w-2xl w-full bg-[#151c27] text-white p-5 rounded-[24px] border border-emerald-500/30 shadow-2xl backdrop-blur-md cursor-pointer hover:scale-[1.02] active:scale-95 transition-all duration-300 flex items-start gap-4 animate-in slide-in-from-bottom-5 fade-in"
        >
          <div className="p-3 bg-emerald-500 rounded-2xl text-white">
            <Bell size={20} className="animate-bounce" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-white">{toast.title}</h4>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setToast(null);
                }}
                className="text-zinc-400 hover:text-white transition-colors p-0.5"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-zinc-300 text-xs font-semibold leading-relaxed">{toast.message}</p>
            <p className="text-[10px] text-emerald-400 font-black uppercase tracking-wider pt-1">Click to view orders</p>
          </div>
        </div>
      )}
    </div>
  );
}
