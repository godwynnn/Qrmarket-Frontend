import React, { useState, useMemo } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import {
  Store,
  MapPin,
  Phone,
  Globe,
  Mail,
  Image as ImageIcon,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Circle,
  Map as MapIcon,
  ShieldCheck,
  Plus,
  MessageCircle
} from 'lucide-react';



const CATEGORIES = ['Restaurant', 'Cafe', 'Bar', 'Bakery', 'Supermarket', 'Pharmacy', 'Other'];

export default function AddStore() {
  const router = useRouter();
  const { accessToken } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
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
  const [logo, setLogo] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e, type) => {
    if (type === 'logo') setLogo(e.target.files[0]);
    if (type === 'cover_image') setCoverImage(e.target.files[0]);
  };

  // Progress logic: checklist items
  const checklist = useMemo(() => [
    { label: 'Store Name & Category', completed: !!(formData.name && formData.category) },
    { 
      label: 'Contact Information', 
      completed: !!(formData.email && formData.phone && (!useWhatsapp || whatsappNumber.trim())) 
    },
    { label: 'Address Verification', completed: !!(formData.address && formData.city_region) },
    { label: 'Branding Assets', completed: !!(logo && coverImage) },
  ], [formData, logo, coverImage, useWhatsapp, whatsappNumber]);

  const completedCount = checklist.filter(item => item.completed).length;

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError('');

    if (useWhatsapp && !whatsappNumber.trim()) {
      setError('WhatsApp contact is required when WhatsApp notifications are enabled.');
      setIsLoading(false);
      return;
    }

    const submitData = new FormData();
    const finalWhatsapp = useWhatsapp 
      ? `${countryCode}${whatsappNumber.replace(/\D/g, '').replace(/^0+/, '')}`
      : '';

    const finalFormData = {
      ...formData,
      whatsapp: finalWhatsapp
    };

    Object.keys(finalFormData).forEach(key => submitData.append(key, finalFormData[key]));
    if (logo) submitData.append('logo', logo);
    if (coverImage) submitData.append('cover_image', coverImage);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    try {
      const response = await fetch(`${API_URL}/api/stores/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: submitData
      });


      if (response.ok) {
        const data = await response.json();
        router.push(`/dashboard/stores/${data.id}`);
      } else {
        const data = await response.json();
        if (data.name && Array.isArray(data.name)) {
          setError(data.name[0]);
        } else {
          setError(data.detail || 'Failed to create store. Please check your inputs.');
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Launch Your Location | Qr Market</title>
      </Head>

      <div className="max-w-[1400px] mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-12 h-12 flex items-center justify-center bg-white rounded-2xl shadow-sm border border-zinc-100 hover:shadow-md transition-all text-zinc-400 hover:text-emerald-600"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-4xl font-black text-[#151c27] tracking-tighter">Launch Your Location</h1>
              <p className="text-zinc-500 font-medium mt-1">Register your new outlet to start generating QR menus</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          {/* Left Column: Form Details */}
          <div className="xl:col-span-8 space-y-8">

            {/* Section: Basic Details */}
            <form className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-10 space-y-10">
              {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-semibold border border-red-100 italic">
                  {error}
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
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Qr Market Oasis"
                    className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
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
                      value={formData.email}
                      onChange={handleChange}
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
                      value={formData.phone}
                      onChange={handleChange}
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
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 resize-none shadow-sm shadow-zinc-100/50"
                  placeholder="Tell us about your theme, cuisine and specialities..."
                />
              </div>
            </form>

            {/* Section: Location Details */}
            <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-10 space-y-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <MapPin size={20} />
                  </div>
                  <h3 className="text-xl font-bold text-[#151c27]">Physical Location</h3>
                </div>
                {(formData.address && formData.city_region) && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100 animate-in zoom-in duration-300">
                    <ShieldCheck size={14} />
                    Location Verified
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">Street Address</label>
                    <input
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Search for your location..."
                      className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black uppercase tracking-widest text-zinc-500 ml-1">City / State</label>
                    <input
                      name="city_region"
                      value={formData.city_region}
                      onChange={handleChange}
                      placeholder="e.g. Lagos, Nigeria"
                      className="w-full px-6 py-4 bg-white border border-zinc-200/80 hover:border-zinc-300 focus:border-emerald-600 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-[#151c27] placeholder:text-zinc-400 shadow-sm shadow-zinc-100/50"
                    />
                  </div>
                </div>

                {/* Map Illustration Placeholder */}
                <div className="relative h-full min-h-[220px] bg-[#f8fafc] rounded-3xl border border-zinc-100 overflow-hidden group">
                  <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <svg width="100%" height="100%">
                      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#64748b" strokeWidth="0.5" />
                      </pattern>
                      <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center animate-ping absolute"></div>
                    <MapIcon className="text-blue-600/30 w-12 h-12" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-xl"></div>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 bg-white/80 backdrop-blur-md p-3 rounded-2xl border border-zinc-200/50 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] font-bold text-zinc-500 text-center w-full">Integrated Map Verification Active</span>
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
                  <ImageIcon size={20} />
                </div>
                <h3 className="text-xl font-bold text-[#151c27]">Visual Identity</h3>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">Store Logo (512x512)</label>
                  <div className="relative group w-32 h-32">
                    <div className="w-full h-full rounded-3xl bg-zinc-50 border-2 border-dashed border-zinc-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-emerald-400 group-hover:bg-emerald-50/20">
                      {logo ? (
                        <img src={URL.createObjectURL(logo)} className="w-full h-full object-cover" alt="Logo preview" />
                      ) : (
                        <div className="text-zinc-300 flex flex-col items-center">
                          <Plus size={32} />
                          <span className="text-[9px] font-bold">Upload</span>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      onChange={(e) => handleFileChange(e, 'logo')}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      accept="image/*"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">Cover Header (16:9)</label>
                  <div className="relative group w-full h-40">
                    <div className="w-full h-full rounded-3xl bg-zinc-50 border-2 border-dashed border-zinc-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-emerald-400 group-hover:bg-emerald-50/20">
                      {coverImage ? (
                        <img src={URL.createObjectURL(coverImage)} className="w-full h-full object-cover" alt="Cover preview" />
                      ) : (
                        <div className="text-center space-y-1">
                          <Plus className="text-zinc-300 mx-auto" size={32} />
                          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest px-4">Drag Your Banner Here</p>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      onChange={(e) => handleFileChange(e, 'cover_image')}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      accept="image/*"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Registration Progress Widget */}
            <div className="bg-[#151c27] rounded-[40px] p-10 text-white space-y-10 shadow-[0px_20px_50px_rgba(5,150,105,0.15)] relative overflow-hidden group sticky top-28">
              <div className="relative z-10 space-y-8">
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-black uppercase tracking-[0.2em] text-emerald-400">
                    <span>Readiness</span>
                    <span>{completedCount} / {checklist.length}</span>
                  </div>
                  <div className="h-4 bg-white/5 rounded-full overflow-hidden p-1 border border-white/5 flex items-center">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${(completedCount / checklist.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-5">
                  {checklist.map((item, i) => (
                    <div key={i} className={`flex items-center gap-4 transition-all duration-500 ${item.completed ? 'opacity-100' : 'opacity-30'}`}>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${item.completed ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-white/10'}`}>
                        {item.completed ? <CheckCircle2 size={14} className="text-white" /> : <Circle size={14} className="text-white/40" />}
                      </div>
                      <span className="text-sm font-bold tracking-tight">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <button
                    onClick={handleSubmit}
                    disabled={isLoading || completedCount < 3}
                    className="w-full py-5 bg-emerald-600 text-white rounded-[24px] font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-600/20 active:scale-95 disabled:opacity-30 disabled:bg-white/5 disabled:cursor-not-allowed group overflow-hidden relative"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="animate-spin w-5 h-5" />
                        Indexing...
                      </>
                    ) : (
                      <>
                        Create Store
                        <ArrowLeft className="rotate-180 group-hover:translate-x-2 transition-transform" size={18} />
                      </>
                    )}
                  </button>
                  <p className="text-[10px] text-zinc-500 text-center font-bold uppercase tracking-widest italic">
                    Verify all fields before creating
                  </p>
                </div>
              </div>

              {/* Decorative glow */}
              <div className="absolute -right-20 -bottom-20 w-72 h-72 bg-emerald-400/10 rounded-full blur-[80px] group-hover:bg-emerald-400/20 transition-all duration-700"></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
