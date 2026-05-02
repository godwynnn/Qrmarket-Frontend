import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { LayoutDashboard, Store, Package, QrCode, Settings, X } from 'lucide-react';
import clsx from 'clsx';

const MENU_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Stores', path: '/dashboard/stores', icon: Store },
  { name: 'Products', path: '/dashboard/products', icon: Package },
  { name: 'QR Generator', path: '/dashboard/qr-generator', icon: QrCode },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const router = useRouter();

  return (
    <aside className={clsx(
      "w-72 md:w-64 bg-white border-r border-[#e2e8f8] flex flex-col fixed inset-y-0 left-0 z-30 transform transition-transform duration-300 ease-in-out md:sticky md:top-0 md:h-screen md:translate-x-0 md:flex md:shrink-0",
      isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
    )}>

      <div className="h-16 flex items-center justify-between px-6 md:px-8 border-b border-[#e2e8f8]">
        <h1 className="text-xl font-bold tracking-tight text-[#006c49]">QRMarket</h1>

        <button 
          className="md:hidden p-2 text-[#99a69e] hover:text-[#151c27] transition-colors"
          onClick={() => setIsOpen(false)}
        >
          <X size={20} />
        </button>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        <p className="px-4 text-xs font-semibold text-[#99a69e] uppercase tracking-wider mb-4">Menu</p>
        <nav className="space-y-1">
          {MENU_ITEMS.map((item) => {
            const isActive = router.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.path} 
                onClick={() => setIsOpen(false)}
                className={clsx(
                  "flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-[#e7eefe] text-[#006c49]" 
                    : "text-[#55615a] hover:bg-[#f0f3ff] hover:text-[#10B981]"
                )}
              >
                <Icon size={18} className="mr-3" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
