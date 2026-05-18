'use client';

import { Search, Bell, User, Menu, ChevronDown } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';

export default function AdminNavbar() {
  const { profile } = useAdmin();

  return (
    <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-gray-100 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-6 flex-1">
        <button className="lg:hidden w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded-xl transition-colors">
          <Menu size={20} strokeWidth={1.5} />
        </button>
        <div className="hidden md:flex items-center gap-3 bg-gray-50/50 border border-gray-100 rounded-[20px] px-5 py-2.5 w-full max-w-md focus-within:ring-4 ring-primary/5 focus-within:bg-white focus-within:border-primary/20 transition-all duration-300 group">
          <Search size={16} className="text-muted group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search orders, products..." 
            className="bg-transparent border-none focus:outline-none text-xs font-medium w-full placeholder:text-muted/60"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded-xl transition-all group">
          <Bell size={18} className="text-muted group-hover:text-primary transition-colors" strokeWidth={1.5} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-accent rounded-full border-2 border-white shadow-sm" />
        </button>
        
        <div className="h-6 w-px bg-gray-100 mx-2 hidden sm:block" />
        
        <div className="flex items-center gap-4 pl-2 cursor-pointer group">
          <div className="hidden sm:block text-right">
            <p className="text-[11px] font-bold text-dark uppercase tracking-wider truncate max-w-[120px]">
              {profile?.full_name || 'Admin User'}
            </p>
            <p className="text-[9px] text-accent uppercase font-bold tracking-[0.2em] mt-0.5">
              {profile?.role?.replace('_', ' ') || 'Super Admin'}
            </p>
          </div>
          <div className="relative">
            <div className="w-10 h-10 bg-primary/5 text-primary rounded-[14px] flex items-center justify-center border border-primary/10 group-hover:bg-primary group-hover:text-white transition-all duration-300 font-bold text-sm">
              {profile?.full_name ? profile.full_name.charAt(0) : <User size={18} strokeWidth={2} />}
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full shadow-sm" />
          </div>
          <ChevronDown size={14} className="text-muted group-hover:text-primary transition-transform duration-300 group-hover:translate-y-0.5" />
        </div>
      </div>
    </header>
  );
}
