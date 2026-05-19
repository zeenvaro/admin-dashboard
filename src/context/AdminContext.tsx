'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getCurrentAdminProfile, getAdminPermissions } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface AdminContextType {
  user: any | null;
  profile: any | null;
  permissions: any[];
  loading: boolean;
  hasPermission: (module: string, action?: 'view' | 'create' | 'edit' | 'delete' | 'export' | 'manage') => boolean;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType>({
  user: null,
  profile: null,
  permissions: [],
  loading: true,
  hasPermission: () => false,
  refreshProfile: async () => {},
  logout: async () => {}
});

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const authUser = session?.user || null;
      setUser(authUser);

      if (authUser) {
        const p = await getCurrentAdminProfile();
        if (p) {
          setProfile(p);
          if (p.status === 'active') {
            const perm = await getAdminPermissions(p.role);
            setPermissions(perm || []);
          } else {
            setPermissions([]);
            document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax';
          }
        } else {
          setProfile(null);
          setPermissions([]);
          document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax';
        }
      } else {
        setProfile(null);
        setPermissions([]);
      }
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial load
    const timer = setTimeout(() => {
      loadData();
    }, 0);

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
        const currentUser = session?.user || null;
        setUser(currentUser);
        if (currentUser) {
          // Sync cookie for middleware
          document.cookie = "admin_token=true; path=/; max-age=86400";
          loadData();
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setPermissions([]);
        document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      }
    });

    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [loadData]);

  const debugBypass = () => {
    document.cookie = "admin_token=true; path=/; max-age=86400";
    // Mock user for bypass
    const mockUser = { id: 'debug', email: 'debug@zeenvaro.com' };
    const mockProfile = { id: 'debug', email: 'debug@zeenvaro.com', role: 'super_admin', full_name: 'Debug Admin', status: 'active' };
    setUser(mockUser);
    setProfile(mockProfile);
    setLoading(false);
    router.push('/admin/dashboard');
  };

  const hasPermission = (
    module: string,
    action: "view" | "create" | "edit" | "delete" | "export" | "manage" = "view"
  ): boolean => {
    if (!profile) return false;

    if (profile.role === "super_admin" || profile.role === "Super Admin") {
      return true;
    }

    const permission = permissions?.find(
      (p) =>
        p.module === module ||
        p.module?.toLowerCase() === module.toLowerCase()
    );

    if (!permission) return false;

    const keyMap: Record<string, string> = {
      view: "can_view",
      create: "can_create",
      edit: "can_edit",
      delete: "can_delete",
      export: "can_export",
      manage: "can_manage",
    };

    const key = keyMap[action];

    return Boolean((permission as any)[key]);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    router.push('/admin/login');
  };

  return (
    <AdminContext.Provider value={{ 
      user,
      profile, 
      permissions, 
      loading, 
      hasPermission, 
      refreshProfile: loadData,
      logout,
      // @ts-ignore - internal debug
      debugBypass
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
