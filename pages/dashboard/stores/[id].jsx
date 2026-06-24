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
  ChevronRight,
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
  Printer,
  Trash2,
  Loader2
} from 'lucide-react';
import Link from 'next/link';

import { QRCodeSVG } from 'qrcode.react';

const DUMMY_NOTIFICATION_AUDIO = "/assets/beep.mp3";

const CATEGORIES = ['Restaurant', 'Cafe', 'Bar', 'Bakery', 'Supermarket', 'Pharmacy', 'Other'];

export default function StoreDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { accessToken } = useSelector((state) => state.auth);
  const [store, setStore] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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
  const [isManageExtrasOpen, setIsManageExtrasOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [draftExtras, setDraftExtras] = useState([]);
  const [newExtraName, setNewExtraName] = useState('');
  const [newExtraPrice, setNewExtraPrice] = useState('');
  const [newExtraQuantity, setNewExtraQuantity] = useState('10');
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [isSubmittingEditProduct, setIsSubmittingEditProduct] = useState(false);
  const [editProductForm, setEditProductForm] = useState({
    name: '',
    price: '',
    category: 'General',
    description: '',
    is_available: true,
    image: null,
    imagePreview: null
  });
  const [editProductExtras, setEditProductExtras] = useState([]);
  const [editNewExtraName, setEditNewExtraName] = useState('');
  const [editNewExtraPrice, setEditNewExtraPrice] = useState('');
  const [editNewExtraQuantity, setEditNewExtraQuantity] = useState('10');
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const [baseUrl, setBaseUrl] = useState('');

  // States for Editing Store Details
  const [editStoreForm, setEditStoreForm] = useState({
    name: '',
    category: '',
    description: '',
    address: '',
    city_region: '',
    phone: '',
    email: '',
    instagram: '',
    whatsapp: '',
    currency: 'NGN',
    order_mode: 'Web Order'
  });
  const [editStoreLogo, setEditStoreLogo] = useState(null);
  const [editStoreLogoPreview, setEditStoreLogoPreview] = useState(null);
  const [editStoreCover, setEditStoreCover] = useState(null);
  const [editStoreCoverPreview, setEditStoreCoverPreview] = useState(null);
  const [isSavingStore, setIsSavingStore] = useState(false);
  const [editStoreError, setEditStoreError] = useState('');
  const [isEditStoreModalOpen, setIsEditStoreModalOpen] = useState(false);

  // WhatsApp states for Edit form
  const [useWhatsapp, setUseWhatsapp] = useState(false);
  const [countryCode, setCountryCode] = useState('+234');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const countryOptions = [
    { code: '+234', flag: '🇳🇬', name: 'Nigeria' },
    { code: '+1', flag: '🇺🇸', name: 'US/Canada' },
    { code: '+44', flag: '🇬🇧', name: 'United Kingdom' },
    { code: '+254', flag: '🇰🇪', name: 'Kenya' },
    { code: '+27', flag: '🇿🇦', name: 'South Africa' },
    { code: '+233', flag: '🇬🇭', name: 'Ghana' },
    { code: '+971', flag: '🇦🇪', name: 'UAE' },
    { code: '+91', flag: '🇮🇳', name: 'India' },
  ];

  const selectedCountry = countryOptions.find(c => c.code === countryCode) || countryOptions[0];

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

  const fetchOrders = async () => {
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

  const handleUpdateGroupStatus = async (group, newStatus) => {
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
    return Object.values(groups).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  };

  useEffect(() => {
    if (id && accessToken) {
      fetchStore();
    }
  }, [id, accessToken]);

  useEffect(() => {
    if (id && accessToken && activeTab === 'orders') {
      fetchOrders();
    }
  }, [id, accessToken, activeTab]);

  useEffect(() => {
    if (store) {
      setEditStoreForm({
        name: store.name || '',
        category: store.category || '',
        description: store.description || '',
        address: store.address || '',
        city_region: store.city_region || '',
        phone: store.phone || '',
        email: store.email || '',
        instagram: store.instagram || '',
        whatsapp: store.whatsapp || '',
        currency: store.currency || 'NGN',
        order_mode: store.order_mode || 'Web Order'
      });
      setEditStoreLogoPreview(store.logo || null);
      setEditStoreCoverPreview(store.cover_image || null);
      setEditStoreLogo(null);
      setEditStoreCover(null);
      
      if (store.whatsapp) {
        const foundOption = countryOptions.find(opt => store.whatsapp.startsWith(opt.code));
        const code = foundOption ? foundOption.code : '+234';
        setCountryCode(code);
        setWhatsappNumber(store.whatsapp.replace(code, ''));
        setUseWhatsapp(true);
      } else {
        setUseWhatsapp(false);
        setCountryCode('+234');
        setWhatsappNumber('');
      }
    }
  }, [store]);

  useEffect(() => {
    if (router.query.tab) {
      setActiveTab(router.query.tab);
    }
  }, [router.query.tab]);

  useEffect(() => {
    const handleNewOrder = (e) => {
      fetchOrders();
    };
    window.addEventListener('new-order-received', handleNewOrder);
    return () => window.removeEventListener('new-order-received', handleNewOrder);
  }, []);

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

  const handleUpdateStore = async (e) => {
    if (e) e.preventDefault();
    setIsSavingStore(true);
    setEditStoreError('');

    if (useWhatsapp && !whatsappNumber.trim()) {
      setEditStoreError('WhatsApp contact is required when WhatsApp notifications are enabled.');
      setIsSavingStore(false);
      return;
    }

    const submitData = new FormData();
    
    // Construct final whatsapp string
    const finalWhatsapp = useWhatsapp 
      ? `${countryCode}${whatsappNumber.replace(/\D/g, '').replace(/^0+/, '')}`
      : '';
      
    const finalFormData = {
      ...editStoreForm,
      whatsapp: finalWhatsapp
    };

    Object.keys(finalFormData).forEach(key => {
      submitData.append(key, finalFormData[key]);
    });
    
    if (editStoreLogo instanceof File) {
      submitData.append('logo', editStoreLogo);
    }
    if (editStoreCover instanceof File) {
      submitData.append('cover_image', editStoreCover);
    }

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/${id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: submitData
      });

      if (response.ok) {
        const data = await response.json();
        setStore(data);
        alert('Store details updated successfully!');
        setIsEditStoreModalOpen(false);
      } else {
        const data = await response.json();
        if (data.name && Array.isArray(data.name)) {
          setEditStoreError(data.name[0]);
        } else {
          setEditStoreError(data.detail || 'Failed to update store details.');
        }
      }
    } catch (err) {
      setEditStoreError('An error occurred. Please try again.');
    } finally {
      setIsSavingStore(false);
    }
  };

  // State variables moved to top of component
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setBaseUrl(window.location.origin);
    }
  }, []);

  const getStoreUrl = (storeData) => {
    if (!storeData || !baseUrl) return '';
    const slug = storeData?.id || storeData.slug;
    return `${baseUrl}/s/${slug}`;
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
        console.log('ok')
        const newProduct = await res.json();
        let savedExtras = [];
        if (draftExtras.length > 0) {
          try {
            const response = await fetch(`${API_URL}/api/stores/products/${newProduct.id}/extras/`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(draftExtras.map(extra => ({
                name: extra.name,
                price: parseFloat(extra.price),
                quantity: parseInt(extra.quantity) || 0,
                is_available: true
              })))
            });
            if (response.ok) {
              savedExtras = await response.json();
            } else {
              const errBody = await response.text();
              console.error('[DEBUG] Failed to save product extras. Status:', response.status, 'Body:', errBody);
            }
          } catch (extraErr) {
            console.error('Error saving product extras:', extraErr);
          }
        }

        const finalProduct = {
          ...newProduct,
          sub_items: savedExtras
        };

        setStore({
          ...store,
          products: [finalProduct, ...(store.products || [])]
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
        setDraftExtras([]);
        setNewExtraName('');
        setNewExtraPrice('');
      }
    } catch (err) {
      console.error('Error adding product:', err);
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const res = await fetch(`${API_URL}/api/stores/products/${productId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        }
      });
      if (res.ok) {
        setStore({
          ...store,
          products: store.products.filter(p => p.id !== productId)
        });
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    if (!editProductForm.name || !editProductForm.price) return;

    setIsSubmittingEditProduct(true);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const formData = new FormData();
    formData.append('name', editProductForm.name);
    formData.append('price', editProductForm.price);
    formData.append('category', editProductForm.category);
    formData.append('description', editProductForm.description);
    formData.append('is_available', editProductForm.is_available);
    if (editProductForm.image) {
      formData.append('image', editProductForm.image);
    }

    try {
      const res = await fetch(`${API_URL}/api/stores/products/${selectedProduct.id}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData
      });

      if (res.ok) {
        const updatedProduct = await res.json();

        let savedExtras = [];
        try {
          const response = await fetch(`${API_URL}/api/stores/products/${selectedProduct.id}/extras/`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(editProductExtras.map(extra => ({
              id: extra.id,
              name: extra.name,
              price: parseFloat(extra.price),
              quantity: parseInt(extra.quantity) || 0,
              is_available: extra.is_available ?? true
            })))
          });
          if (response.ok) {
            savedExtras = await response.json();
          } else {
            const errBody = await response.text();
            console.error('[DEBUG] Failed to update sub items. Status:', response.status, 'Body:', errBody);
            savedExtras = editProductExtras;
          }
        } catch (extraErr) {
          console.error('Error updating sub items:', extraErr);
          savedExtras = editProductExtras;
        }

        const finalProduct = {
          ...updatedProduct,
          sub_items: savedExtras
        };

        setStore({
          ...store,
          products: store.products.map(p => p.id === finalProduct.id ? finalProduct : p)
        });
        setIsEditProductModalOpen(false);
        setSelectedProduct(null);
        setEditProductExtras([]);
        setEditNewExtraName('');
        setEditNewExtraPrice('');
      }
    } catch (err) {
      console.error('Error updating product:', err);
    } finally {
      setIsSubmittingEditProduct(false);
    }
  };

  const handleAddExtraInEdit = () => {
    if (!editNewExtraName || !editNewExtraPrice) return;
    const newExtra = {
      id: `temp_${Date.now()}`,
      name: editNewExtraName,
      price: parseFloat(editNewExtraPrice),
      quantity: parseInt(editNewExtraQuantity) || 0,
      is_available: true
    };
    setEditProductExtras([...editProductExtras, newExtra]);
    setEditNewExtraName('');
    setEditNewExtraPrice('');
    setEditNewExtraQuantity('10');
  };

  const handleDeleteExtraInEdit = (extra) => {
    setEditProductExtras(editProductExtras.filter(item => item.id !== extra.id));
  };

  const handleToggleExtraAvailabilityInEdit = (item) => {
    setEditProductExtras(editProductExtras.map(ex =>
      ex.id === item.id ? { ...ex, is_available: !ex.is_available } : ex
    ));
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

      {isManageExtrasOpen && selectedProduct && (
        <ManageExtrasModal
          isOpen={isManageExtrasOpen}
          onClose={() => {
            setIsManageExtrasOpen(false);
            setSelectedProduct(null);
          }}
          product={selectedProduct}
          storeCurrency={store.currency}
          accessToken={accessToken}
          onExtrasUpdated={(updatedProduct) => {
            setStore({
              ...store,
              products: store.products.map(p => p.id === updatedProduct.id ? updatedProduct : p)
            });
            setSelectedProduct(updatedProduct);
          }}
        />
      )}

      {isEditProductModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#151c27]/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-5xl h-[85vh] rounded-[48px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="px-12 py-10 flex items-center justify-between bg-zinc-50/50 border-b border-zinc-100">
              <div>
                <h3 className="text-3xl font-black text-emerald-900 tracking-tight leading-tight">Edit Product</h3>
                <p className="text-zinc-500 text-sm font-bold mt-1 tracking-widest uppercase opacity-60">Modify <span className="text-[#151c27]">{selectedProduct.name}</span></p>
              </div>
              <button
                onClick={() => {
                  setIsEditProductModalOpen(false);
                  setSelectedProduct(null);
                  setEditProductExtras([]);
                  setEditNewExtraName('');
                  setEditNewExtraPrice('');
                }}
                className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-zinc-400 hover:text-red-500 hover:shadow-xl transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleEditProduct} className="flex-grow overflow-y-auto p-12 custom-scrollbar">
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
                          value={editProductForm.name}
                          onChange={(e) => setEditProductForm({ ...editProductForm, name: e.target.value })}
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
                              value={editProductForm.price}
                              onChange={(e) => setEditProductForm({ ...editProductForm, price: Math.max(0, e.target.value) })}
                              className="w-full pl-12 pr-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-[#151c27]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1 mb-2 block">Category</label>
                          <select
                            value={editProductForm.category}
                            onChange={(e) => setEditProductForm({ ...editProductForm, category: e.target.value })}
                            className="w-full px-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-[#151c27] appearance-none cursor-pointer"
                          >
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1 mb-2 block">Description</label>
                        <textarea
                          value={editProductForm.description}
                          onChange={(e) => setEditProductForm({ ...editProductForm, description: e.target.value })}
                          rows={4}
                          className="w-full px-6 py-4 bg-zinc-50 border border-zinc-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-medium text-[#151c27] resize-none"
                        ></textarea>
                      </div>

                      <div className="flex items-center gap-3 pt-2">
                        <input
                          type="checkbox"
                          id="edit_is_available"
                          checked={editProductForm.is_available}
                          onChange={(e) => setEditProductForm({ ...editProductForm, is_available: e.target.checked })}
                          className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
                        />
                        <label htmlFor="edit_is_available" className="text-xs font-bold text-[#151c27] uppercase tracking-wider cursor-pointer">Available in Store</label>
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
                        onClick={() => document.getElementById('editProductImage').click()}
                        className="border-4 border-dashed border-zinc-100 rounded-[32px] p-12 text-center space-y-4 hover:border-emerald-200 transition-all group cursor-pointer bg-zinc-50/30"
                      >
                        <input
                          type="file"
                          id="editProductImage"
                          hidden
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setEditProductForm({
                                ...editProductForm,
                                image: file,
                                imagePreview: URL.createObjectURL(file)
                              });
                            }
                          }}
                        />
                        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-sm group-hover:scale-110 transition-transform">
                          <CloudUpload size={32} className="text-emerald-500" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-[#151c27]">Change product photo</p>
                          <p className="text-xs text-zinc-400 font-bold mt-1">PNG, JPG up to 10MB</p>
                        </div>
                        <button type="button" className="px-6 py-2.5 bg-white border border-zinc-100 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#151c27] hover:text-white transition-all">Browse Files</button>
                      </div>

                      {editProductForm.imagePreview && (
                        <div className="flex items-center gap-4">
                          <div className="w-24 h-24 rounded-2xl bg-zinc-100 overflow-hidden border border-zinc-200 relative group">
                            <img src={editProductForm.imagePreview} className="w-full h-full object-cover" alt="Product Preview" />
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setEditProductForm({ ...editProductForm, image: null, imagePreview: null }) }}
                              className="absolute inset-0 bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X size={20} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Sub Items / Extras Section */}
                  <section className="space-y-6 pt-6 border-t border-zinc-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                          <Plus size={16} />
                        </div>
                        <h4 className="text-lg font-black text-[#151c27]">Sub Items / Extras</h4>
                      </div>
                      <span className="text-[10px] font-black bg-zinc-100 px-2.5 py-1 rounded-full text-zinc-500 uppercase tracking-widest">
                        {editProductExtras.length} options
                      </span>
                    </div>

                    {/* Add extra form fields inline */}
                    <div className="flex items-end gap-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
                      <div className="flex-1 space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest block ml-0.5">Option Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Extra Cheese"
                          value={editNewExtraName}
                          onChange={(e) => setEditNewExtraName(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none text-xs font-medium text-[#151c27]"
                        />
                      </div>
                      <div className="w-[100px] space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest block ml-0.5">Price (₦)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={editNewExtraPrice}
                          onChange={(e) => setEditNewExtraPrice(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none text-xs font-medium text-[#151c27]"
                        />
                      </div>
                      <div className="w-[80px] space-y-1.5">
                        <label className="text-[9px] font-black text-zinc-400 uppercase tracking-widest block ml-0.5">Qty</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="10"
                          value={editNewExtraQuantity}
                          onChange={(e) => setEditNewExtraQuantity(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none text-xs font-medium text-[#151c27]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddExtraInEdit}
                        className="p-3 bg-[#151c27] text-white rounded-xl hover:bg-zinc-800 transition-colors flex items-center justify-center h-[38px] w-[38px]"
                        title="Add Option"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* List of sub items */}
                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                      {editProductExtras.map((extra) => (
                        <div key={extra.id} className="flex items-center justify-between p-3 bg-white border border-zinc-200 rounded-xl">
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-[#151c27]">{extra.name}</p>
                            <div className="flex items-center gap-2">
                              <p className="text-[10px] text-emerald-600 font-extrabold">
                                +{store.currency === 'NGN' || store.currency === 'USD' ? '₦' : store.currency}{Number(extra.price).toLocaleString()}
                              </p>
                              <span className="text-[10px] text-zinc-400 font-bold">
                                (Qty: {extra.quantity})
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleExtraAvailabilityInEdit(extra)}
                              className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-wider transition-colors border ${extra.is_available
                                ? 'bg-emerald-100 text-emerald-600 border-emerald-200 hover:bg-emerald-200'
                                : 'bg-zinc-200 text-zinc-500 border-zinc-300 hover:bg-zinc-300'
                                }`}
                            >
                              {extra.is_available ? 'Available' : 'Out'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExtraInEdit(extra)}
                              className="p-2.5 hover:bg-red-50 hover:text-red-500 text-zinc-400 rounded-xl border border-transparent hover:border-red-100 transition-all"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {editProductExtras.length === 0 && (
                        <p className="text-xs text-zinc-400 font-medium italic text-center py-4">No sub items configured for this product yet.</p>
                      )}
                    </div>
                  </section>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Clock size={16} />
                  <span className="text-xs font-bold uppercase tracking-widest font-mono">EDIT MODE</span>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditProductModalOpen(false);
                      setSelectedProduct(null);
                      setEditProductExtras([]);
                      setEditNewExtraName('');
                      setEditNewExtraPrice('');
                    }}
                    className="px-10 py-4 bg-white border border-zinc-100 rounded-2xl text-zinc-500 font-black text-xs uppercase tracking-widest hover:bg-zinc-100 transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingEditProduct}
                    className="px-12 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-wait"
                  >
                    {isSubmittingEditProduct ? 'Saving...' : 'Update Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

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
              <button 
                onClick={() => setIsEditStoreModalOpen(true)}
                className="absolute top-6 right-6 p-3 bg-white/20 backdrop-blur-md text-white rounded-2xl border border-white/30 hover:bg-white hover:text-[#151c27] transition-all shadow-xl"
              >
                <Edit size={20} />
              </button>
              <div className="absolute bottom-6 left-10">
                <div className="w-28 h-28 rounded-[28px] bg-white p-2 shadow-2xl border border-white relative group/logo overflow-hidden">
                  <img
                    src={store.logo || 'https://images.unsplash.com/photo-1514846326710-096e4a8035e0?auto=format&fit=crop&q=80&w=500'}
                    alt="Logo"
                    className="w-full h-full object-cover rounded-[20px]"
                  />
                  <div 
                    onClick={() => setIsEditStoreModalOpen(true)}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover/logo:opacity-100 transition-opacity flex items-center justify-center rounded-[20px] cursor-pointer"
                  >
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
                {baseUrl ? (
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
            onClick={() => {
              setDraftExtras([]);
              setNewExtraName('');
              setNewExtraPrice('');
              setIsAddProductModalOpen(true);
            }}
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
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedProduct(product);
                                setIsManageExtrasOpen(true);
                              }}
                              className="w-6 h-6 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:bg-[#151c27] hover:text-white transition-all group/btn"
                              title="Manage Extras"
                            >
                              <Plus size={12} className="group-hover/btn:rotate-90 transition-transform" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedProduct(product);
                                setEditProductExtras(product.sub_items || []);
                                setEditProductForm({
                                  name: product.name,
                                  price: product.price,
                                  category: product.category || 'General',
                                  description: product.description || '',
                                  is_available: product.is_available,
                                  image: null,
                                  imagePreview: product.image
                                });
                                setIsEditProductModalOpen(true);
                              }}
                              className="w-6 h-6 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:bg-emerald-50 hover:text-emerald-600 transition-all border border-zinc-150 hover:border-emerald-150"
                              title="Edit Product"
                            >
                              <Edit size={12} />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
                                  handleDeleteProduct(product.id);
                                }
                              }}
                              className="w-6 h-6 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:bg-red-50 hover:text-red-500 transition-all border border-zinc-150 hover:border-red-150"
                              title="Delete Product"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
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
            <div className="space-y-6">
              {isLoadingOrders ? (
                <div className="flex items-center justify-center p-20">
                  <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {getGroupedOrders().slice(0, 4).map((group) => {
                      const groupTotal = group.items.reduce((sum, item) => {
                        return sum + parseFloat(item.amount || 0);
                      }, 0);

                    return (
                      <div key={group.order_group_id} className="bg-white rounded-3xl border border-zinc-150 p-6 flex flex-col justify-between hover:shadow-lg transition-all space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h4 className="text-base font-black text-[#151c27]">{group.customer_name}</h4>
                              <p className="text-[10px] text-zinc-400 font-bold mt-0.5">{new Date(group.created_at).toLocaleString()}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {group.table_number && (
                                <span className="px-2.5 py-1 bg-zinc-100 border border-zinc-200 text-zinc-650 rounded-lg text-[9px] font-black uppercase tracking-wider">
                                  {group.table_number}
                                </span>
                              )}
                              <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${group.status === 'completed'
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
                                    <span className="text-xs font-black text-emerald-650">{item.quantity}x</span>
                                    <span className="text-xs font-bold text-zinc-800">{item.product_details?.name || 'Product'}</span>
                                  </div>
                                  {item.extras && item.extras.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pl-5">
                                      {item.extras.map((ex, idx) => (
                                        <span key={idx} className="text-[9px] text-[#006747] font-extrabold bg-[#e6f4ea]/40 px-2 py-0.5 rounded-full border border-emerald-100">
                                          {ex.selectedQty}x {ex.name} (+₦{(ex.price * ex.selectedQty).toLocaleString()})
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <span className="text-xs font-black text-zinc-900">
                                  ₦{parseFloat(item.amount || 0).toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-[9px] text-zinc-400 font-black uppercase tracking-wider">Total Value</p>
                            <p className="text-base font-black text-emerald-600">₦{groupTotal.toLocaleString()}</p>
                          </div>

                          {group.status === 'pending' && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleUpdateGroupStatus(group, 'cancelled')}
                                className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-zinc-400 hover:text-red-500 border border-zinc-200 hover:border-red-250 rounded-xl bg-white hover:bg-red-50/20 active:scale-95 transition-all"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleUpdateGroupStatus(group, 'completed')}
                                className="px-4 py-2 text-[10px] font-black uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md active:scale-95 transition-all"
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
                  {getGroupedOrders().length > 4 && (
                    <div className="flex justify-center pt-4">
                      <button
                        onClick={() => router.push(`/dashboard/stores/${id}/orders`)}
                        className="px-8 py-3 bg-zinc-50 border border-zinc-200 text-[#151c27] hover:bg-zinc-100 rounded-2xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 flex items-center gap-2 group"
                      >
                        See more
                        <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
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

                      <div className="pt-6 border-t border-zinc-100 space-y-4">
                        <div className="flex items-center gap-2">
                          <Plus size={16} className="text-emerald-600" />
                          <h5 className="text-xs font-black text-[#151c27] uppercase tracking-wider">Add Options / Extras (Optional)</h5>
                        </div>

                        {/* List of draft extras */}
                        {draftExtras.length > 0 && (
                          <div className="space-y-2 max-h-[150px] overflow-y-auto pr-1">
                            {draftExtras.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-zinc-50 border border-zinc-100 rounded-xl">
                                <div>
                                  <span className="text-xs font-bold text-zinc-700">{item.name}</span>
                                  <span className="text-[10px] text-emerald-600 font-extrabold ml-2">
                                    +{store.currency === 'NGN' || store.currency === 'USD' ? '₦' : store.currency}{Number(item.price).toLocaleString()}
                                  </span>
                                  <span className="text-[10px] text-zinc-400 font-bold ml-2">
                                    (Qty: {item.quantity})
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setDraftExtras(draftExtras.filter((_, i) => i !== idx))}
                                  className="text-zinc-400 hover:text-red-500 transition-colors"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Inputs to add new extra */}
                        <div className="flex gap-2">
                          <div className="flex-grow">
                            <input
                              type="text"
                              placeholder="Option Name (e.g. Extra Cheese)"
                              value={newExtraName}
                              onChange={(e) => setNewExtraName(e.target.value)}
                              className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 outline-none text-xs font-medium text-[#151c27]"
                            />
                          </div>
                          <div className="w-[100px] relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs font-bold">₦</span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={newExtraPrice}
                              onChange={(e) => setNewExtraPrice(e.target.value)}
                              className="w-full pl-6 pr-3 py-2.5 bg-zinc-50 border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 outline-none text-xs font-medium text-[#151c27]"
                            />
                          </div>
                          <div className="w-[80px]">
                            <input
                              type="number"
                              min="0"
                              placeholder="10"
                              value={newExtraQuantity}
                              onChange={(e) => setNewExtraQuantity(e.target.value)}
                              className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 outline-none text-xs font-medium text-[#151c27]"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (!newExtraName || newExtraPrice === '') return;
                              setDraftExtras([...draftExtras, {
                                name: newExtraName,
                                price: parseFloat(newExtraPrice) || 0,
                                quantity: parseInt(newExtraQuantity) || 0
                              }]);
                              setNewExtraName('');
                              setNewExtraPrice('');
                              setNewExtraQuantity('10');
                            }}
                            className="px-4 py-2.5 bg-[#151c27] text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 flex items-center justify-center gap-1.5"
                          >
                            Add
                          </button>
                        </div>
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

      {isEditStoreModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#151c27]/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-5xl h-[85vh] rounded-[48px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
            <div className="px-12 py-10 flex items-center justify-between bg-zinc-50/50 border-b border-zinc-100">
              <div>
                <h3 className="text-3xl font-black text-emerald-900 tracking-tight leading-tight">Edit Location Settings</h3>
                <p className="text-zinc-500 text-sm font-bold mt-1 tracking-widest uppercase opacity-60">Store &gt; Settings</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditStoreModalOpen(false);
                  setEditStoreError('');
                }}
                className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-zinc-400 hover:text-red-500 hover:shadow-xl transition-all active:scale-90"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-12 custom-scrollbar">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                {/* Left Column: Form Details */}
                <div className="xl:col-span-8 space-y-8">
                  {/* Card: Basic Details */}
                  <form onSubmit={handleUpdateStore} className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-10 space-y-10">
                    {editStoreError && (
                      <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-semibold border border-red-100 italic">
                        {editStoreError}
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <Store size={20} />
                      </div>
                      <h3 className="text-xl font-bold text-[#151c27]">Basic Store Details</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Store Name *</label>
                        <input
                          name="name"
                          required
                          value={editStoreForm.name}
                          onChange={(e) => setEditStoreForm({ ...editStoreForm, name: e.target.value })}
                          placeholder="e.g. Qr Market Oasis"
                          className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Category</label>
                        <select
                          name="category"
                          value={editStoreForm.category}
                          onChange={(e) => setEditStoreForm({ ...editStoreForm, category: e.target.value })}
                          className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] cursor-pointer shadow-sm shadow-zinc-100/50"
                        >
                          <option value="">Select Category</option>
                          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Business Email</label>
                        <div className="relative">
                          <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                          <input
                            name="email"
                            value={editStoreForm.email}
                            onChange={(e) => setEditStoreForm({ ...editStoreForm, email: e.target.value })}
                            placeholder="hello@Qr Market.com"
                            className="w-full pl-14 pr-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                          <input
                            name="phone"
                            value={editStoreForm.phone}
                            onChange={(e) => setEditStoreForm({ ...editStoreForm, phone: e.target.value })}
                            placeholder="+234"
                            className="w-full pl-14 pr-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* WhatsApp Toggle & Contact Details */}
                    <div className="pt-6 border-t border-zinc-100 space-y-6">
                      <div className="flex items-center justify-between bg-zinc-50 p-6 rounded-[24px] border border-zinc-100">
                        <div className="space-y-1">
                          <h4 className="text-sm font-black text-[#151c27] uppercase tracking-wide flex items-center gap-2">
                            <MessageCircle className="text-emerald-600" size={18} />
                            WhatsApp Order Notifications
                          </h4>
                          <p className="text-xs text-zinc-500 font-medium">Link your WhatsApp contact for receiving instant order notifications</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setUseWhatsapp(!useWhatsapp)}
                          className={`w-14 h-8 flex items-center rounded-full p-1 transition-all duration-300 ${
                            useWhatsapp ? 'bg-[#006747]' : 'bg-zinc-200'
                          }`}
                        >
                          <div
                            className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${
                              useWhatsapp ? 'translate-x-6' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      {useWhatsapp && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-top-2 duration-300 relative">
                          {/* Custom Country Code Dropdown */}
                          <div className="space-y-2 relative">
                            <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Country Code</label>
                            <button
                              type="button"
                              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                              className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-600 outline-none transition-all font-bold text-[#151c27] flex items-center justify-between text-left shadow-sm shadow-zinc-100/50"
                            >
                              <span className="flex items-center gap-2">
                                <span className="text-lg">{selectedCountry.flag}</span>
                                <span>{selectedCountry.code}</span>
                              </span>
                              <span className="text-zinc-400 text-[10px]">▼</span>
                            </button>

                            {isDropdownOpen && (
                              <>
                                <div 
                                  className="fixed inset-0 z-10" 
                                  onClick={() => setIsDropdownOpen(false)}
                                />
                                <div className="absolute left-0 right-0 mt-2 bg-white border border-zinc-150 rounded-2xl shadow-xl z-20 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-1 duration-200">
                                  {countryOptions.map((country) => (
                                    <button
                                      key={country.code}
                                      type="button"
                                      onClick={() => {
                                        setCountryCode(country.code);
                                        setIsDropdownOpen(false);
                                      }}
                                      className="w-full px-6 py-3 hover:bg-zinc-50 text-left font-bold text-[#151c27] flex items-center gap-3 transition-colors first:rounded-t-2xl last:rounded-b-2xl border-b border-zinc-50 last:border-b-0"
                                    >
                                      <span className="text-lg">{country.flag}</span>
                                      <span className="text-zinc-550 text-xs font-mono w-10">{country.code}</span>
                                      <span className="text-sm font-medium">{country.name}</span>
                                    </button>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>

                          {/* WhatsApp Number Input */}
                          <div className="md:col-span-2 space-y-2">
                            <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">WhatsApp Number *</label>
                            <div className="relative">
                              <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                              <input
                                type="tel"
                                required={useWhatsapp}
                                value={whatsappNumber}
                                onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, ''))}
                                placeholder="e.g. 8031234567"
                                className="w-full pl-14 pr-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Story & Atmosphere</label>
                      <textarea
                        name="description"
                        value={editStoreForm.description}
                        onChange={(e) => setEditStoreForm({ ...editStoreForm, description: e.target.value })}
                        rows="4"
                        className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 resize-none shadow-sm shadow-zinc-100/50"
                        placeholder="Tell us about your theme, cuisine and specialities..."
                      />
                    </div>
                  </form>

                  {/* Section: Location Details */}
                  <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-10 space-y-10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                        <MapPin size={20} />
                      </div>
                      <h3 className="text-xl font-bold text-[#151c27]">Physical Location</h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                      <div className="space-y-8">
                        <div className="space-y-2">
                          <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Street Address</label>
                          <input
                            name="address"
                            value={editStoreForm.address}
                            onChange={(e) => setEditStoreForm({ ...editStoreForm, address: e.target.value })}
                            placeholder="Search for your location..."
                            className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">City / State</label>
                          <input
                            name="city_region"
                            value={editStoreForm.city_region}
                            onChange={(e) => setEditStoreForm({ ...editStoreForm, city_region: e.target.value })}
                            placeholder="e.g. Lagos, Nigeria"
                            className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                          />
                        </div>
                      </div>

                      {/* Map Illustration Placeholder */}
                      <div className="relative h-full min-h-[220px] bg-[#f8fafc] rounded-3xl border border-zinc-100 overflow-hidden group">
                        <div className="absolute inset-0 opacity-10 pointer-events-none">
                          <svg width="100%" height="100%">
                            <pattern id="edit-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#64748b" strokeWidth="0.5" />
                            </pattern>
                            <rect width="100%" height="100%" fill="url(#edit-grid)" />
                          </svg>
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center animate-ping absolute"></div>
                          <Globe className="text-blue-600/30 w-12 h-12" />
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-xl"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Branding & Status */}
                <div className="xl:col-span-4 space-y-8">
                  {/* Card: Brand Identity */}
                  <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-10 space-y-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                        <Image size={20} />
                      </div>
                      <h3 className="text-xl font-bold text-[#151c27]">Visual Identity</h3>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Store Logo (512x512)</label>
                        <div className="relative group w-32 h-32">
                          <div className="w-full h-full rounded-3xl bg-zinc-50 border-2 border-dashed border-zinc-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-emerald-400 group-hover:bg-emerald-50/20">
                            {editStoreLogoPreview ? (
                              <img src={editStoreLogoPreview} className="w-full h-full object-cover" alt="Logo preview" />
                            ) : (
                              <div className="text-zinc-300 flex flex-col items-center">
                                <Plus size={32} />
                                <span className="text-[9px] font-bold">Upload</span>
                              </div>
                            )}
                          </div>
                          <input
                            type="file"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                setEditStoreLogo(file);
                                setEditStoreLogoPreview(URL.createObjectURL(file));
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            accept="image/*"
                          />
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Cover Header (16:9)</label>
                        <div className="relative group w-full h-40">
                          <div className="w-full h-full rounded-3xl bg-zinc-50 border-2 border-dashed border-zinc-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-emerald-400 group-hover:bg-emerald-50/20">
                            {editStoreCoverPreview ? (
                              <img src={editStoreCoverPreview} className="w-full h-full object-cover" alt="Cover preview" />
                            ) : (
                              <div className="text-center space-y-1">
                                <Plus className="text-zinc-300 mx-auto" size={32} />
                                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest px-4">Drag Your Banner Here</p>
                              </div>
                            )}
                          </div>
                          <input
                            type="file"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                setEditStoreCover(file);
                                setEditStoreCoverPreview(URL.createObjectURL(file));
                              }
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            accept="image/*"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Save Changes Button Card */}
                  <div className="bg-[#151c27] rounded-[40px] p-10 text-white space-y-6 shadow-xl relative overflow-hidden group">
                    <div className="relative z-10 space-y-4">
                      <h4 className="text-sm font-black uppercase tracking-[0.2em] text-emerald-400">Save Changes</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed font-medium">Update your store profile, visual identity, and location details on Qr Market.</p>
                      
                      <div className="flex flex-col gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditStoreModalOpen(false);
                            setEditStoreError('');
                          }}
                          className="w-full py-4 bg-white/10 hover:bg-white/20 text-white border border-white/10 rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all active:scale-95"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleUpdateStore}
                          disabled={isSavingStore}
                          className="w-full py-5 bg-emerald-600 text-white rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-600/20 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          {isSavingStore ? (
                            <>
                              <Loader2 className="animate-spin w-5 h-5" />
                              Saving...
                            </>
                          ) : (
                            <>
                              Save Changes
                              <ArrowLeft className="rotate-180" size={18} />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    {/* Decorative glow */}
                    <div className="absolute -right-20 -bottom-20 w-72 h-72 bg-emerald-400/10 rounded-full blur-[80px] group-hover:bg-emerald-400/20 transition-all duration-700"></div>
                  </div>
                </div>
              </div>
            </div>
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

const ManageExtrasModal = ({ isOpen, onClose, product, storeCurrency, accessToken, onExtrasUpdated }) => {
  const [extras, setExtras] = useState(product.sub_items || []);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('10');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setExtras(product.sub_items || []);
  }, [product]);

  const handleAddExtra = (e) => {
    e.preventDefault();
    if (!name || !price) return;
    const newExtra = {
      id: `temp_${Date.now()}`,
      name,
      price: parseFloat(price),
      quantity: parseInt(qty) || 0,
      is_available: true
    };
    setExtras([...extras, newExtra]);
    setName('');
    setPrice('');
    setQty('10');
  };

  const handleDeleteExtra = (id) => {
    setExtras(extras.filter(item => item.id !== id));
  };

  const handleToggleAvailability = (item) => {
    setExtras(extras.map(ex =>
      ex.id === item.id ? { ...ex, is_available: !ex.is_available } : ex
    ));
  };

  const handleSaveExtras = async () => {
    console.log('ok')
    setIsSaving(true);
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const targetUrl = `${API_URL}/api/stores/products/${product.id}/extras/`;
    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(extras.map(extra => ({
          id: extra.id,
          name: extra.name,
          price: parseFloat(extra.price),
          quantity: parseInt(extra.quantity) || 0,
          is_available: extra.is_available ?? true
        })))
      });
      if (response.ok) {
        const savedExtras = await response.json();
        console.log('[DEBUG] Extras saved successfully:', savedExtras);
        onExtrasUpdated({
          ...product,
          sub_items: savedExtras
        });
        onClose();
      } else {
        const errBody = await response.text();
        console.error('[DEBUG] Failed to save extras. Status:', response.status, 'Body:', errBody);
      }
    } catch (err) {
      console.error('Failed to save extras:', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#151c27]/40 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-3xl h-[80vh] rounded-[48px] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-500">
        <div className="px-12 py-8 flex items-center justify-between bg-zinc-50/50 border-b border-zinc-100">
          <div>
            <h3 className="text-2xl font-black text-[#151c27] tracking-tight leading-tight">Manage Extras</h3>
            <p className="text-zinc-400 text-xs font-bold mt-1 tracking-widest uppercase opacity-60">Add custom choices for <span className="text-emerald-600 font-extrabold">{product.name}</span></p>
          </div>
          <button
            onClick={onClose}
            className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-zinc-400 hover:text-red-500 hover:shadow-xl transition-all active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-12 flex flex-col md:flex-row gap-8 custom-scrollbar">
          {/* Add New Option Form */}
          <div className="w-full md:w-[320px] bg-zinc-50/50 p-6 rounded-3xl border border-zinc-100 flex flex-col justify-between h-fit md:order-2">
            <h4 className="text-sm font-black text-[#151c27] uppercase tracking-wider mb-4">Add New Option</h4>
            <form onSubmit={handleAddExtra} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Option Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Extra Cheese"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-xs font-medium text-[#151c27]"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Extra Price</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 text-xs font-bold">₦</span>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full pl-8 pr-4 py-3 bg-white border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-xs font-medium text-[#151c27]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest block mb-1">Quantity</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="10"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-100 rounded-xl focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-xs font-medium text-[#151c27]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#151c27] text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-lg shadow-black/10 active:scale-95 flex items-center justify-center gap-2"
              >
                <Plus size={14} />
                Add Extra
              </button>
            </form>
          </div>

          {/* Current Extras List */}
          <div className="flex-1 space-y-4 md:order-1">
            <h4 className="text-sm font-black text-[#151c27] uppercase tracking-wider">Current Extras ({extras.length})</h4>
            {extras.length === 0 ? (
              <div className="bg-zinc-50 rounded-3xl p-8 text-center text-zinc-400 border border-dashed border-zinc-200">
                <p className="text-xs font-bold">No extras created for this item yet.</p>
                <p className="text-[10px] mt-1">Add items like toppings, sizes, or sides using the form above.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-2">
                {extras.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl border border-zinc-100 hover:shadow-md transition-all">
                    <div>
                      <p className="font-bold text-[#151c27] text-sm">{item.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs text-emerald-600 font-black">
                          +{storeCurrency === 'NGN' || storeCurrency === 'USD' ? '₦' : storeCurrency}{Number(item.price).toLocaleString()}
                        </p>
                        <span className="text-[10px] text-zinc-400 font-bold">
                          (Qty: {item.quantity})
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleAvailability(item)}
                        className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider transition-colors border ${item.is_available
                          ? 'bg-emerald-100 text-emerald-600 border-emerald-200 hover:bg-emerald-200'
                          : 'bg-zinc-200 text-zinc-500 border-zinc-300 hover:bg-zinc-300'
                          }`}
                      >
                        {item.is_available ? 'Available' : 'Out'}
                      </button>
                      <button
                        onClick={() => handleDeleteExtra(item.id)}
                        className="p-2.5 bg-white border border-zinc-100 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors shadow-sm"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-12 py-6 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-white border border-zinc-200 rounded-xl text-zinc-500 font-bold text-xs uppercase tracking-widest hover:bg-zinc-100 transition-all active:scale-95"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveExtras}
            disabled={isSaving}
            className="px-10 py-3 bg-emerald-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 active:scale-95 disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};
