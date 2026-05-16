'use client';

import { useEffect, useState } from 'react';
import { getCustomers } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Search, User, Mail, Phone, Calendar, ShoppingCart, TrendingUp, Filter } from 'lucide-react';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function load() {
      const data = await getCustomers();
      setCustomers(data);
      setLoading(false);
    }
    load();
  }, []);

  const filteredCustomers = customers.filter(c => 
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark">CRM & Customers</h1>
          <p className="text-muted">Understand and manage your customer relationships.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
              <User size={24} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Total Profiles</p>
              <h3 className="text-2xl font-bold text-dark">{customers.length}</h3>
            </div>
          </div>
        </Card>
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Active (30d)</p>
              <h3 className="text-2xl font-bold text-dark">{customers.filter(c => c.total_orders > 0).length}</h3>
            </div>
          </div>
        </Card>
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
              <ShoppingCart size={24} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Repeat Customers</p>
              <h3 className="text-2xl font-bold text-dark">{customers.filter(c => c.total_orders > 1).length}</h3>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
        <div className="p-6 border-b border-gray-100 flex items-center gap-4 bg-white">
           <div className="relative flex-1 max-w-md">
             <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
             <input 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full pl-12 h-12 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary/20 outline-none" 
               placeholder="Search by name, email or phone..." 
             />
           </div>
           <Button variant="outline" className="rounded-xl border-gray-100 gap-2 h-12">
             <Filter size={18} /> Filters
           </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right">
            <thead className="bg-gray-50/50 text-muted text-[10px] uppercase tracking-widest font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Customer</th>
                <th className="px-8 py-4">Contact</th>
                <th className="px-8 py-4">Orders</th>
                <th className="px-8 py-4">Total Spent</th>
                <th className="px-8 py-4">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Customer Data...</td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted italic">No customers found.</td></tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/5 text-primary rounded-full flex items-center justify-center font-bold text-sm">
                          {customer.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-dark">{customer.name || 'Unknown User'}</p>
                          <p className="text-[10px] text-muted tracking-widest uppercase">{customer.city || 'Morocco'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-dark font-medium">
                          <Mail size={12} className="text-gray-400" /> {customer.email || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted">
                          <Phone size={12} className="text-gray-400" /> {customer.phone || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="font-bold text-dark bg-gray-50 px-3 py-1 rounded-lg text-sm border border-gray-100">
                        {customer.total_orders}
                      </span>
                    </td>
                    <td className="px-8 py-5 font-bold text-primary">{customer.total_spent} MAD</td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <Calendar size={12} /> {customer.last_order_date ? new Date(customer.last_order_date).toLocaleDateString() : 'Never'}
                      </div>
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
