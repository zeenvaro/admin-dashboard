'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdmin } from '@/context/AdminContext';
import { 
  LayoutDashboard, ShoppingBag, ShoppingCart, Users, Package, Settings, LogOut, 
  FileText, Star, Sparkles, TrendingUp, Layout, 
  Truck, CreditCard, ShieldCheck, Activity, Cpu
} from 'lucide-react';
import { motion } from 'framer-motion';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard', module: 'dashboard' },
  { icon: TrendingUp, label: 'Analytics', href: '/admin/analytics', module: 'analytics' },
  { icon: ShoppingBag, label: 'Orders', href: '/admin/orders', module: 'orders' },
  { icon: ShoppingCart, label: 'Abandoned Carts', href: '/admin/abandoned-carts', module: 'orders' },
  { icon: Package, label: 'Products', href: '/admin/products', module: 'products' },
  { icon: Sparkles, label: 'Bundles', href: '/admin/bundles', module: 'bundles' },
  { icon: Users, label: 'Customers', href: '/admin/customers', module: 'customers' },
  { icon: Star, label: 'Reviews', href: '/admin/reviews', module: 'reviews' },
  { icon: FileText, label: 'Blog', href: '/admin/blog', module: 'blog' },
  { icon: Layout, label: 'Content', href: '/admin/content', module: 'content' },
  { icon: Truck, label: 'Shipping', href: '/admin/shipping', module: 'shipping' },
  { icon: CreditCard, label: 'Payments', href: '/admin/payments', module: 'payments' },
  { icon: ShieldCheck, label: 'Admin Users', href: '/admin/users', module: 'users' },
  { icon: Activity, label: 'System Logs', href: '/admin/system/logs', module: 'users' },
  { icon: Cpu, label: 'Automations', href: '/admin/automations', module: 'settings' },
  { icon: Settings, label: 'Settings', href: '/admin/settings', module: 'settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { hasPermission, logout, profile } = useAdmin();

  const filteredItems = menuItems.filter(item => hasPermission(item.module, 'view'));

  return (
    <aside className="hidden lg:flex w-72 flex-col bg-white border-r border-gray-100/80 sticky top-0 h-screen">
      <div className="p-8 pb-12">
        <Link href="/" className="group inline-flex flex-col">
          <span className="font-heading text-2xl font-bold text-primary tracking-tight transition-all duration-300 group-hover:tracking-wider">ZEENVARO</span>
          <span className="text-[10px] font-bold text-accent uppercase tracking-[0.3em] -mt-1 opacity-80">Dashboard</span>
        </Link>
        {profile && (
          <div className="mt-4 px-4 py-2 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest leading-none mb-1">Signed in as</p>
            <p className="text-xs font-bold text-primary truncate">{profile.full_name}</p>
            <span className="inline-block mt-1 px-1.5 py-0.5 bg-primary/10 text-[9px] font-black text-primary uppercase rounded-md tracking-tighter">
              {profile.role?.replace('_', ' ')}
            </span>
          </div>
        )}
      </div>
      
      <nav className="flex-1 px-6 space-y-1.5 overflow-y-auto custom-scrollbar">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`group flex items-center gap-4 px-5 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all duration-300 relative ${
                isActive 
                ? 'bg-primary text-white shadow-[0_10px_30px_-10px_rgba(15,61,46,0.3)]' 
                : 'text-muted hover:bg-gray-50 hover:text-primary'
              }`}
            >
              <item.icon size={18} strokeWidth={isActive ? 2.5 : 1.5} className="shrink-0" />
              <span className="relative z-10">{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute inset-0 bg-primary rounded-2xl -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-gray-50 bg-gray-50/30">
        <button 
          onClick={logout}
          className="flex items-center gap-4 w-full px-5 py-4 text-xs font-bold uppercase tracking-widest text-red-400 hover:text-red-500 hover:bg-red-50/50 rounded-2xl transition-all duration-300"
        >
          <LogOut size={18} strokeWidth={2} />
          Logout
        </button>
      </div>
    </aside>
  );
}
