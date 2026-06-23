import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import Layout from '../../../components/Layout';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  MapPin,
  MessageSquare,
  ShoppingBag,
  AlertCircle,
  Check,
  X,
  Calendar,
  Store
} from 'lucide-react';
import Link from 'next/link';

export default function OrderDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [store, setStore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');

  const fetchOrderDetails = async () => {
    if (!id || !accessToken) return;
    setIsLoading(true);
    setError('');
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      // Fetch orders in group
      const response = await fetch(`${API_URL}/api/orders/?order_group_id=${id}`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
        if (data.length > 0) {
          const storeId = data[0].store;
          // Fetch store details to get currency code and name
          const storeResponse = await fetch(`${API_URL}/api/stores/${storeId}/`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
          });
          if (storeResponse.ok) {
            const storeData = await storeResponse.json();
            setStore(storeData);
          }
        } else {
          setError('No orders found for this group.');
        }
      } else {
        setError('Failed to load order details.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while loading order details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else if (id) {
      fetchOrderDetails();
    }
  }, [id, isAuthenticated]);

  const handleUpdateStatus = async (newStatus) => {
    if (!orders.length || !accessToken) return;
    setIsUpdating(true);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const updatePromises = orders.map(order => {
        return fetch(`${API_URL}/api/orders/${order.id}/`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: newStatus })
        });
      });
      await Promise.all(updatePromises);
      // Refresh order data
      await fetchOrderDetails();
    } catch (err) {
      console.error('Failed to update order status:', err);
      alert('Failed to update order status.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  // Group Details Calculation
  const firstOrder = orders[0] || {};
  const customerName = firstOrder.customer_name || 'N/A';
  const tableNumber = firstOrder.table_number || 'N/A';
  const notes = firstOrder.notes || '';
  const createdAt = firstOrder.created_at ? new Date(firstOrder.created_at).toLocaleString() : 'N/A';
  const currencyCode = store?.currency || 'NGN';

  const currencySymbols = {
    NGN: '₦',
    USD: '$',
    EUR: '€',
    GBP: '£',
  };
  const getCurrencySymbol = (code) => currencySymbols[code] || code || '$';
  const currencySymbol = getCurrencySymbol(currencyCode);

  const totalAmount = orders.reduce((sum, order) => sum + parseFloat(order.amount), 0);

  // Group Status
  const statuses = orders.map(o => o.status);
  let groupStatus = 'pending';
  if (statuses.every(s => s === 'completed')) {
    groupStatus = 'completed';
  } else if (statuses.every(s => s === 'cancelled')) {
    groupStatus = 'cancelled';
  } else if (statuses.includes('pending')) {
    groupStatus = 'pending';
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-100 text-emerald-600 text-[11px] font-semibold rounded-full uppercase tracking-wider">
            <CheckCircle2 size={12} />
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-100 text-red-650 text-[11px] font-semibold rounded-full uppercase tracking-wider">
            <XCircle size={12} />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-100 text-amber-600 text-[11px] font-semibold rounded-full uppercase tracking-wider animate-pulse">
            <Clock size={12} />
            Pending Action
          </span>
        );
    }
  };

  return (
    <>
      <Head>
        <title>Order Detail | QRMarket</title>
      </Head>

      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
        {/* Back Button & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (store?.id) {
                  router.push(`/dashboard/stores/${store.id}?tab=orders`);
                } else {
                  router.back();
                }
              }}
              className="p-3 bg-white hover:bg-zinc-50 border border-zinc-100 rounded-2xl text-zinc-600 transition-all hover:scale-105 active:scale-95 shadow-sm"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-400">Order Group</span>
                <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-md font-mono">{id}</span>
              </div>
              <h2 className="font-semibold text-2xl text-[#151c27] tracking-tight">
                Order details
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {getStatusBadge(groupStatus)}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 p-6 rounded-3xl flex items-start gap-3 text-red-700">
            <AlertCircle className="shrink-0 mt-0.5" size={20} />
            <div>
              <h4 className="font-semibold text-sm uppercase tracking-wide">Error Loading Order</h4>
              <p className="text-sm font-medium mt-1">{error}</p>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-48 bg-zinc-100 rounded-3xl animate-pulse" />
              <div className="h-96 bg-zinc-100 rounded-3xl animate-pulse" />
            </div>
            <div className="space-y-6">
              <div className="h-64 bg-zinc-100 rounded-3xl animate-pulse" />
              <div className="h-48 bg-zinc-100 rounded-3xl animate-pulse" />
            </div>
          </div>
        ) : orders.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left Column: Customer details & Order items */}
            <div className="lg:col-span-2 space-y-8">
              {/* Customer Card */}
              <div className="bg-white rounded-[32px] border border-zinc-100 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-6 border-b border-zinc-50">
                  <h3 className="font-semibold text-lg text-[#151c27]">Customer Details</h3>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-50 border border-zinc-100 rounded-xl text-xs font-semibold text-zinc-500">
                    <Calendar size={13} />
                    {createdAt}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-zinc-50 rounded-2xl text-zinc-400">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[10px] font-medium uppercase tracking-wider">Customer Name</p>
                      <p className="font-semibold text-base text-[#151c27] mt-0.5">{customerName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-zinc-50 rounded-2xl text-zinc-400">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[10px] font-medium uppercase tracking-wider">Table / Location</p>
                      <p className="font-semibold text-base text-emerald-600 mt-0.5">
                        {tableNumber ? `Table ${tableNumber}` : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                {notes && (
                  <div className="p-5 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-2">
                    <div className="flex items-center gap-2 text-amber-700">
                      <MessageSquare size={16} />
                      <p className="text-[10px] font-medium uppercase tracking-wider">Customer Special Notes</p>
                    </div>
                    <p className="text-sm font-medium text-zinc-705 leading-relaxed italic">
                      "{notes}"
                    </p>
                  </div>
                )}
              </div>

              {/* Order Items Table */}
              <div className="bg-white rounded-[32px] border border-zinc-100 p-6 sm:p-8 shadow-sm">
                <h3 className="font-semibold text-lg text-[#151c27] mb-6 pb-6 border-b border-zinc-50 flex items-center justify-between">
                  <span>Order Items</span>
                  <span className="text-xs font-semibold text-zinc-400 bg-zinc-50 border border-zinc-100 px-3 py-1 rounded-full">
                    {orders.length} unique items
                  </span>
                </h3>

                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 last:pb-0 last:border-b-0 border-b border-zinc-50">
                      <div className="flex items-start gap-4">
                        <div className="p-3.5 bg-zinc-50 rounded-2xl text-zinc-400 shrink-0">
                          <ShoppingBag size={22} className="text-emerald-600" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-semibold text-base text-[#151c27]">{order.product_details?.name || 'Product'}</h4>
                          <p className="text-xs font-medium text-zinc-400">
                            Unit Price: {currencySymbol}{parseFloat(order.price).toLocaleString()}
                          </p>

                          {order.extras && order.extras.length > 0 && (
                            <div className="pt-2">
                              <p className="text-[9px] font-medium text-zinc-400 uppercase tracking-widest mb-1.5">Selected Extras</p>
                              <div className="flex flex-wrap gap-1.5">
                                {order.extras.map((extra, idx) => (
                                  <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-zinc-50 border border-zinc-100 rounded-lg text-[10px] font-semibold text-zinc-600">
                                    {extra.name}
                                    {extra.selectedQty > 1 && <span className="text-[8px] font-semibold text-emerald-600">x{extra.selectedQty}</span>}
                                    {extra.price > 0 && (
                                      <span className="text-[9px] font-medium text-zinc-400">
                                        (+{currencySymbol}{parseFloat(extra.price).toLocaleString()})
                                      </span>
                                    )}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6 sm:text-right">
                        <div>
                          <p className="text-zinc-400 text-[10px] font-medium uppercase tracking-wider">Quantity</p>
                          <p className="font-semibold text-base text-[#151c27] mt-0.5">x{order.quantity}</p>
                        </div>
                        <div>
                          <p className="text-zinc-400 text-[10px] font-medium uppercase tracking-wider">Subtotal</p>
                          <p className="font-semibold text-base text-emerald-600 mt-0.5">
                            {currencySymbol}{parseFloat(order.amount).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Summary and Actions */}
            <div className="space-y-8">
              {/* Cost Summary Card */}
              <div className="bg-white rounded-[32px] border border-zinc-100 p-6 sm:p-8 shadow-sm space-y-6">
                <h3 className="font-semibold text-lg text-[#151c27] pb-4 border-b border-zinc-50">Summary</h3>

                <div className="space-y-4 font-medium text-sm">
                  <div className="flex items-center justify-between text-zinc-500">
                    <span>Subtotal</span>
                    <span>{currencySymbol}{totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-500 pb-4 border-b border-zinc-50">
                    <span>Tax & Fees</span>
                    <span>{currencySymbol}0.00</span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="font-semibold text-[#151c27] text-base">Total Amount</span>
                    <span className="font-bold text-2xl text-emerald-600">
                      {currencySymbol}{totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Management Actions Panel */}
              <div className="bg-white rounded-[32px] border border-zinc-100 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="space-y-1">
                  <h3 className="font-semibold text-lg text-[#151c27]">Manage Status</h3>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed">
                    Update order group processing status. Make sure customers are notified if needed.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    disabled={isUpdating || groupStatus === 'completed'}
                    onClick={() => handleUpdateStatus('completed')}
                    className={`w-full py-4 rounded-[20px] font-semibold uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${groupStatus === 'completed'
                        ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed shadow-none'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-emerald-600/10'
                      }`}
                  >
                    <Check size={16} />
                    {isUpdating ? 'Updating...' : 'Complete Order'}
                  </button>

                  <button
                    disabled={isUpdating || groupStatus === 'cancelled'}
                    onClick={() => handleUpdateStatus('cancelled')}
                    className={`w-full py-4 rounded-[20px] font-semibold uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${groupStatus === 'cancelled'
                        ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed shadow-none'
                        : 'bg-red-50 text-white hover:bg-red-600 hover:shadow-red-500/10'
                      }`}
                  >
                    <X size={16} />
                    {isUpdating ? 'Updating...' : 'Cancel Order'}
                  </button>

                  {groupStatus !== 'pending' && (
                    <button
                      disabled={isUpdating}
                      onClick={() => handleUpdateStatus('pending')}
                      className="w-full py-4 bg-zinc-50 text-[#151c27] hover:bg-zinc-100 border border-zinc-100 rounded-[20px] font-semibold uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      <Clock size={16} />
                      Set to Pending
                    </button>
                  )}
                </div>
              </div>

              {/* Outlet/Store Reference Card */}
              {store && (
                <div className="bg-[#151c27] text-white rounded-[32px] p-6 relative overflow-hidden group">
                  <div className="relative z-10 space-y-4">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-emerald-400 border border-white/10">
                      <Store size={18} />
                    </div>
                    <div>
                      <p className="text-zinc-400 text-[9px] font-semibold uppercase tracking-[0.25em]">Registered Outlet</p>
                      <h4 className="font-semibold text-lg text-white mt-0.5">{store.name}</h4>
                      <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                        {store.city_region || 'HQ'} &bull; {store.products?.length || 0} Menu Items
                      </p>
                    </div>
                    <Link
                      href={`/dashboard/stores/${store.id}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-wider pt-2"
                    >
                      <span>View Outlet Dashboard</span>
                      <ArrowLeft size={12} className="rotate-180" />
                    </Link>
                  </div>
                  <div className="absolute -right-20 -bottom-20 w-44 h-44 bg-emerald-500/5 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-700"></div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-[32px] border border-zinc-100 p-12 text-center max-w-lg mx-auto space-y-4">
            <ShoppingBag size={48} className="mx-auto text-zinc-300" />
            <h3 className="text-lg font-semibold text-[#151c27]">No Order Details Found</h3>
            <p className="text-zinc-400 text-sm font-medium">
              This order group might not exist or you do not have permission to view it.
            </p>
            <button
              onClick={() => router.back()}
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold text-xs uppercase tracking-wider hover:bg-emerald-700 transition-all"
            >
              Go Back
            </button>
          </div>
        )}
      </div>
    </>
  );
}
