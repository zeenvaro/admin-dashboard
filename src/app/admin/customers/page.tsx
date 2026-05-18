'use client';

import { useEffect, useState } from 'react';
import { getCustomers } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Search, Download, User, Mail, Phone, MapPin, Calendar, ShoppingBag } from 'lucide-react';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadData() {
      const data = await getCustomers();
      setCustomers(data);
      setLoading(false);
    }
    loadData();
  }, []);

  const filteredCustomers = customers.filter(c => 
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.includes(searchQuery)
  );

  function exportCSV() {
    const headers = ['Name', 'Email', 'Phone', 'City', 'Total Orders', 'Total Spent (MAD)', 'Last Order Date'];
    const rows = filteredCustomers.map(c => [
      c.name || 'N/A',
      c.email || 'N/A',
      c.phone || 'N/A',
      c.city || 'N/A',
      c.total_orders || 0,
      c.total_spent || 0,
      new Date(c.last_order_date).toLocaleDateString()
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `zeenvaro_customers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleWhatsApp(phone: string) {
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${cleanPhone}`, '_blank');
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark">Customers</h1>
          <p className="text-muted">Manage your customer relationships and history.</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="gap-2 rounded-xl">
          <Download size={18} /> Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center gap-4">
           <div className="w-14 h-14 bg-primary/5 text-primary rounded-2xl flex items-center justify-center">
             <User size={24} />
           </div>
           <div>
             <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Total Customers</p>
             <p className="text-2xl font-bold text-dark">{customers.length}</p>
           </div>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
        <div className="p-6 border-b border-gray-100 flex items-center gap-4 bg-white">
           <div className="relative flex-1 max-w-md">
             <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
             <Input 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="pl-12 h-12 bg-gray-50 border-none rounded-2xl" 
               placeholder="Search by name, email, or phone..." 
             />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right">
            <thead className="bg-gray-50/50 text-muted text-[10px] uppercase tracking-widest font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Customer</th>
                <th className="px-8 py-4">Contact</th>
                <th className="px-8 py-4">Orders</th>
                <th className="px-8 py-4">Spent</th>
                <th className="px-8 py-4 text-right rtl:text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Customers...</td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted italic">No customers found.</td></tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                          <User size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-dark">{customer.name || 'Unknown'}</p>
                          <div className="flex items-center gap-1 text-[10px] text-muted tracking-widest uppercase mt-0.5">
                             <MapPin size={10} /> {customer.city || 'No City'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 space-y-1">
                       <div className="flex items-center gap-2 text-sm text-muted">
                          <Mail size={14} className="text-gray-400" /> {customer.email || '-'}
                       </div>
                       <div className="flex items-center gap-2 text-sm text-muted">
                          <Phone size={14} className="text-gray-400" /> {customer.phone || '-'}
                       </div>
                    </td>
                    <td className="px-8 py-5">
                       <div className="flex items-center gap-2">
                          <ShoppingBag size={14} className="text-primary" />
                          <span className="font-bold text-dark">{customer.total_orders || 0}</span>
                       </div>
                       <div className="flex items-center gap-1 text-[9px] text-muted tracking-widest uppercase mt-1">
                          <Calendar size={10} /> {customer.last_order_date ? new Date(customer.last_order_date).toLocaleDateString() : 'N/A'}
                       </div>
                    </td>
                    <td className="px-8 py-5 font-bold text-dark">
                       {customer.total_spent || 0} MAD
                    </td>
                    <td className="px-8 py-5 text-right rtl:text-left">
                       {customer.phone && (
                         <Button onClick={() => handleWhatsApp(customer.phone)} size="sm" variant="outline" className="text-[#25D366] border-[#25D366]/20 hover:bg-[#25D366]/10 rounded-xl">
                            WhatsApp
                         </Button>
                       )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
