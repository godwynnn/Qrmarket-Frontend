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
  User as UserIcon,
  X
} from 'lucide-react';

const PublicStoreMenu = () => {
  const router = useRouter();
  const { id } = router.query;
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedExtras, setSelectedExtras] = useState({});
  const [cart, setCart] = useState([]);
  const [editingCartItem, setEditingCartItem] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' or 'details'
  const [customerName, setCustomerName] = useState('');
  const [customerTable, setCustomerTable] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  useEffect(() => {
    if (!isCartOpen) {
      setCheckoutStep('cart');
    }
  }, [isCartOpen]);

  const currencySymbol = store ? (store.currency === 'NGN' || store.currency === 'USD' || !store.currency ? '₦' : store.currency) : '₦';

  const toggleExtra = (productId, extraId) => {
    setSelectedExtras(prev => {
      const currentSelected = prev[productId] || {};
      const currentQty = currentSelected[extraId] || 0;
      const newQty = currentQty > 0 ? 0 : 1;
      return {
        ...prev,
        [productId]: {
          ...currentSelected,
          [extraId]: newQty
        }
      };
    });
  };

  const getProductPrice = (product) => {
    let price = parseFloat(product.price);
    const chosenExtras = selectedExtras[product.id] || {};
    if (product.sub_items) {
      product.sub_items.forEach(extra => {
        const qty = chosenExtras[extra.id] || 0;
        if (qty > 0 && extra.is_available) {
          price += parseFloat(extra.price) * qty;
        }
      });
    }
    return price;
  };

  const addToCart = (product) => {
    const chosenExtrasMap = selectedExtras[product.id] || {};
    const chosenExtras = (product.sub_items || [])
      .filter(ex => chosenExtrasMap[ex.id] > 0 && ex.is_available)
      .map(ex => ({
        ...ex,
        selectedQty: chosenExtrasMap[ex.id]
      }));
    const instanceId = `${product.id}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    setCart(prev => {
      let unitPrice = parseFloat(product.price);
      chosenExtras.forEach(ex => {
        unitPrice += parseFloat(ex.price) * ex.selectedQty;
      });

      return [...prev, {
        instanceId,
        product,
        selectedExtras: chosenExtras,
        unitPrice,
        quantity: 1
      }];
    });

    setSelectedExtras(prev => ({
      ...prev,
      [product.id]: {}
    }));
  };

  const updateCartQuantity = (instanceId, delta) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.instanceId === instanceId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const updateCartItemExtraQty = (instanceId, extra, newQty) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.instanceId !== instanceId) return item;

        const existingIdx = item.selectedExtras.findIndex(ex => ex.id === extra.id);
        let updatedSelectedExtras = [...item.selectedExtras];

        if (existingIdx > -1) {
          if (newQty <= 0) {
            updatedSelectedExtras.splice(existingIdx, 1);
          } else {
            const cap = extra.quantity || 0;
            const targetQty = Math.min(newQty, cap);
            updatedSelectedExtras[existingIdx] = {
              ...updatedSelectedExtras[existingIdx],
              selectedQty: targetQty
            };
          }
        } else if (newQty > 0) {
          const cap = extra.quantity || 0;
          const targetQty = Math.min(newQty, cap);
          updatedSelectedExtras.push({
            ...extra,
            selectedQty: targetQty
          });
        }

        let newUnitPrice = parseFloat(item.product.price);
        updatedSelectedExtras.forEach(ex => {
          newUnitPrice += parseFloat(ex.price) * ex.selectedQty;
        });

        return {
          ...item,
          selectedExtras: updatedSelectedExtras,
          unitPrice: newUnitPrice
        };
      });
    });
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

  const handleCheckout = async () => {
    if (!customerName) {
      alert('Please enter your name');
      return;
    }

    const orderGroupId = `grp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const payload = cart.map(item => ({
      order_group_id: orderGroupId,
      store: store.id,
      product: item.product.id,
      quantity: item.quantity,
      customer_name: customerName,
      table_number: customerTable || '',
      notes: customerNotes || '',
      extras: item.selectedExtras.map(ex => ({
        id: ex.id,
        name: ex.name,
        price: parseFloat(ex.price),
        selectedQty: ex.selectedQty
      }))
    }));

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await fetch(`${apiUrl}/api/orders/public/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to submit order to database');
      }

      let message = `*NEW ORDER - ${store.name}*\n\n`;
      message += `*Customer:* ${customerName}\n`;
      if (customerTable) {
        message += `*Table/Location:* ${customerTable}\n`;
      }
      if (customerNotes) {
        message += `*Notes:* ${customerNotes}\n`;
      }
      message += `\n-------------------------\n\n`;

      cart.forEach(item => {
        message += `*${item.quantity}x ${item.product.name}*\n`;
        if (item.selectedExtras.length > 0) {
          message += `  Extras: ${item.selectedExtras.map(ex => `${ex.selectedQty}x ${ex.name} (+${currencySymbol}${(ex.price * ex.selectedQty).toLocaleString()})`).join(', ')}\n`;
        }
        message += `  Price: ${currencySymbol}${(item.unitPrice * item.quantity).toLocaleString()}\n\n`;
      });

      message += `-------------------------\n`;
      message += `*Total Amount:* ${currencySymbol}${cartTotal.toLocaleString()}\n\n`;
      message += `Powered by QR Market`;

      const encodedText = encodeURIComponent(message);
      const cleanPhone = store.whatsapp ? store.whatsapp.replace(/\D/g, '') : '';

      if (store.order_mode === 'WhatsApp' && cleanPhone) {
        window.open(`https://wa.me/${cleanPhone}?text=${encodedText}`, '_blank');
      } else {
        alert(`Order submitted successfully!\nTotal: ${currencySymbol}${cartTotal.toLocaleString()}`);
      }

      setCart([]);
      setIsCartOpen(false);

    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred while submitting your order. Please try again.');
    }
  };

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

  useEffect(() => {
    if (id) {
      fetchStore();
    }
  }, [id]);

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
                          {currencySymbol}{getProductPrice(product).toLocaleString()}
                        </span>
                      </div>

                      <p className="text-zinc-500 text-xs leading-relaxed font-medium">
                        {product.description || 'Deliciously prepared with our secret blend of premium ingredients and fresh sourced produce.'}
                      </p>

                      {/* Sub Items (Extras) */}
                      {/* {product.sub_items && product.sub_items.length > 0 && (
                        <div className="pt-4 space-y-2 border-t border-zinc-100">
                          <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Customize Option</p>
                          <div className="space-y-2">
                            {product.sub_items.map(extra => (
                              <label key={extra.id} className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-all ${!extra.is_available
                                ? 'opacity-50 cursor-not-allowed bg-zinc-50 border-zinc-100'
                                : (selectedExtras[product.id] || []).includes(extra.id)
                                  ? 'border-[#006747] bg-[#e6f4ea]/30 text-[#006747] font-bold'
                                  : 'border-zinc-200 hover:bg-zinc-55'
                                }`}>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    disabled={!extra.is_available}
                                    checked={(selectedExtras[product.id] || []).includes(extra.id)}
                                    onChange={() => toggleExtra(product.id, extra.id)}
                                    className="accent-[#006747] w-3.5 h-3.5 rounded"
                                  />
                                  <span>{extra.name}</span>
                                </div>
                                <span className="text-[10px] font-black opacity-85">
                                  +{currencySymbol}{Number(extra.price).toLocaleString()}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )} */}

                      <button
                        onClick={() => addToCart(product)}
                        className="w-full flex items-center justify-center gap-2.5 py-4 bg-[#006747] text-white rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-[#005a3e] active:scale-[0.98] transition-all"
                      >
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

      {/* Floating View Cart */}
      {cart.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] z-50 animate-in fade-in slide-in-from-bottom-6 duration-300">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-[#006747] text-white p-5 rounded-2xl shadow-2xl flex items-center justify-between font-black text-[11px] uppercase tracking-widest hover:bg-[#005a3e] transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag size={18} />
              <span>View Cart</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="opacity-80">{cartItemCount} {cartItemCount === 1 ? 'item' : 'items'}</span>
              <div className="w-1 h-1 bg-white/40 rounded-full"></div>
              <span>{currencySymbol}{cartTotal.toLocaleString()}</span>
            </div>
          </button>
        </div>
      )}

      {/* Cart Drawer Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsCartOpen(false)}
          />
          {/* Drawer content */}
          <div className="bg-[#f1f3f4] w-full sm:max-w-xl md:max-w-2xl h-screen max-h-screen md:h-dvh md:max-h-dvh relative z-10 shadow-2xl flex flex-col justify-between overflow-hidden animate-slide-in-right">
            {/* Header */}
            <div className="bg-white p-6 border-b border-zinc-200 flex items-center justify-between sticky top-0 z-10 flex-shrink-0">
              <div className="flex items-center gap-3">
                <ShoppingBag size={20} className="text-[#006747]" />
                <h3 className="text-lg font-black text-[#151c27]">Your Order</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-10 h-10 hover:bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">

              {checkoutStep === 'cart' ? (
                <>
                  {cart.map((item) => (

                    <div key={item.instanceId} className="bg-white p-4 rounded-2xl border border-zinc-200 flex gap-4">
                      {item.product.image && (
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-50 flex-shrink-0">
                          <img src={item.product.image} className="w-full h-full object-cover" alt={item.product.name} />
                        </div>
                      )}
                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-black text-sm text-[#151c27]">{item.product.name}</h4>
                            <span className="text-sm font-black text-[#006747] whitespace-nowrap">
                              {currencySymbol}{(item.unitPrice * item.quantity).toLocaleString()}
                            </span>
                          </div>

                          {/* Selected Extras tags */}
                          {item.selectedExtras && item.selectedExtras.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.selectedExtras.map(ex => (
                                <span key={ex.id} className="text-[9px] bg-emerald-50 text-[#006747] border border-emerald-100 font-extrabold px-2 py-0.5 rounded-full">
                                  {ex.selectedQty}x {ex.name} (+{currencySymbol}{Number(ex.price * ex.selectedQty).toLocaleString()})
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Extras toggle / modal trigger button */}
                          {item.product.sub_items && item.product.sub_items.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setEditingCartItem(item)}
                              className="mt-2.5 flex items-center gap-1.5 px-3 py-1 bg-[#e6f4ea]/40 hover:bg-[#e6f4ea] border border-emerald-100 rounded-xl text-[9px] font-black text-[#006747] transition-all uppercase tracking-wider"
                            >
                              <span>+ Extras</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#f1f3f4]">
                          <span className="text-[10px] text-zinc-400 font-bold">
                            {currencySymbol}{item.unitPrice.toLocaleString()} each
                          </span>
                          <div className="flex items-center gap-3 bg-zinc-50 border border-zinc-150 px-2 py-1 rounded-xl">
                            <button
                              onClick={() => updateCartQuantity(item.instanceId, -1)}
                              className="w-5 h-5 flex items-center justify-center text-zinc-500 font-black hover:text-[#006747] transition-all"
                            >
                              -
                            </button>
                            <span className="text-xs font-black text-zinc-800">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.instanceId, 1)}
                              className="w-5 h-5 flex items-center justify-center text-zinc-500 font-black hover:text-[#006747] transition-all"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <div className="space-y-6">
                  {/* Back button */}
                  <button
                    onClick={() => setCheckoutStep('cart')}
                    className="flex items-center gap-2 text-xs font-black text-[#006747] uppercase tracking-widest hover:opacity-80 transition-all mb-2"
                  >
                    ← Back to Order
                  </button>

                  {/* Customer Info Form */}
                  <div className="bg-white p-6 rounded-2xl border border-zinc-200 space-y-4">
                    <h4 className="text-xs font-black text-[#151c27] uppercase tracking-widest border-b border-zinc-100 pb-2">Customer Details</h4>
                    <div>
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Your Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. John Doe"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-150 rounded-xl focus:ring-2 focus:ring-[#006747]/10 outline-none text-xs font-medium text-[#151c27]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Table / Seat Number (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. Table 5"
                        value={customerTable}
                        onChange={(e) => setCustomerTable(e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-150 rounded-xl focus:ring-2 focus:ring-[#006747]/10 outline-none text-xs font-medium text-[#151c27]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Special Notes (Optional)</label>
                      <textarea
                        placeholder="e.g. No onions, extra spicy..."
                        rows={2}
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-150 rounded-xl focus:ring-2 focus:ring-[#006747]/10 outline-none text-xs font-medium text-[#151c27] resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Checkout Action Section */}
            <div className="bg-white p-6 border-t border-zinc-200 space-y-4 flex-shrink-0">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-zinc-500">Total Amount:</span>
                <span className="text-xl font-black text-[#006747]">
                  {currencySymbol}{cartTotal.toLocaleString()}
                </span>
              </div>

              {checkoutStep === 'cart' ? (
                <button
                  onClick={() => {
                    if (cart.length > 0) {
                      setCheckoutStep('details');
                    }
                  }}
                  className="w-full py-4 bg-[#006747] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#005a3e] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#006747]/20"
                >
                  <ShoppingBag size={16} />
                  Submit Order
                </button>
              ) : (
                <button
                  onClick={handleCheckout}
                  className="w-full py-4 bg-[#006747] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#005a3e] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#006747]/20"
                >
                  <ShoppingBag size={16} />
                  {store.order_mode === 'WhatsApp' ? 'Proceed to WhatsApp' : 'Proceed'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Customize Extras Modal */}
      {editingCartItem && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl p-6 relative flex flex-col max-h-[80vh] overflow-hidden animate-zoom-in">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
              <div>
                <h3 className="text-lg font-black text-[#151c27]">Add Extras</h3>
                <p className="text-xs font-bold text-zinc-400 mt-0.5">Customize {editingCartItem.product.name}</p>
              </div>
              <button
                onClick={() => setEditingCartItem(null)}
                className="w-8 h-8 hover:bg-zinc-50 rounded-full flex items-center justify-center text-zinc-400 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {editingCartItem.product.sub_items && editingCartItem.product.sub_items.length > 0 ? (
                editingCartItem.product.sub_items.map(extra => {
                  const currentExtra = editingCartItem.selectedExtras.find(ex => ex.id === extra.id);
                  const selectedQty = currentExtra ? currentExtra.selectedQty : 0;
                  return (
                    <div
                      key={extra.id}
                      className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${!extra.is_available
                        ? 'opacity-45 bg-zinc-50 border-zinc-150 text-zinc-400'
                        : selectedQty > 0
                          ? 'border-[#006747] bg-[#e6f4ea]/20 text-[#006747]'
                          : 'border-zinc-200 text-zinc-600'
                        }`}
                    >
                      <div className="flex flex-col">
                        <span className={`font-bold ${selectedQty > 0 ? 'text-[#006747]' : 'text-zinc-800'}`}>{extra.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-extrabold text-[#006747] text-xs">
                            +{currencySymbol}{Number(extra.price).toLocaleString()}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-bold">
                            (Stock: {extra.quantity})
                          </span>
                        </div>
                      </div>

                      {extra.is_available ? (
                        <div className="flex items-center gap-3 bg-white border border-zinc-200 px-2 py-1 rounded-xl shadow-sm">
                          <button
                            type="button"
                            disabled={selectedQty === 0}
                            onClick={() => {
                              const newQty = selectedQty - 1;
                              updateCartItemExtraQty(editingCartItem.instanceId, extra, newQty);
                              setEditingCartItem(prev => {
                                const existingIdx = prev.selectedExtras.findIndex(ex => ex.id === extra.id);
                                let updated = [...prev.selectedExtras];
                                if (existingIdx > -1) {
                                  if (newQty <= 0) {
                                    updated.splice(existingIdx, 1);
                                  } else {
                                    updated[existingIdx] = { ...updated[existingIdx], selectedQty: newQty };
                                  }
                                }
                                let newUnitPrice = parseFloat(prev.product.price);
                                updated.forEach(ex => {
                                  newUnitPrice += parseFloat(ex.price) * ex.selectedQty;
                                });
                                return {
                                  ...prev,
                                  selectedExtras: updated,
                                  unitPrice: newUnitPrice
                                };
                              });
                            }}
                            className="w-6 h-6 flex items-center justify-center text-zinc-500 font-black hover:text-[#006747] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            -
                          </button>
                          <span className="text-xs font-black text-zinc-800 w-4 text-center">{selectedQty}</span>
                          <button
                            type="button"
                            disabled={selectedQty >= extra.quantity}
                            onClick={() => {
                              const newQty = selectedQty + 1;
                              updateCartItemExtraQty(editingCartItem.instanceId, extra, newQty);
                              setEditingCartItem(prev => {
                                const existingIdx = prev.selectedExtras.findIndex(ex => ex.id === extra.id);
                                let updated = [...prev.selectedExtras];
                                if (existingIdx > -1) {
                                  updated[existingIdx] = { ...updated[existingIdx], selectedQty: newQty };
                                } else {
                                  updated.push({ ...extra, selectedQty: newQty });
                                }
                                let newUnitPrice = parseFloat(prev.product.price);
                                updated.forEach(ex => {
                                  newUnitPrice += parseFloat(ex.price) * ex.selectedQty;
                                });
                                return {
                                  ...prev,
                                  selectedExtras: updated,
                                  unitPrice: newUnitPrice
                                };
                              });
                            }}
                            className="w-6 h-6 flex items-center justify-center text-zinc-500 font-black hover:text-[#006747] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-100 px-2 py-1 rounded">Out of Stock</span>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-zinc-400 text-xs italic text-center py-6">No options available for this item.</p>
              )}
            </div>

            <div className="pt-4 border-t border-zinc-100 flex justify-end">
              <button
                onClick={() => setEditingCartItem(null)}
                className="px-6 py-3 bg-[#151c27] text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

PublicStoreMenu.getLayout = (page) => page;

export default PublicStoreMenu;
