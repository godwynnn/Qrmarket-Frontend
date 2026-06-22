import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import {
  Package,
  Search,
  Plus,
  Edit2,
  Trash2,
  Filter,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Store,
  Tag
} from 'lucide-react';

import Link from 'next/link';

export default function Products() {
  const router = useRouter();
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const [isMounted, setIsMounted] = useState(false);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setIsMounted(true);
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      fetchProducts();
    }
  }, [isAuthenticated, router]);

  const fetchProducts = async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/products/`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  console.log(products)

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.store_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isMounted || !isAuthenticated) return null;

  return (
    <>
      <Head>
        <title>All Products | QRMarket</title>
      </Head>

      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-[#151c27] tracking-tight">Global Inventory</h1>
            <p className="text-zinc-400 text-sm font-medium mt-1 italic">Manage items across all your menu locations</p>
          </div>
          <Link
            href="/dashboard/stores"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
          >
            Go To Stores
          </Link>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-4 rounded-[24px] border border-zinc-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300" size={18} />
            <input
              type="text"
              placeholder="Search products or stores..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500/50 transition-all text-sm font-medium"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-3 border border-zinc-100 rounded-xl text-sm font-bold text-zinc-600 hover:bg-zinc-50 transition-colors w-full md:w-auto justify-center">
            <Filter size={18} />
            Filters
          </button>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">


          {isLoading ? (
            [1, 2, 3, 4, 5, 6, 7, 8].map(n => (
              <div key={n} className="bg-white rounded-[32px] p-2 border border-zinc-100 shadow-sm h-80 animate-pulse">
                <div className="h-40 bg-zinc-50 rounded-[24px] mb-4"></div>
                <div className="h-4 bg-zinc-50 rounded-full w-3/4 mx-4 mb-2"></div>
                <div className="h-4 bg-zinc-50 rounded-full w-1/2 mx-4"></div>
              </div>
            ))
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-[32px] p-2 border border-zinc-100 shadow-sm hover:shadow-xl transition-all duration-500 group relative">
                <div className="relative h-44 rounded-[24px] overflow-hidden mb-4">
                  <img
                    src={product.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80"}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {product.is_available ? (
                      <span className="px-3 py-1 bg-emerald-500/90 backdrop-blur-md text-white text-[9px] font-black uppercase rounded-full tracking-widest border border-white/20">Available</span>
                    ) : (
                      <span className="px-3 py-1 bg-red-500/90 backdrop-blur-md text-white text-[9px] font-black uppercase rounded-full tracking-widest border border-white/20">Sold Out</span>
                    )}
                  </div>
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="w-8 h-8 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-[#151c27] hover:bg-white transition-colors shadow-lg">
                      <MoreVertical size={14} />
                    </button>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Store size={10} className="text-emerald-600" />
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest truncate max-w-[120px]">{product.store_name}</span>
                  </div>
                  <h3 className="font-black text-[#151c27] text-lg leading-tight truncate">{product.name}</h3>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Price</span>
                      <span className="text-lg font-black text-[#151c27]">{!product.currency || product.currency === 'NGN' || product.currency === 'USD' ? '₦' : product.currency}{parseFloat(product.price).toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all border border-zinc-100 hover:border-emerald-100">
                        <Edit2 size={16} />
                      </button>
                      <button className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-all border border-zinc-100 hover:border-red-100">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center bg-white rounded-[40px] border border-zinc-100">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="w-20 h-20 bg-zinc-50 rounded-3xl flex items-center justify-center">
                  <Package className="text-zinc-200" size={40} />
                </div>
                <div>
                  <p className="font-black text-xl text-[#151c27]">No products found</p>
                  <p className="text-sm text-zinc-400 mt-1 max-w-xs mx-auto">We couldn't find any items matching your criteria. Try adjusting your search or add a new item.</p>
                </div>
                <Link
                  href="/dashboard/stores"
                  className="px-8 py-3 bg-[#151c27] text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 shadow-xl"
                >
                  Go to Stores to add items
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
