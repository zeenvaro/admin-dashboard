'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Lock, Mail, ShieldAlert, Loader2, ArrowRight, Settings, AlertTriangle, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAdmin } from '@/context/AdminContext';
import Link from 'next/link';
import { logAdminAction } from '@/lib/logAdminAction';

export default function AdminLoginPage() {
  const { debugBypass }: any = useAdmin();
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tableReady, setTableReady] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const router = useRouter();

  const [errorMsg, setErrorMsg] = useState('');

  const verifyDatabaseState = async () => {
    const isPlaceholder = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                          process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder-url-for-build");
    if (isPlaceholder) {
      setTableReady(false);
      setDbError("Placeholder URL in use. Environment variables are missing.");
      return;
    }
    try {
      const { error } = await supabase
        .from('admin_profiles')
        .select('id')
        .limit(1);

      if (error) {
        setDbError(`${error.message} (Code: ${error.code || 'UNKNOWN'})`);
        if (
          error.code === '42P01' || 
          error.code === 'PGRST205' || 
          error.message?.includes('does not exist') || 
          error.message?.includes('schema cache') || 
          error.code === 'PGRST116'
        ) {
          setTableReady(false);
        } else {
          setTableReady(true);
        }
      } else {
        setDbError(null);
        setTableReady(true);
      }
    } catch (err: any) {
      setDbError(err?.message || String(err));
      setTableReady(false);
    }
  };

  // Check for existing session and DB state on mount
  useEffect(() => {
    async function checkSessionAndDb() {
      try {
        await verifyDatabaseState();
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          // Verify that user actually has an active admin profile
          const { data: profile } = await supabase
            .from('admin_profiles')
            .select('status')
            .eq('auth_user_id', session.user.id)
            .single();

          if (profile && profile.status === 'active') {
            // If already logged in, sync cookie and go to dashboard
            document.cookie = `admin_token=true; path=/; max-age=86400; SameSite=Lax`;
            router.push('/admin/dashboard');
          } else {
            // Sign out of auth scope since they don't have a valid active admin profile
            await supabase.auth.signOut();
            document.cookie = 'admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
            setChecking(false);
          }
        } else {
          setChecking(false);
        }
      } catch (err) {
        setChecking(false);
      }
    }
    checkSessionAndDb();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const isPlaceholder = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                          process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder-url-for-build");
    if (isPlaceholder) {
      setErrorMsg("Configuration Error: Supabase Environment Variables are missing in Vercel. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to Vercel Settings.");
      toast.error("Vercel configuration missing");
      setLoading(false);
      return;
    }

    try {
      const cleanEmail = email.trim().toLowerCase();
      
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMsg("Invalid email address");
        setLoading(false);
        return;
      }

      if (!password) {
        setErrorMsg("Password is required");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        if (error.message.includes('Email not confirmed')) {
          setErrorMsg('Email not confirmed. Please check your inbox.');
        } else {
          setErrorMsg('Invalid login credentials');
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        // Verify admin profile exists and is active
        const { data: profile, error: profileError } = await supabase
          .from('admin_profiles')
          .select('status')
          .eq('auth_user_id', data.user.id)
          .single();

        if (profileError || !profile) {
          await supabase.auth.signOut();
          if (profileError && (profileError.code === '42P01' || profileError.message?.includes('does not exist'))) {
            setErrorMsg("Database setup required. Please run SQL schema first.");
            setTableReady(false);
          } else {
            setErrorMsg("Account not authorized");
          }
          // Log unauthorized attempt
          logAdminAction({
            adminEmail: cleanEmail,
            adminName: 'Unknown',
            action: 'unauthorized_access_attempt',
            module: 'auth',
            description: `Login attempt for ${cleanEmail} — no admin profile found`,
            severity: 'critical',
          });
          setLoading(false);
          return;
        }

        if (profile.status !== 'active') {
          await supabase.auth.signOut();
          setErrorMsg("Account disabled");
          logAdminAction({
            adminEmail: cleanEmail,
            adminName: 'Unknown',
            action: 'disabled_account_login_attempt',
            module: 'auth',
            description: `Disabled account attempted login: ${cleanEmail}`,
            severity: 'warning',
          });
          setLoading(false);
          return;
        }

        // Update last_login
        await supabase
          .from('admin_profiles')
          .update({ last_login: new Date().toISOString() })
          .eq('auth_user_id', data.user.id);

        // Log successful login
        logAdminAction({
          adminEmail: cleanEmail,
          action: 'login',
          module: 'auth',
          description: `Admin ${cleanEmail} logged in successfully`,
          severity: 'info',
        });

        // Set cookie for middleware sync
        document.cookie = "admin_token=true; path=/; max-age=86400";
        
        toast.success('Authentication successful');
        
        setTimeout(() => {
          window.location.href = '/admin/dashboard';
        }, 500);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMsg('An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetryConnection = async () => {
    setChecking(true);
    await verifyDatabaseState();
    setChecking(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted font-bold text-xs uppercase tracking-widest animate-pulse">Checking Secure Session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-primary text-accent rounded-2xl shadow-xl shadow-primary/20 mb-2">
            <ShieldAlert size={32} />
          </div>
          <h1 className="text-4xl font-heading font-bold text-primary tracking-tight uppercase">ZEENVARO</h1>
          <p className="text-muted font-bold text-xs uppercase tracking-[0.3em]">Governance Portal</p>
        </div>

        <Card className="p-10 border-none shadow-2xl bg-white rounded-[40px] space-y-8">
          {!tableReady ? (
            <div className="space-y-6">
              <div className="space-y-2 text-center">
                <div className="inline-flex items-center justify-center p-2.5 bg-amber-50 rounded-2xl text-amber-600 mb-1 border border-amber-100">
                  <AlertTriangle size={24} />
                </div>
                <h2 className="text-xl font-bold text-amber-800">Database Setup Required</h2>
                <p className="text-xs text-amber-700 leading-relaxed font-medium">
                  The <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-amber-800 font-bold">admin_profiles</code> table is missing from your Supabase schema.
                </p>
                {dbError && (
                  <p className="text-[10px] text-red-600 bg-red-50 p-2 rounded-lg font-mono border border-red-100 mt-2 break-all text-left">
                    <strong>Error details:</strong> {dbError}
                  </p>
                )}
              </div>

              <div className="p-5 bg-amber-50/50 border border-amber-100/50 rounded-2xl space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">How to Fix (كيفاش تحلها):</p>
                <ol className="text-xs text-amber-800 space-y-2 list-decimal ml-4 font-medium">
                  <li>Go to your <strong>Supabase Dashboard</strong>.</li>
                  <li>Click on <strong>SQL Editor</strong> in the sidebar.</li>
                  <li>Click <strong>New Query</strong>.</li>
                  <li>Copy the SQL script contents from the file <code className="bg-amber-100/80 px-1 py-0.5 rounded font-mono text-amber-800 font-bold">supabase_schema.sql</code> in your project root, paste it there, and click <strong>Run</strong>.</li>
                  <li>After running, click <strong>Retry Connection</strong> below.</li>
                </ol>
              </div>

              <Button
                onClick={handleRetryConnection}
                className="w-full h-14 bg-amber-600 text-white hover:bg-amber-700 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-amber-600/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} /> Retry Connection (إعادة المحاولة)
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2 text-center">
                <h2 className="text-xl font-bold text-primary">Secure Access</h2>
                <p className="text-sm text-muted">Enter your administrative credentials to continue.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                {errorMsg && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold uppercase tracking-widest text-center border border-red-100 animate-shake">
                    {errorMsg}
                  </div>
                )}
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Email Address</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/50" />
                    <Input 
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="pl-12 h-14 bg-gray-50 border-gray-100 rounded-2xl focus:ring-primary/10" 
                      placeholder="admin@zeenvaro.com" 
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Master Password</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/50" />
                    <Input 
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="pl-12 h-14 bg-gray-50 border-gray-100 rounded-2xl focus:ring-primary/10" 
                      placeholder="••••••••" 
                      required 
                    />
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full h-14 bg-primary text-white hover:bg-primary/90 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]" 
                  disabled={loading}
                >
                  {loading ? 'Checking access...' : 'Unlock Dashboard'}
                </Button>

                {process.env.NODE_ENV === 'development' && (
                  <button 
                    type="button"
                    onClick={debugBypass}
                    className="w-full h-12 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-amber-100 transition-all"
                  >
                    <Settings size={14} /> Master Debug Access (Bypass)
                  </button>
                )}
              </form>

              <div className="pt-4 text-center space-y-4">
                <p className="text-[10px] text-muted leading-relaxed font-medium uppercase tracking-tighter">
                  Protected by hardware security & <br /> end-to-end encryption.
                </p>
                <div className="pt-2">
                  <Link 
                    href="/admin/signup" 
                    className="text-[10px] text-primary hover:underline font-bold uppercase tracking-widest flex items-center justify-center gap-2"
                  >
                    Create Administrative Account <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
