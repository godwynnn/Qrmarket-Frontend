import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
  MapPin,
  Phone,
  Star,
  ShoppingBag,
  Search,
  Bell,
  User as UserIcon
} from 'lucide-react';

const PublicStoreMenu = () => {
  const router = useRouter();
  const { id } = router.query;
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    if (id) {
      fetchStore();
    }
  }, [id]);

  const fetchStore = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/stores/public/${id}/`);
      if (!response.ok) throw new Error('Store not found');
      const data = await response.json();
      setStore(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#f1f3f4] flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-[#006747] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (error || !store) return (
    <div className="min-h-screen bg-[#f1f3f4] flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-xl font-bold text-[#151c27]">Store Not Found</h1>
      <p className="text-zinc-500 mt-2">The requested menu is currently unavailable.</p>
    </div>
  );

  const categories = ['Starters', 'Mains', 'Beverages', 'Desserts'];
  const displayCategories = store.products?.length > 0
    ? [...new Set(store.products.map(p => p.category).filter(Boolean))]
    : categories;

  return (
    <div className="min-h-screen bg-[#f1f3f4] font-sans text-[#151c27]">
      <Head>
        <title>{store.name} Menu</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {/* Top Bar - Exact Match */}
      <nav className="bg-white px-6 py-4 border-b border-zinc-200 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="text-[#006747] font-black tracking-tight text-lg">Qr Market</span>
        </div>
        <div className="flex items-center gap-4 text-zinc-400">
          <Bell size={20} />
          <UserIcon size={20} />
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto px-6 py-10 space-y-12 pb-32">
        {/* Header Caption Section - Exact Match (Left Aligned) */}
        <section className="space-y-4">
          <h1 className="text-2xl font-bold">{store.name}</h1>

          <div className="space-y-1.5 text-zinc-500 text-[13px] font-medium leading-relaxed">
            <div className="flex items-center gap-1.5">
              <MapPin size={13} />
              <span>{store.address || '123 Culinary Way, Gastronomy District'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Phone size={13} />
              <span>{store.phone || '+1 (555) 012-3456'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1 transition-all">
            <div className="px-3 py-1 bg-[#e6f4ea] text-[#1e8e3e] rounded-full text-[10px] font-black uppercase tracking-wide">
              Open until 10:00 PM
            </div>
            <div className="px-3 py-1 bg-zinc-100 text-zinc-600 rounded-full text-[10px] font-black uppercase tracking-wide flex items-center gap-1">
              <span>4.8</span>
              <Star size={10} fill="currentColor" className="text-zinc-600" />
              <span className="opacity-60">(200+)</span>
            </div>
          </div>

          {/* Category Pills - Exact Match */}
          <div className="flex items-center gap-2 pt-6 overflow-x-auto no-scrollbar">
            {displayCategories.map((cat, idx) => (
              <button
                key={cat}
                className={`px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${idx === 0
                  ? 'bg-[#006747] text-white border-[#006747]'
                  : 'bg-white text-zinc-400 border-zinc-200'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Product Sections - Column Pattern */}
        {displayCategories.map(category => {
          const products = store.products.filter(p => p.category === category || (!p.category && category === displayCategories[0]));
          if (products.length === 0) return null;

          return (
            <div key={category} className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-6 w-1 bg-[#006747] rounded-full"></div>
                <h2 className="text-xl font-bold italic text-[#006747]">Signature {category}</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map(product => (
                  <div key={product.id} className="bg-white rounded-2xl overflow-hidden border border-zinc-200 flex flex-col group">
                    {/* Full Top Image */}
                    <div className="h-64 sm:h-72 overflow-hidden bg-zinc-50 relative">
                      {product.image ? (
                        <img src={product.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={product.name} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-100 bg-zinc-50">
                          <ShoppingBag size={80} />
                        </div>
                      )}
                    </div>

                    {/* Content Section - Title & Price Row */}
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-2">
                          <h3 className="text-lg font-black">{product.name}</h3>
                          <span className="inline-block px-2 py-0.5 bg-[#e6f4ea] text-[#1e8e3e] rounded text-[9px] font-bold uppercase tracking-wider">Vegetarian</span>
                        </div>
                        <span className="text-lg font-black text-[#1e8e3e]">
                          {store.currency === 'NGN' ? '₦' : store.currency}{Number(product.price).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-zinc-500 text-xs leading-relaxed font-medium">
                        {product.description || 'Deliciously prepared with our secret blend of premium ingredients and fresh sourced produce.'}
                      </p>

                      <button className="w-full flex items-center justify-center gap-2.5 py-4 bg-[#006747] text-white rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-[#005a3e] active:scale-[0.98] transition-all">
                        <ShoppingBag size={14} /> Add to Order
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </main>

      {/* Floating View Cart - Exact Match */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[calc(100%-48px)]  z-50">
        <button className="w-full bg-[#006747] text-white p-5 rounded-2xl shadow-2xl flex items-center justify-between font-black text-[11px] uppercase tracking-widest">
          <div className="flex items-center gap-3">
            <ShoppingBag size={18} />
            <span>View Cart</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="opacity-80">3 items</span>
            <div className="w-1 h-1 bg-white/40 rounded-full"></div>
            <span>₦56.50</span>
          </div>
        </button>
      </div>
    </div>
  );
};

PublicStoreMenu.getLayout = (page) => page;

export default PublicStoreMenu;
