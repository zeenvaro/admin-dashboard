'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card } from '@/components/ui/Card';
import { ShoppingCart, Phone, Clock, Copy, ExternalLink, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AbandonedCartsPage() {
  const [carts, setCarts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCarts();
  }, []);

  const loadCarts = async () => {
    try {
      const { data, error } = await supabase
        .from('abandoned_carts')
        .select('*')
        .order('last_activity', { ascending: false });
        
      if (error) {
        if (error.code !== 'PGRST205') throw error; // Ignore if table not created yet
      } else {
        setCarts(data || []);
      }
    } catch (err) {
      console.error('Failed to load abandoned carts:', err);
      toast.error('Failed to load abandoned carts');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (token: string) => {
    const link = `${window.location.origin}/cart?recover=${token}`;
    navigator.clipboard.writeText(link);
    toast.success('Recovery link copied!');
  };

  const handleWhatsApp = (cart: any) => {
    const link = `${window.location.origin}/cart?recover=${cart.recovery_token}`;
    const text = encodeURIComponent(`Hello ${cart.customer_name || 'there'},\n\nWe noticed you left some items in your cart. You can complete your purchase using this link:\n${link}`);
    window.open(`https://wa.me/${(cart.customer_phone || '').replace(/\D/g, '')}?text=${text}`, '_blank');
    
    // Optionally update status to contacted
    supabase.from('abandoned_carts').update({ status: 'contacted' }).eq('id', cart.id).then(() => loadCarts());
  };

  if (loading) return <div className="p-8 text-center animate-pulse">Loading...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-heading font-bold text-dark flex items-center gap-3">
            <ShoppingCart className="text-primary" /> Abandoned Carts
          </h1>
          <p className="text-muted mt-2">Track and recover incomplete checkouts.</p>
        </div>
      </div>

      <Card className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="p-4 md:p-6 text-[10px] font-bold uppercase tracking-widest text-muted">Customer</th>
                <th className="p-4 md:p-6 text-[10px] font-bold uppercase tracking-widest text-muted">Cart Summary</th>
                <th className="p-4 md:p-6 text-[10px] font-bold uppercase tracking-widest text-muted">Value</th>
                <th className="p-4 md:p-6 text-[10px] font-bold uppercase tracking-widest text-muted">Last Active</th>
                <th className="p-4 md:p-6 text-[10px] font-bold uppercase tracking-widest text-muted">Status</th>
                <th className="p-4 md:p-6 text-[10px] font-bold uppercase tracking-widest text-muted text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {carts.map((cart) => (
                <tr key={cart.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 md:p-6">
                    <div className="font-bold text-dark text-sm">{cart.customer_name || 'Guest'}</div>
                    <div className="text-xs text-muted mt-1">{cart.customer_phone || cart.customer_email}</div>
                  </td>
                  <td className="p-4 md:p-6">
                    <div className="text-sm font-medium text-dark">
                      {cart.cart_items?.length || 0} items
                    </div>
                    <div className="text-xs text-muted truncate max-w-[200px] mt-1">
                      {cart.cart_items?.map((i: any) => i.name).join(', ')}
                    </div>
                  </td>
                  <td className="p-4 md:p-6 font-bold text-dark text-sm">
                    {cart.total?.toFixed(2)} MAD
                  </td>
                  <td className="p-4 md:p-6 text-sm">
                    <div className="flex items-center gap-1.5 text-muted">
                      <Clock size={14} />
                      {new Date(cart.last_activity).toLocaleString()}
                    </div>
                  </td>
                  <td className="p-4 md:p-6">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest ${
                      cart.status === 'recovered' ? 'bg-green-100 text-green-700' : 
                      cart.status === 'contacted' ? 'bg-blue-100 text-blue-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {cart.status === 'recovered' && <CheckCircle size={12} />}
                      {cart.status}
                    </span>
                  </td>
                  <td className="p-4 md:p-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleCopyLink(cart.recovery_token)}
                        className="p-2 text-muted hover:text-primary bg-gray-50 hover:bg-primary/10 rounded-xl transition-colors"
                        title="Copy Recovery Link"
                      >
                        <Copy size={16} />
                      </button>
                      {cart.customer_phone && (
                        <button 
                          onClick={() => handleWhatsApp(cart)}
                          className="p-2 text-[#25D366] hover:text-white bg-[#25D366]/10 hover:bg-[#25D366] rounded-xl transition-colors"
                          title="Contact via WhatsApp"
                        >
                          <Phone size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {carts.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted italic text-sm">
                    No abandoned carts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
