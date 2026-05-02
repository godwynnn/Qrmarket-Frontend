import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import {
  Store,
  MapPin,
  Phone,
  Plus,
  ExternalLink,
  Settings,
  MoreVertical,
  QrCode,
  TrendingUp,
  Clock,
  AlertCircle,
  ChevronRight,
  Package
} from 'lucide-react';
import Layout from '../../../components/Layout';
import Link from 'next/link';

export default function StoresList() {
  const router = useRouter();
  const { accessToken } = useSelector((state) => state.auth);
  const [stores, setStores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setStores(data);
      }
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Store Locations | BistroFresh</title>
      </Head>

      <div className="space-y-10 animate-in fade-in duration-700">
        {/* Header Area */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-[#151c27] tracking-tight">Store Locations</h1>
            <p className="text-zinc-500 font-medium mt-1">Manage and monitor your restaurant outlets</p>
          </div>
          <Link
            href="/dashboard/stores/add"
            className="flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 active:scale-95 text-sm"
          >
            <Plus size={20} />
            Add New Store
          </Link>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Stores', value: stores.length, icon: Store, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Active Menus', value: stores.length, icon: Clock, color: 'bg-blue-50 text-blue-600' },
            { label: 'In Review', value: '0', icon: AlertCircle, color: 'bg-amber-50 text-amber-600' },
            { label: 'Total Scans', value: '1.2k', icon: TrendingUp, color: 'bg-purple-50 text-purple-600' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-zinc-100 shadow-sm flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{stat.label}</p>
                <p className="text-2xl font-black text-[#151c27]">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Store Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[400px] bg-zinc-100 animate-pulse rounded-[32px]"></div>
            ))}
          </div>
        ) : stores.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stores.map((store) => (
              <div key={store.id} className="group bg-white rounded-[32px] border border-zinc-100 shadow-sm hover:shadow-2xl hover:shadow-emerald-900/5 transition-all duration-500 overflow-hidden flex flex-col cursor-pointer" onClick={() => router.push(`/dashboard/stores/${store.id}`)}>
                {/* Store Image/Cover */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={store.cover_image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000'}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    alt={store.name}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  {/* Status Badge */}
                  <div className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                    {store.published ? 'Live' : 'Draft'}
                  </div>

                  {/* Logo Overlay */}
                  <div className="absolute -bottom-6 left-6 w-16 h-16 rounded-2xl bg-white p-1 shadow-2xl border border-zinc-50 z-10">
                    <div className="w-full h-full rounded-[14px] bg-zinc-50 overflow-hidden flex items-center justify-center">
                      {store.logo ? (
                        <img src={store.logo} className="w-full h-full object-cover" alt="Logo" />
                      ) : (
                        <Store size={24} className="text-zinc-300" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 pt-10 flex-grow space-y-4">
                  <div className="flex items-start justify-between">
                    <h3 className="text-xl font-bold text-[#151c27] group-hover:text-emerald-700 transition-colors">{store.name}</h3>
                    <button className="text-zinc-300 hover:text-zinc-600 transition-colors" onClick={(e) => { e.stopPropagation(); /* show menu */ }}>
                      <MoreVertical size={20} />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-zinc-500 text-sm font-medium">
                      <MapPin size={16} className="text-zinc-300" />
                      {store.city_region || 'Location not set'}
                    </div>
                  </div>

                  {/* Products Preview */}
                  <div className="pt-4 flex items-center gap-2">
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Package size={14} />
                      <span className="text-xs font-bold italic">12 Products</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-6 pt-0 flex gap-3">
                  <button onClick={(e) => { e.stopPropagation(); /* generate qr */ }} className="flex-1 py-3.5 border-2 border-emerald-600/10 text-emerald-600 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-50 transition-all flex items-center justify-center gap-2">
                    <QrCode size={16} />
                    QR Menu
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); router.push(`/dashboard/stores/${store.id}`); }} className="flex-1 py-3.5 bg-[#151c27] text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-black/10">
                    <Settings size={16} />
                    Manage
                  </button>
                </div>
              </div>
            ))}

            {/* Add New Card Entry */}
            <Link href="/dashboard/stores/add" className="group rounded-[32px] border-2 border-dashed border-zinc-200 hover:border-emerald-300 hover:bg-emerald-50/20 transition-all duration-500 flex flex-col items-center justify-center p-12 text-center h-[450px]">
              <div className="w-16 h-16 rounded-3xl bg-zinc-50 flex items-center justify-center text-zinc-300 group-hover:scale-110 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-all duration-500 mb-6">
                <Plus size={32} />
              </div>
              <h3 className="text-lg font-bold text-[#151c27]">Expanding to new location?</h3>
              <p className="text-zinc-400 text-sm font-medium mt-2 max-w-[200px]">Launch a new digital menu in minutes</p>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
            <div className="w-24 h-24 rounded-[32px] bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Store size={48} />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-[#151c27]">No stores registered yet</h3>
              <p className="text-zinc-500 max-w-sm mt-2">Get started by creating your first restaurant profile to generate QR menus.</p>
            </div>
            <Link
              href="/dashboard/stores/add"
              className="px-10 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-xl shadow-emerald-500/20 hover:bg-emerald-700 transition-all"
            >
              Register First Store
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
