'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Lock, Mail, User, ShieldCheck, ArrowLeft, AlertTriangle, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function AdminSignupPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [tableReady, setTableReady] = useState(true);
  const [checkingTable, setCheckingTable] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const router = useRouter();

  const checkDatabaseTable = async () => {
    const isPlaceholder = !process.env.NEXT_PUBLIC_SUPABASE_URL || 
                          process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder-url-for-build");
    if (isPlaceholder) {
      setTableReady(false);
      setCheckingTable(false);
      setDbError("Placeholder URL in use. Environment variables are missing.");
      return;
    }
    setCheckingTable(true);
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
    } finally {
      setCheckingTable(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkDatabaseTable();
  }, []);

  const handleSignup = async (e: React.FormEvent) => {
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
      
      if (!fullName.trim()) {
        setErrorMsg("Full Name is required.");
        toast.error("Full Name is required.");
        setLoading(false);
        return;
      }

      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setErrorMsg("Email address is invalid.");
        toast.error("Email address is invalid.");
        setLoading(false);
        return;
      }

      if (password.length < 8) {
        setErrorMsg("Password must be at least 8 characters long.");
        toast.error("Password must be at least 8 characters long.");
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        toast.error("Passwords do not match.");
        setLoading(false);
        return;
      }

      // Check if this email is already invited (has a profile with no auth_user_id)
      const { data: invitedProfile, error: inviteCheckError } = await supabase
        .from('admin_profiles')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (inviteCheckError) {
        console.warn("Could not check invited profiles.", inviteCheckError);
        setErrorMsg(`Database error: ${inviteCheckError.message} (Code: ${inviteCheckError.code || 'UNKNOWN'})`);
        toast.error(`Database error: ${inviteCheckError.message}`);
        setLoading(false);
        return;
      }

      let isInvited = false;
      if (invitedProfile) {
        if (invitedProfile.auth_user_id) {
          setErrorMsg("An admin account with this email already exists.");
          toast.error("An admin account with this email already exists.");
          setLoading(false);
          return;
        }
        isInvited = true;
      }

      // If NOT invited, check if signup is closed (closed if there are any profiles at all)
      if (!isInvited) {
        const { data: existingAdmins, error: adminCheckError } = await supabase
          .from('admin_profiles')
          .select('id')
          .limit(1);

        if (adminCheckError) {
          console.warn("Could not check existing admins. Table might be missing.", adminCheckError);
          setErrorMsg(`Database error: ${adminCheckError.message} (Code: ${adminCheckError.code || 'UNKNOWN'})`);
          toast.error(`Database error: ${adminCheckError.message}`);
          setLoading(false);
          return;
        } else if (existingAdmins && existingAdmins.length > 0) {
          setErrorMsg("Admin signup is closed. Please contact the Super Admin.");
          toast.error("Admin signup is closed. Please contact the Super Admin.", { duration: 5000 });
          setLoading(false);
          return;
        }
      }

      // 1. Sign up in Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName || (isInvited ? invitedProfile.full_name : ''),
          }
        }
      });

      if (error) {
        setErrorMsg(error.message);
        toast.error(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        let profileError;
        
        if (isInvited) {
          // Update the invited profile with the auth user ID and make it active
          const { error: updateError } = await supabase
            .from('admin_profiles')
            .update({
              auth_user_id: data.user.id,
              full_name: fullName || invitedProfile.full_name || cleanEmail.split('@')[0],
              status: "active",
              updated_at: new Date().toISOString()
            })
            .eq('id', invitedProfile.id);
          profileError = updateError;
        } else {
          // Explicitly create the admin profile for the first super admin
          const { error: insertError } = await supabase
            .from('admin_profiles')
            .insert([{
              auth_user_id: data.user.id,
              full_name: fullName || cleanEmail.split('@')[0],
              email: cleanEmail,
              role: "super_admin",
              status: "active",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }]);
          profileError = insertError;
        }

        if (profileError) {
          console.error("Profile creation/update error:", profileError);
          setErrorMsg("Failed to create admin profile record. Please check table permissions.");
          toast.error("Failed to create admin profile record. Please check table permissions.");
        } else {
          toast.success('Account created successfully!');
        }
        
        if (data.session) {
          document.cookie = "admin_token=true; path=/; max-age=86400";
          toast('Direct access granted.', { icon: '🔑' });
          setTimeout(() => router.push('/admin/dashboard'), 1500);
        } else {
          toast.success('Account created. Please check your email to confirm your account.', { 
            icon: '✉️',
            duration: 8000 
          });
          setErrorMsg('');
          setTimeout(() => router.push('/admin/login'), 4000);
        }
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setErrorMsg('An unexpected error occurred during signup.');
      toast.error('An unexpected error occurred during signup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 animate-fade-in">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-primary text-accent rounded-2xl shadow-xl shadow-primary/20 mb-2">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-4xl font-heading font-bold text-primary tracking-tight uppercase">ZEENVARO</h1>
          <p className="text-muted font-bold text-xs uppercase tracking-[0.3em]">Account Initialization</p>
        </div>

        <Card className="p-10 border-none shadow-2xl bg-white rounded-[40px] space-y-8">
          {checkingTable ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <RefreshCw className="w-8 h-8 text-primary animate-spin" />
              <p className="text-xs text-muted font-bold uppercase tracking-widest animate-pulse">Verifying database schema...</p>
            </div>
          ) : !tableReady ? (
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
                onClick={checkDatabaseTable}
                className="w-full h-14 bg-amber-600 text-white hover:bg-amber-700 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-amber-600/20 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <RefreshCw size={14} /> Retry Connection (إعادة المحاولة)
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2 text-center">
                <h2 className="text-xl font-bold text-primary">Create Admin Account</h2>
                <p className="text-sm text-muted">Initialize your administrative access.</p>
              </div>

              <form onSubmit={handleSignup} className="space-y-6">
                {errorMsg && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold uppercase tracking-widest text-center border border-red-100 animate-shake">
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Full Name</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/50" />
                    <Input 
                      type="text"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      className="pl-12 h-14 bg-gray-50 border-gray-100 rounded-2xl focus:ring-primary/10" 
                      placeholder="John Doe" 
                      required 
                    />
                  </div>
                </div>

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
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Create Password</label>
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

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Confirm Password</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/50" />
                    <Input 
                      type="password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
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
                  {loading ? 'Creating Account...' : 'Initialize Access'}
                </Button>
              </form>

              <div className="pt-4 text-center">
                <Link 
                  href="/admin/login" 
                  className="text-[10px] text-primary hover:underline font-bold uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={12} /> Already have an account? Sign In
                </Link>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
