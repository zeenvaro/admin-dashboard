'use client';
 
import { useAdmin } from '@/context/AdminContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { ShieldAlert, Loader2, Database, AlertCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
 
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, hasPermission, logout } = useAdmin();
  const router = useRouter();
  const pathname = usePathname();
 
  useEffect(() => {
    // Only redirect if NOT loading and NO user at all
    if (!loading && !user && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [user, loading, router, pathname]);
 
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted font-medium tracking-widest uppercase text-xs animate-pulse">Authenticating...</p>
      </div>
    );
  }
 
  // If user is logged in but profile is missing, it means DB tables are missing or initialization failed
  if (user && !profile && pathname !== '/admin/login') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full bg-white rounded-[40px] shadow-2xl p-10 text-center space-y-8 border border-red-50"
        >
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-[30px] flex items-center justify-center rotate-3 shadow-lg shadow-red-500/10">
              <Database size={48} />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-white text-red-600 rounded-full flex items-center justify-center shadow-md border border-red-100">
              <AlertCircle size={20} />
            </div>
          </div>
 
          <div className="space-y-3">
            <h1 className="text-3xl font-heading font-bold text-primary">Governance Sync Error</h1>
            <p className="text-muted leading-relaxed">
              We detected your account <span className="text-dark font-bold font-mono text-xs bg-gray-50 px-2 py-1 rounded-md">{user.email}</span> is authenticated, but your <span className="font-bold">Admin Profile</span> could not be synchronized.
            </p>
          </div>
 
          <div className="bg-red-50/50 p-6 rounded-3xl border border-red-100/50 text-left space-y-4">
            <h3 className="text-sm font-bold text-red-800 uppercase tracking-widest flex items-center gap-2">
              <ShieldAlert size={16} /> Possible Causes
            </h3>
            <ul className="text-sm text-red-700/80 space-y-2 font-medium">
              <li className="flex gap-2"><span>•</span> <span>Supabase Admin tables have not been created.</span></li>
              <li className="flex gap-2"><span>•</span> <span>Row Level Security (RLS) is blocking profile initialization.</span></li>
              <li className="flex gap-2"><span>•</span> <span>The first-run Super Admin promotion script failed.</span></li>
            </ul>
          </div>
 
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => window.location.reload()}
              className="w-full h-14 bg-primary text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
            >
              Retry Synchronization <ArrowRight size={16} />
            </button>
            <button 
              onClick={logout}
              className="w-full h-12 bg-gray-100 hover:bg-gray-200 text-primary rounded-2xl font-bold uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2"
            >
              Sign Out / Switch Account
            </button>
            <p className="text-[10px] text-muted font-bold uppercase tracking-widest">
              Check Supabase SQL Editor for schema deployment.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Deactivated user block screen
  if (profile && profile.status !== 'active' && pathname !== '/admin/login') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full bg-white rounded-[40px] shadow-2xl p-10 text-center space-y-8 border border-red-50"
        >
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-[30px] flex items-center justify-center rotate-3 shadow-lg shadow-red-500/10">
              <ShieldAlert size={48} />
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-heading font-bold text-primary">Account Deactivated</h1>
            <p className="text-muted leading-relaxed">
              Your administrative account <span className="text-dark font-bold font-mono text-xs bg-gray-50 px-2 py-1 rounded-md">{profile.email}</span> has been deactivated.
            </p>
          </div>

          <div className="bg-red-50/50 p-6 rounded-3xl border border-red-100/50 text-center text-sm text-red-700/80 font-medium">
            Please contact your system&apos;s Super Admin to restore access.
          </div>

          <div className="flex flex-col gap-3">
            <button 
              onClick={logout}
              className="w-full h-14 bg-primary text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
            >
              Sign Out / Switch Account <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }
 
  // Define module permissions based on path
  const getModuleFromPath = (path: string) => {
    if (path.includes('/admin/orders')) return 'orders';
    if (path.includes('/admin/abandoned-carts')) return 'orders';
    if (path.includes('/admin/products')) return 'products';
    if (path.includes('/admin/bundles')) return 'bundles';
    if (path.includes('/admin/customers')) return 'customers';
    if (path.includes('/admin/reviews')) return 'reviews';
    if (path.includes('/admin/blog')) return 'blog';
    if (path.includes('/admin/content')) return 'content';
    if (path.includes('/admin/shipping')) return 'shipping';
    if (path.includes('/admin/payments')) return 'payments';
    if (path.includes('/admin/analytics')) return 'analytics';
    if (path.includes('/admin/settings')) return 'settings';
    if (path.includes('/admin/users')) return 'users';
    return 'dashboard';
  };
 
  const adminModule = getModuleFromPath(pathname);
  
  if (profile && pathname !== '/admin/login' && !hasPermission(adminModule, 'view')) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[70vh] p-8 text-center space-y-6"
      >
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center shadow-xl shadow-red-500/10">
          <ShieldAlert size={48} />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-heading font-bold text-primary">Access Denied</h1>
          <p className="text-muted max-w-md mx-auto">
            You do not have the necessary permissions to access the <span className="text-primary font-bold uppercase">{adminModule}</span> module. Please contact your Super Admin.
          </p>
        </div>
        <button 
          onClick={() => router.push('/admin/dashboard')}
          className="h-12 px-8 bg-primary text-white rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-primary/90 transition-all shadow-lg"
        >
          Back to Dashboard
        </button>
      </motion.div>
    );
  }
 
  return <>{children}</>;
}
