import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { Package, BookOpen, BarChart3, Plus, Edit2, QrCode, Store, ChevronRight } from 'lucide-react';
import Link from 'next/link';


export default function Dashboard() {
  const router = useRouter();
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const [isMounted, setIsMounted] = useState(false);
  const [stores, setStores] = useState([]);
  const [stats, setStats] = useState({ total_products: 0, total_stores: 0, total_scans: 0 });
  const [isLoading, setIsLoading] = useState(true);


  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchStores();
      fetchStats();
    }

  }, [isAuthenticated, router]);

  const fetchStats = async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/stats/`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStores = async () => {

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStores(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted || !isAuthenticated) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Dashboard | QRMarket</title>
      </Head>
      <div className="space-y-10 animate-in fade-in duration-700">
        {/* Summary Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[24px] border border-zinc-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em]">Total Products</p>
              <h2 className="font-black text-4xl text-[#151c27] mt-1">{stats.total_products}</h2>
            </div>

            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
              <Package className="text-emerald-600" size={24} />
            </div>
          </div>
          <div className="bg-white p-6 rounded-[24px] border border-zinc-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em]">Active Stores</p>
              <h2 className="font-black text-4xl text-[#151c27] mt-1">{stores.length}</h2>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
              <Store className="text-blue-600" size={24} />
            </div>
          </div>
          <div className="bg-white p-6 rounded-[24px] border border-zinc-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em]">QR Scans</p>
              <h2 className="font-black text-4xl text-[#151c27] mt-1">1.2k</h2>
            </div>
            <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center">
              <BarChart3 className="text-purple-600" size={24} />
            </div>
          </div>
        </section>

        {/* Stores Section */}
        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600">Merchant outlets</span>
              </div>
              <h3 className="font-black text-2xl text-[#151c27] tracking-tight">Active Stores</h3>
            </div>
            <Link href="/dashboard/stores" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors group">
              View All Locations
              <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {isLoading ? (
              [1, 2, 3, 4].map(n => <div key={n} className="h-48 bg-zinc-100 rounded-3xl animate-pulse"></div>)
            ) : stores.length > 0 ? (
              stores.slice(0, 3).map((store) => (
                <div key={store.id} className="relative group cursor-pointer" onClick={() => router.push(`/dashboard/stores/${store.id}`)}>
                  <div className="bg-white p-1 rounded-[32px] border border-zinc-100 shadow-sm hover:shadow-xl transition-all duration-500 group overflow-hidden h-full">
                    <div className="relative h-40 rounded-[28px] overflow-hidden">
                      <img alt={store.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" src={store.cover_image || "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&w=800&q=80"} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      <div className="absolute bottom-4 left-4">
                        <h4 className="font-bold text-white text-lg">{store.name}</h4>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">{store.city_region || 'HQ'}</p>
                      </div>
                    </div>
                    <div className="p-5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-400">
                        <Package size={14} />
                        <span className="text-xs font-bold tracking-tighter italic">12 Items</span>
                      </div>
                      <div className="p-2 text-zinc-300 group-hover:text-emerald-600 transition-colors">
                        <ChevronRight size={18} />
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : null}

            {/* Add New Placeholder */}
            <Link href="/dashboard/stores/add" className="border-2 border-dashed border-zinc-200 rounded-[32px] flex flex-col items-center justify-center p-8 bg-zinc-50/50 hover:bg-emerald-50/30 hover:border-emerald-300 transition-all cursor-pointer group">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Plus className="text-emerald-600" size={28} />
              </div>
              <p className="font-black text-[11px] uppercase tracking-widest text-[#151c27]">Register Store</p>
              <p className="text-[10px] text-zinc-400 mt-2 font-medium">Add a new outlet</p>
            </Link>
          </div>
        </section>

        {/* Asymmetric Bento Section for Insights */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-[#151c27] rounded-[40px] p-10 text-white relative overflow-hidden group min-h-[300px] flex flex-col justify-center">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-emerald-500 text-[10px] font-black uppercase rounded-full tracking-widest">Live Performance</span>
              </div>
              <h3 className="text-3xl font-black leading-tight tracking-tighter">Your menu is being viewed by<br /><span className="text-emerald-400">12 users right now.</span></h3>
              <p className="text-zinc-400 text-sm font-medium mt-3  italic">Traffic has increased by 15% compared to yesterday. Consider promoting your seasonal specials.</p>
              <button className="mt-4 px-10 py-4 bg-white text-[#151c27] rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-zinc-100 transition-all active:scale-95 shadow-xl shadow-white/5">View Analytics</button>
            </div>
            {/* Decorative element */}
            <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] group-hover:bg-emerald-500/20 transition-all duration-700"></div>
          </div>

          <div className="bg-emerald-600 rounded-[40px] p-10 text-white flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden shadow-2xl shadow-emerald-500/20">
            <div className="p-6 bg-white/10 rounded-3xl backdrop-blur-xl border border-white/20 shadow-inner">
              <QrCode size={48} className="text-white" />
            </div>
            <div>
              <h4 className="font-black text-2xl uppercase tracking-tighter">Instant QR Print</h4>
              <p className="text-emerald-100/70 text-xs font-medium mt-1">Download and print menu codes</p>
            </div>
            <button className="w-full py-4 bg-white text-emerald-700 rounded-[20px] font-black uppercase tracking-widest text-[11px] shadow-2xl hover:shadow-white/20 transition-all active:scale-95">Generate PDF</button>
          </div>
        </section>
      </div>
    </>
  );
}
