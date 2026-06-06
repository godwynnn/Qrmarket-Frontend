import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import {
  Store,
  MapPin,
  Phone,
  Globe,
  Mail,
  Edit,
  Plus,
  QrCode,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  Settings,
  Package,
  Camera,
  MessageCircle,
  MoreVertical,
  Activity,
  Users,
  Eye,
  ShoppingBag,
  TrendingUp,
  X,
  Image,
  CloudUpload,
  Copy,
  Check,
  Printer
} from 'lucide-react';
import Link from 'next/link';

import { QRCodeSVG } from 'qrcode.react';

export default function StoreDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { accessToken } = useSelector((state) => state.auth);
  const [store, setStore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id && accessToken) {
      fetchStore();
    }
  }, [id, accessToken]);

  const fetchStore = async () => {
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
      setError('An error occurred while fetching store details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePublish = async () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/${id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ published: !store.published })
      });
      if (response.ok) {
        const data = await response.json();
        setStore(data);
      }
    } catch (err) {
      console.error('Failed to toggle publish status:', err);
    }
  };

  const [activeTab, setActiveTab] = useState('products');
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    category: 'General',
    description: '',
    image: null,
    imagePreview: null
  });

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const [mainDomain, setMainDomain] = useState('');
  const [protocol, setProtocol] = useState('');
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setProtocol(window.location.protocol);
      const host = window.location.host;
      const parts = host.split('.');
      let domain = host;
      if (host.includes('localhost') || host.includes('127.0.0.1')) {
        if (parts.length > 1 && !parts[0].includes('localhost') && !parts[0].includes('127')) {
          domain = parts.slice(1).join('.');
        }
      } else {
        if (parts.length > 2) {
          domain = parts.slice(1).join('.');
        }
      }
      setMainDomain(domain);
    }
  }, []);

  const getStoreUrl = (storeData) => {
    if (!storeData || !mainDomain) return '';
    const slug = storeData.slug || storeData.id;
    return `${protocol}//${slug}.${mainDomain}`;
  };

  const downloadStorePDF = async () => {
    const { jsPDF } = await import('jspdf');
    const { QRCodeCanvas } = await import('qrcode.react');
    const storeUrl = getStoreUrl(store);

    // Create a temporary container for QRCodeCanvas
    const div = document.createElement('div');
    document.body.appendChild(div);

    // We'll use a hacky way since qrcode.react is a component
    // Actually, it's easier to use a canvas directly with traditional qrcode library, 
    // but we can just use the SVG from the card if it's visible, or create a hidden one.

    // Let's use the one from the card if it exists, or the modal if it's open.
    const svg = document.getElementById('qr-card-svg') || document.getElementById('qr-modal-svg');

    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new globalThis.Image();

      img.onload = () => {
        canvas.width = img.width * 2;
        canvas.height = img.height * 2;
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF();

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(22);
        pdf.text(store.name || "Store Menu", 105, 40, { align: "center" });
        pdf.addImage(imgData, 'PNG', 55, 60, 100, 100);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(12);
        pdf.setTextColor(100, 100, 100);
        pdf.text("Scan to view menu:", 105, 170, { align: "center" });

        pdf.setFont("helvetica", "bold");
        pdf.setTextColor(21, 28, 39);
        pdf.text(storeUrl, 105, 180, { align: "center" });

        pdf.setFont("helvetica", "italic");
        pdf.setFontSize(10);
        pdf.setTextColor(150, 150, 150);
        pdf.text("Powered by Qr Market", 105, 270, { align: "center" });

        pdf.save(`${store.name}-Menu-QR.pdf`);
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    }
  };

  const categories = ['General', 'Food & Drinks', 'Electronics', 'Fashion', 'Beauty & Health', 'Home & Living', 'Services', 'Grocery'];

  const handleProductImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProductForm({
        ...productForm,
        image: file,
        imagePreview: URL.createObjectURL(file)
      });
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price) return;

    setIsSubmittingProduct(true);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const formData = new FormData();
    formData.append('store', id);
    formData.append('name', productForm.name);
    formData.append('price', productForm.price);
    formData.append('category', productForm.category);
    formData.append('description', productForm.description);
    if (productForm.image) {
      formData.append('image', productForm.image);
    }

    try {
      const res = await fetch(`${API_URL}/api/stores/products/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData
      });

      if (res.ok) {
        const newProduct = await res.json();
        setStore({
          ...store,
          products: [newProduct, ...(store.products || [])]
        });
        setIsAddProductModalOpen(false);
        setProductForm({
          name: '',
          price: '',
          category: 'General',
          description: '',
          image: null,
          imagePreview: null
        });
      }
    } catch (err) {
      console.error('Error adding product:', err);
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const copyStoreLink = () => {
    const link = getStoreUrl(store);
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [copied, setCopied] = useState(false);

  if (isLoading) {
    // ... existing loading UI ...
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="p-8 text-center bg-white rounded-[32px] border border-zinc-100 shadow-sm max-w-2xl mx-auto mt-10">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle size={40} className="text-red-500" />
        </div>
        <h2 className="text-2xl font-black text-zinc-900 mb-2">Store Not Found</h2>
        <p className="text-zinc-500 font-medium mb-8">{error || "The store you're looking for doesn't exist or you don't have access."}</p>
        <Link href="/dashboard/stores" className="px-8 py-3 bg-[#151c27] text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all">
          Back to Stores
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      <Head>
        <title>{store.name} | Dashboard</title>
      </Head>

      <QRModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        store={store}
        storeUrl={getStoreUrl(store)}
        onPrint={downloadStorePDF}
      />

      {/* Navigation & Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard/stores')}
            className="p-3 bg-white border border-zinc-100 rounded-2xl text-zinc-400 hover:text-emerald-600 hover:border-emerald-100 transition-all shadow-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-black text-[#151c27] tracking-tighter">Qr Market</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{store.category}</span>
              <span className="w-1 h-1 bg-zinc-300 rounded-full"></span>
              <span className="text-xs font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                <Clock size={12} />
                Updated {new Date(store.updated_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleTogglePublish}
            className={`flex-1 sm:flex-none px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 active:scale-95 shadow-sm border ${store.published
              ? 'bg-zinc-100 text-zinc-500 border-zinc-200'
              : 'bg-emerald-500 text-white border-emerald-400 hover:bg-emerald-600'
              }`}
          >
            {store.published ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
            {store.published ? 'Unpublish Site' : 'Publish Site'}
          </button>
          <button
            onClick={() => setIsQrModalOpen(true)}
            className="flex-1 sm:flex-none px-8 py-3.5 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2"
          >
            <QrCode size={16} /> View QRcode
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[40px] border border-zinc-100 shadow-sm overflow-hidden group">
            <div className="h-64 sm:h-80 relative">
              <img
                src={store.cover_image || 'https://images.unsplash.com/photo-1517248135467-4c7ed9d42339?auto=format&fit=crop&q=80&w=2070'}
                alt="Cover"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
              <button className="absolute top-6 right-6 p-3 bg-white/20 backdrop-blur-md text-white rounded-2xl border border-white/30 hover:bg-white hover:text-[#151c27] transition-all shadow-xl">
                <Edit size={20} />
              </button>
              <div className="absolute bottom-6 left-10">
                <div className="w-28 h-28 rounded-[28px] bg-white p-2 shadow-2xl border border-white relative group/logo overflow-hidden">
                  <img
                    src={store.logo || 'https://images.unsplash.com/photo-1514846326710-096e4a8035e0?auto=format&fit=crop&q=80&w=500'}
                    alt="Logo"
                    className="w-full h-full object-cover rounded-[20px]"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/logo:opacity-100 transition-opacity flex items-center justify-center rounded-[20px] cursor-pointer">
                    <Edit size={20} className="text-white" />
                  </div>
                </div>
              </div>
            </div>
            <div className="px-10 pb-10 pt-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h2 className="text-4xl font-black text-[#151c27] tracking-tighter">{store.name}</h2>
                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${store.published ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                      {store.published ? 'Live' : 'Draft'}
                    </div>
                  </div>
                  <p className="text-zinc-500 font-medium leading-relaxed max-w-2xl">{store.description || 'No description provided for this store yet.'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-emerald-500 p-6 rounded-[32px] text-white space-y-4 shadow-xl shadow-emerald-500/20 relative overflow-hidden group h-[120px] flex flex-col justify-center">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-700"></div>
            <div className="flex items-center gap-3 relative z-10">
              <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-md">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-[8px] font-black text-emerald-100 uppercase tracking-widest">Store Status</p>
                <h3 className="text-xl font-black">{store.published ? 'Publicly Live' : 'Maintenance'}</h3>
              </div>
            </div>
            <p className="text-emerald-100/80 text-[10px] font-medium italic relative z-10 leading-snug">
              {store.published
                ? 'Scans resolve to your menu.'
                : 'Hidden from public searches.'}
            </p>
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm space-y-4 animate-in slide-in-from-right-4 duration-500 h-[320px] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-[#151c27]">QR Menu</h3>
              <button
                onClick={downloadStorePDF}
                className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all shadow-sm active:scale-90"
                title="Download PDF for Print"
              >
                <Printer size={16} />
              </button>
            </div>

            <div className="flex-grow flex flex-col items-center justify-between gap-4">
              <div
                onClick={() => setIsQrModalOpen(true)}
                className="p-3 bg-white rounded-2xl flex items-center justify-center border border-zinc-100 group/qr cursor-pointer relative overflow-hidden transition-all hover:border-emerald-200 hover:shadow-md"
              >
                {mainDomain ? (
                  <QRCodeSVG
                    id="qr-card-svg"
                    value={getStoreUrl(store)}
                    size={80}
                    level="H"
                    includeMargin={false}
                  />
                ) : (
                  <div className="w-20 h-20 flex flex-col items-center justify-center text-zinc-300 space-y-1 text-center">
                    <QrCode size={32} className="opacity-20 animate-pulse" />
                    <p className="text-[7px] font-black uppercase tracking-widest opacity-40">Loading...</p>
                  </div>
                )}
              </div>

              <div className="w-full space-y-3">
                <div>
                  <p className="text-[8px] font-black text-zinc-400 uppercase tracking-widest ml-1 mb-1">Store URL</p>
                  <div className="flex items-center gap-1.5 p-1.5 bg-zinc-50 border border-zinc-100 rounded-xl group/link">
                    <p className="text-[10px] font-bold text-[#151c27] truncate flex-grow pl-2">
                      {getStoreUrl(store)}
                    </p>
                    <button
                      onClick={copyStoreLink}
                      className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${copied ? 'bg-emerald-500 text-white' : 'bg-white text-zinc-400 hover:text-emerald-600 border border-zinc-100'}`}
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  <a
                    href={getStoreUrl(store)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="col-span-4 flex items-center justify-center gap-2 py-2.5 bg-[#151c27] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-lg active:scale-95"
                  >
                    <Eye size={12} /> Preview Menu
                  </a>
                  <button
                    onClick={() => downloadStorePDF()}
                    className="col-span-1 flex items-center justify-center bg-white border border-zinc-100 text-zinc-400 hover:text-emerald-600 hover:border-emerald-100 rounded-xl transition-all active:scale-95"
                  >
                    <Printer size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[40px] border border-zinc-100 shadow-sm space-y-8">
        <h3 className="text-xl font-black text-[#151c27]">Contact Information</h3>

        <div className="space-y-6 text-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zinc-50 rounded-2xl text-zinc-400">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-0.5">Address</p>
              <p className="font-bold text-[#151c27] leading-relaxed">{store.address}, {store.city_region}</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zinc-50 rounded-2xl text-zinc-400">
              <Phone size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-0.5">Phone</p>
              <p className="font-bold text-[#151c27]">{store.phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-zinc-50 rounded-2xl text-zinc-400">
              <Mail size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-0.5">Email</p>
              <p className="font-bold text-[#151c27]">{store.email}</p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-zinc-50 flex items-center gap-3">
          {store.instagram && (
            <a href={store.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-zinc-50 border border-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400 hover:text-pink-500 hover:bg-pink-50 hover:border-pink-100 transition-all">
              <Camera size={20} />
            </a>
          )}
          {store.whatsapp && (
            <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-zinc-50 border border-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400 hover:text-emerald-500 hover:bg-emerald-50 hover:border-emerald-100 transition-all">
              <MessageCircle size={20} />
            </a>
          )}
        </div>
      </div>

      <div className="space-y-0">
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setIsAddProductModalOpen(true)}
            className="px-8 py-3.5 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95"
          >
            <Plus size={18} /> Add New Product
          </button>
        </div>

        <div className="flex items-center gap-10 border-b border-zinc-100 px-6">
          {['products', 'analytics', 'orders'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 px-2 text-xs font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === tab
                ? 'text-emerald-600'
                : 'text-zinc-400 hover:text-zinc-600'
                }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600 rounded-t-full shadow-lg shadow-emerald-500/20 animate-in slide-in-from-bottom-2 duration-300"></div>
              )}
            </button>
          ))}
        </div>

        <div className="py-8 min-h-[400px]">
          {activeTab === 'products' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {store.products && store.products.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {store.products.map((product) => (
                    <div key={product.id} className="group bg-white rounded-[24px] border border-zinc-100 overflow-hidden hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-500 flex flex-col">
                      <div className="aspect-square relative overflow-hidden bg-zinc-50">
                        <img
                          src={product.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000"}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          alt={product.name}
                        />
                        <div className="absolute top-2 right-2">
                          <span className={`px-2 py-0.5 rounded-md text-[7px] font-black uppercase tracking-widest backdrop-blur-md ${product.is_available ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                            {product.is_available ? 'In Stock' : 'Out'}
                          </span>
                        </div>
                      </div>
                      <div className="p-3 flex-grow flex flex-col justify-between space-y-2">
                        <div>
                          <p className="text-[7px] font-black text-emerald-500 uppercase tracking-widest mb-0.5">{product.category}</p>
                          <h4 className="text-[11px] font-black text-[#151c27] line-clamp-1">{product.name}</h4>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-zinc-50">
                          <div className="text-xs font-black text-[#151c27]">
                            <span className="text-[9px] font-bold text-zinc-400 mr-0.5">₦</span>
                            {Number(product.price).toLocaleString()}
                          </div>
                          <button className="w-6 h-6 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:bg-[#151c27] hover:text-white transition-all group/btn">
                            <Plus size={12} className="group-hover/btn:rotate-90 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-20 text-center space-y-6">
                  <div className="w-24 h-24 bg-zinc-50 rounded-[40px] flex items-center justify-center mx-auto text-zinc-300">
                    <ShoppingBag size={40} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#151c27]">No products added yet</h3>
                    <p className="text-zinc-500 font-medium mx-auto mt-2 text-sm leading-relaxed ">
                      Your store's menu is currently empty. Start adding delicious items to see them listed here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-8 rounded-[32px] border border-zinc-100 bg-white shadow-sm">
                  <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">Store Views</p>
                  <h4 className="text-3xl font-black text-[#151c27] mt-1">1,284</h4>
                </div>
                <div className="p-8 rounded-[32px] border border-zinc-100 bg-white shadow-sm">
                  <p className="text-xs font-black text-zinc-400 uppercase tracking-widest">Avg. Session</p>
                  <h4 className="text-3xl font-black text-[#151c27] mt-1">4m 22s</h4>
                </div>
              </div>
              <div className="h-64 bg-white rounded-[32px] border border-zinc-100 shadow-sm flex items-center justify-center text-zinc-300 text-sm font-black uppercase tracking-[0.2em]">
                Interactive Chart Coming Soon
              </div>
            </div>
          )}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-20 text-center space-y-6">
              <div className="w-24 h-24 bg-zinc-50 rounded-[40px] flex items-center justify-center mx-auto text-zinc-300">
                <Clock size={40} />
              </div>
              <div>
                <h3 className="text-xl font-black text-[#151c27]">No orders yet</h3>
                <p className="text-zinc-500 font-medium  mx-auto mt-2 text-sm leading-relaxed ">
                  Once customers start placing orders through your QR menu, they will appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {isAddProductModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#151c27]/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-5xl h-[85vh] rounded-[48px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="px-12 py-10 flex items-center justify-between bg-zinc-50/50 border-b border-zinc-100">
              <div>
                <h3 className="text-3xl font-black text-emerald-900 tracking-tight leading-tight">Add New Product</h3>
                <p className="text-zinc-500 text-sm font-bold mt-1 tracking-widest uppercase opacity-60">Catalog &gt; Create</p>
              </div>
              <button
                onClick={() => setIsAddProductModalOpen(false)}
                className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-zinc-400 hover:text-red-500 hover:shadow-xl transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="flex-grow overflow-y-auto p-12 custom-scrollbar">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-10">
                  <section className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <Activity size={16} />
                      </div>
                      <h4 className="text-lg font-black text-[#151c27]">Product Information</h4>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1 mb-2 block">Product Name</label>
                        <input
                          type="text"
                          required
                          value={productForm.name}
                          onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                          placeholder="e.g. Signature Truffle Burger"
                          className="w-full px-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-[#151c27]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1 mb-2 block">Price (₦)</label>
                          <div className="relative">
                            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">₦</span>
                            <input
                              type="number"
                              required
                              min="0"
                              value={productForm.price}
                              onChange={(e) => setProductForm({ ...productForm, price: Math.max(0, e.target.value) })}
                              placeholder="0.00"
                              className="w-full pl-12 pr-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-[#151c27]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1 mb-2 block">Category</label>
                          <select
                            value={productForm.category}
                            onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                            className="w-full px-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-[#151c27] appearance-none cursor-pointer"
                          >
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1 mb-2 block">Description</label>
                        <textarea
                          value={productForm.description}
                          onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                          placeholder="Describe the ingredients, preparation, and taste profile..."
                          rows={4}
                          className="w-full px-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-[#151c27] resize-none"
                        ></textarea>
                      </div>
                    </div>
                  </section>
                </div>

                <div className="space-y-10">
                  <section className="space-y-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <Image size={16} />
                      </div>
                      <h4 className="text-lg font-black text-[#151c27]">Media</h4>
                    </div>

                    <div className="space-y-6">
                      <div
                        onClick={() => document.getElementById('productImage').click()}
                        className="border-4 border-dashed border-zinc-100 rounded-[32px] p-12 text-center space-y-4 hover:border-emerald-200 transition-all group cursor-pointer bg-zinc-50/30"
                      >
                        <input
                          type="file"
                          id="productImage"
                          hidden
                          accept="image/*"
                          onChange={handleProductImageChange}
                        />
                        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-sm group-hover:scale-110 transition-transform">
                          <CloudUpload size={32} className="text-emerald-500" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-[#151c27]">Drop your product photo here</p>
                          <p className="text-xs text-zinc-400 font-bold mt-1">PNG, JPG up to 10MB</p>
                        </div>
                        <button type="button" className="px-6 py-2.5 bg-white border border-zinc-100 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#151c27] hover:text-white transition-all">Browse Files</button>
                      </div>

                      {productForm.imagePreview && (
                        <div className="flex items-center gap-4">
                          <div className="w-24 h-24 rounded-2xl bg-zinc-100 overflow-hidden border border-zinc-200 relative group">
                            <img src={productForm.imagePreview} className="w-full h-full object-cover" alt="Product Preview" />
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setProductForm({ ...productForm, image: null, imagePreview: null }) }}
                              className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X size={20} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>

                  <div className="bg-emerald-500 p-8 rounded-[32px] text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden">
                    <div className="relative z-10 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                          <CheckCircle2 size={20} />
                        </div>
                        <h5 className="text-lg font-black italic">PRO TIP</h5>
                      </div>
                      <p className="text-emerald-50 font-bold leading-relaxed">
                        "High-quality images increase menu conversion by up to 40%."
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Clock size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest">Auto-saving active</span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setIsAddProductModalOpen(false)}
                    className="px-10 py-4 bg-white border border-zinc-100 rounded-2xl text-zinc-500 font-black text-xs uppercase tracking-widest hover:bg-zinc-100 transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingProduct}
                    className="px-12 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-wait"
                  >
                    {isSubmittingProduct ? 'Saving...' : 'Save Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const QRModal = ({ isOpen, onClose, store, storeUrl, onPrint }) => {
  const [modalCopied, setModalCopied] = useState(false);
  if (!isOpen) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(storeUrl);
    setModalCopied(true);
    setTimeout(() => setModalCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      {/* Modal QR holder */}
      <div className="bg-white w-full md:w-[50%] max-h-[90vh] overflow-y-auto rounded-[40px] shadow-2xl relative z-10 border border-zinc-200 mx-4 scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="p-8 space-y-6 text-center flex flex-col items-center">
          <div className="flex justify-between items-center w-full">
            <h3 className="text-2xl font-black text-zinc-900 tracking-tight">QR Menu Card</h3>
            <button
              onClick={onClose}
              className="p-3 hover:bg-zinc-100 rounded-full text-zinc-400 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="bg-white p-10 border-2 border-zinc-100 rounded-[48px] shadow-xl shadow-zinc-200/20 flex items-center justify-center w-full max-w-[320px] aspect-square group transition-all hover:scale-[1.02]">
            {storeUrl ? (
              <div className="bg-white p-4 rounded-3xl">
                <QRCodeSVG
                  id="qr-modal-svg"
                  value={storeUrl}
                  size={240}
                  level="H"
                  includeMargin={true}
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
            ) : (
              <div className="w-[200px] h-[200px] flex flex-col items-center justify-center text-zinc-400 animate-pulse">
                <QrCode size={48} className="mb-3 opacity-20" />
                <span className="text-xs font-black uppercase tracking-widest">Generating...</span>
              </div>
            )}
          </div>

          <div className="w-full space-y-6">
            <div className="text-left bg-zinc-50 p-6 rounded-[24px] border border-zinc-100 w-full relative group">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Direct Menu Link</p>
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-bold text-zinc-800 truncate">{storeUrl}</p>
                <button
                  onClick={copyToClipboard}
                  className={`p-2.5 rounded-xl transition-all ${modalCopied ? 'bg-emerald-500 text-white' : 'bg-white text-zinc-400 hover:text-emerald-600 border border-zinc-100'}`}
                >
                  {modalCopied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            <button
              onClick={onPrint}
              className="w-full py-5 bg-[#151c27] text-white rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl shadow-black/10 active:scale-95 flex items-center justify-center gap-3"
            >
              <Printer size={20} /> Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
