import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  ShoppingBag,
  Store,
  DollarSign,
  AlertCircle,
  Search
} from 'lucide-react';
import Link from 'next/link';

export default function StoreOrders() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const [store, setStore] = useState(null);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [error, setError] = useState('');

  // Filtering states
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchStoreDetails = async () => {
    if (!id || !accessToken) return;
    setIsLoading(true);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/${id}/`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStore(data);
      } else {
        setError('Failed to fetch store details');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred loading store details');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOrders = async () => {
    if (!id || !accessToken) return;
    setIsLoadingOrders(true);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/orders/?store_id=${id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (id) {
      fetchStoreDetails();
      fetchOrders();
    }
  }, [id, isAuthenticated]);

  const handleUpdateGroupStatus = async (group, newStatus) => {
    if (!accessToken) return;
    const updatePromises = group.items.map(item => {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      return fetch(`${API_URL}/api/orders/${item.id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
    });

    try {
      await Promise.all(updatePromises);
      fetchOrders();
    } catch (err) {
      console.error('Failed to update group status:', err);
    }
  };

  const getGroupedOrders = () => {
    const groups = {};
    orders.forEach(order => {
      const gId = order.order_group_id;
      if (!groups[gId]) {
        groups[gId] = {
          order_group_id: gId,
          customer_name: order.customer_name,
          table_number: order.table_number,
          notes: order.notes,
          status: order.status,
          created_at: order.created_at,
          items: []
        };
      }
      groups[gId].items.push(order);
    });

    let grouped = Object.values(groups);

    // Apply status filter
    if (statusFilter !== 'all') {
      grouped = grouped.filter(g => g.status === statusFilter);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      grouped = grouped.filter(g =>
        g.customer_name.toLowerCase().includes(q) ||
        (g.table_number && g.table_number.toLowerCase().includes(q)) ||
        g.order_group_id.toLowerCase().includes(q)
      );
    }

    return grouped.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  };

  if (!isAuthenticated) {
    return null;
  }

  const currencyCode = store?.currency || 'NGN';
  const currencySymbols = {
    NGN: '₦',
    USD: '$',
    EUR: '€',
    GBP: '£',
  };
  const getCurrencySymbol = (code) => currencySymbols[code] || code || '$';
  const currencySymbol = getCurrencySymbol(currencyCode);

  return (
    <>
      <Head>
        <title>{store ? `${store.name} - All Orders` : 'Store Orders'} | QRMarket</title>
      </Head>

      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push(`/dashboard/stores/${id}?tab=orders`)}
            className="p-3 bg-white hover:bg-zinc-50 border border-zinc-100 rounded-2xl text-zinc-650 transition-all hover:scale-105 active:scale-95 shadow-sm"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">
              {store?.name || 'Store'} Outlets
            </span>
            <h2 className="font-semibold text-2xl text-[#151c27] tracking-tight mt-0.5">
              All Orders Log
            </h2>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 p-6 rounded-3xl flex items-start gap-3 text-red-750">
            <AlertCircle className="shrink-0 mt-0.5" size={20} />
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wide">Error Loading Orders</h4>
              <p className="text-sm font-medium mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Dynamic Filters Bar */}
        {!isLoadingOrders && !isLoading && orders.length > 0 && (
          <div className="bg-white rounded-[24px] border border-zinc-100 p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="w-full md:w-80 flex items-center text-zinc-650 bg-zinc-50 px-4 py-2.5 rounded-xl border border-zinc-150 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/5 transition-all">
              <Search size={18} className="mr-2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search customer name, table..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-sm placeholder:text-[#99a69e] font-semibold w-full"
              />
            </div>

            {/* Status Pills */}
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {['all', 'pending', 'completed', 'cancelled'].map((status) => {
                const isActive = statusFilter === status;
                return (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all active:scale-95 border ${isActive
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/10'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-550 hover:bg-zinc-100'
                      }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isLoadingOrders || isLoading ? (
          <div className="flex items-center justify-center p-20">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : orders.length > 0 ? (
          getGroupedOrders().length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getGroupedOrders().map((group) => {
                const groupTotal = group.items.reduce((sum, item) => {
                  return sum + parseFloat(item.amount || 0);
                }, 0);

                return (
                  <div
                    key={group.order_group_id}
                    onClick={() => router.push(`/dashboard/orders/${group.order_group_id}`)}
                    className="bg-white rounded-3xl border border-zinc-150 p-6 flex flex-col justify-between hover:shadow-lg cursor-pointer transition-all space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-base font-semibold text-[#151c27]">{group.customer_name}</h4>
                          <p className="text-[10px] text-zinc-400 font-medium mt-0.5">{new Date(group.created_at).toLocaleString()}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {group.table_number && (
                            <span className="px-2.5 py-1 bg-zinc-100 border border-zinc-200 text-zinc-650 rounded-lg text-[9px] font-semibold uppercase tracking-wider">
                              Table {group.table_number}
                            </span>
                          )}
                          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-semibold uppercase tracking-wider border ${group.status === 'completed'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                            : group.status === 'cancelled'
                              ? 'bg-red-50 border-red-200 text-red-500'
                              : 'bg-amber-50 border-amber-200 text-amber-600'
                            }`}>
                            {group.status}
                          </span>
                        </div>
                      </div>

                      {group.notes && (
                        <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-3 text-xs font-medium text-zinc-500 italic leading-relaxed">
                          &ldquo;{group.notes}&rdquo;
                        </div>
                      )}

                      <div className="divide-y divide-zinc-100 pt-2">
                        {group.items.map((item) => (
                          <div key={item.id} className="py-2.5 flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xs font-semibold text-emerald-650">{item.quantity}x</span>
                                <span className="text-xs font-medium text-zinc-805">{item.product_details?.name || 'Product'}</span>
                              </div>
                              {item.extras && item.extras.length > 0 && (
                                <div className="flex flex-wrap gap-1 pl-5">
                                  {item.extras.map((ex, idx) => (
                                    <span key={idx} className="text-[9px] text-[#006747] font-semibold bg-[#e6f4ea]/40 px-2 py-0.5 rounded-full border border-emerald-100">
                                      {ex.selectedQty}x {ex.name} (+{currencySymbol}{(ex.price * ex.selectedQty).toLocaleString()})
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-zinc-900">
                              {currencySymbol}{parseFloat(item.amount || 0).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[9px] text-zinc-400 font-medium uppercase tracking-wider">Total Value</p>
                        <p className="text-base font-semibold text-emerald-600">{currencySymbol}{groupTotal.toLocaleString()}</p>
                      </div>

                      {group.status === 'pending' && (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleUpdateGroupStatus(group, 'cancelled')}
                            className="px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-red-500 border border-zinc-200 hover:border-red-250 rounded-xl bg-white hover:bg-red-50/20 active:scale-95 transition-all"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleUpdateGroupStatus(group, 'completed')}
                            className="px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md active:scale-95 transition-all"
                          >
                            Complete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-20 text-center space-y-6">
              <div className="w-full h-24 bg-zinc-50 rounded-[40px] flex items-center justify-center mx-auto text-zinc-350">
                <Search size={40} className="text-zinc-300 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#151c27]">No matching orders found</h3>
                <p className="text-zinc-500 font-medium mx-auto mt-2 text-sm leading-relaxed max-w-2xl">
                  We couldn't find any orders matching status "{statusFilter}" or search query "{searchQuery}".
                </p>
              </div>
            </div>
          )
        ) : (
          <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-20 text-center space-y-6">
            <div className="w-24 h-24 bg-zinc-50 rounded-[40px] flex items-center justify-center mx-auto text-zinc-300">
              <Clock size={40} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-[#151c27]">No orders yet</h3>
              <p className="text-zinc-505 font-medium mx-auto mt-2 text-sm leading-relaxed ">
                Once customers start placing orders through your QR menu, they will appear here.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
