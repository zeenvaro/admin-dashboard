'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Lock, Mail, User, ShieldCheck, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function AdminSignupPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        toast.error("Email address is invalid.");
        setLoading(false);
        return;
      }

      if (password.length < 8) {
        toast.error("Password must be at least 8 characters long.");
        setLoading(false);
        return;
      }

      // Check if any admin exists
      const { data: existingAdmins, error: adminCheckError } = await supabase
        .from('admin_profiles')
        .select('id')
        .limit(1);

      if (adminCheckError) {
        // If the table doesn't exist yet, we can proceed as it might be the very first run
        console.warn("Could not check existing admins. Table might be missing.", adminCheckError);
      } else if (existingAdmins && existingAdmins.length > 0) {
        toast.error("Admin signup is closed. Please contact the Super Admin.", { duration: 5000 });
        setLoading(false);
        return;
      }

      // 1. Sign up in Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });

      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        // Explicitly create the admin profile
        const { error: profileError } = await supabase.from('admin_profiles').insert([{
          auth_user_id: data.user.id,
          full_name: fullName || cleanEmail.split('@')[0],
          email: cleanEmail,
          role: "super_admin",
          status: "active",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }]);

        if (profileError) {
          console.error("Profile creation error:", profileError);
          // Don't block completely if it's just a table missing error, they can retry or init via db.ts
        }

        toast.success('Account created successfully!');
        
        if (data.session) {
          document.cookie = "admin_token=true; path=/; max-age=86400";
          toast('Direct access granted.', { icon: '🔑' });
          setTimeout(() => router.push('/admin/dashboard'), 1500);
        } else {
          toast('Verification required: Please check your email or disable "Confirm Email" in Supabase settings to log in.', { 
            icon: '✉️',
            duration: 8000 
          });
          setTimeout(() => router.push('/admin/login'), 4000);
        }
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      toast.error('An unexpected error occurred during signup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-primary text-accent rounded-2xl shadow-xl shadow-primary/20 mb-2">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-4xl font-heading font-bold text-primary tracking-tight uppercase">ZEENVARO</h1>
          <p className="text-muted font-bold text-xs uppercase tracking-[0.3em]">Account Initialization</p>
        </div>

        <Card className="p-10 border-none shadow-2xl bg-white rounded-[40px] space-y-8">
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold text-primary">Create Admin Account</h2>
            <p className="text-sm text-muted">Initialize your administrative access.</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-6">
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
        </Card>
      </div>
    </div>
  );
}
