'use client';

import { useEffect, useState } from 'react';
import { getCustomers, getOrders } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { 
  Search, 
  Download, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  ShoppingBag, 
  X, 
  MessageSquare, 
  Star, 
  DollarSign, 
  TrendingUp,
  ArrowRight
} from 'lucide-react';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [sidebarTab, setSidebarTab] = useState<'profile' | 'orders' | 'whatsapp'>('profile');

  useEffect(() => {
    async function loadData() {
      const [customersData, ordersData] = await Promise.all([
        getCustomers(),
        getOrders()
      ]);
      setCustomers(customersData);
      setOrders(ordersData);
      setLoading(false);
    }
    loadData();
  }, []);

  const filteredCustomers = customers.filter(c => 
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.includes(searchQuery)
  );

  // Global calculations
  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum, c) => sum + (Number(c.total_spent) || 0), 0);
  const totalOrders = customers.reduce((sum, c) => sum + (Number(c.total_orders) || 0), 0);
  const globalAOV = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(1) : '0';
  const vipCount = customers.filter(c => (Number(c.total_spent) || 0) >= 1500).length;

  function exportCSV() {
    const headers = ['Name', 'Email', 'Phone', 'City', 'Total Orders', 'Total Spent (MAD)', 'Last Order Date'];
    const rows = filteredCustomers.map(c => [
      c.name || 'N/A',
      c.email || 'N/A',
      c.phone || 'N/A',
      c.city || 'N/A',
      c.total_orders || 0,
      c.total_spent || 0,
      c.last_order_date ? new Date(c.last_order_date).toLocaleDateString() : 'N/A'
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

  function handleWhatsApp(phone: string, templateText?: string) {
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const url = templateText 
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(templateText)}`
      : `https://wa.me/${cleanPhone}`;
    window.open(url, '_blank');
  }

  function getCustomerSegment(spent: number) {
    if (spent >= 1500) {
      return { label: 'VIP Member', color: 'bg-amber-100/70 text-amber-900 border border-amber-200/50' };
    }
    if (spent >= 500) {
      return { label: 'Loyal Client', color: 'bg-emerald-100/70 text-emerald-950 border border-emerald-200/50' };
    }
    return { label: 'New Client', color: 'bg-blue-100/70 text-blue-950 border border-blue-200/50' };
  }

  // Filter orders for the selected customer (match by phone or email)
  const customerOrders = selectedCustomer 
    ? orders.filter(o => 
        (selectedCustomer.phone && o.customer_phone === selectedCustomer.phone) || 
        (selectedCustomer.email && o.customer_email === selectedCustomer.email)
      )
    : [];

  return (
    <div className="relative space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark">Customers & CRM</h1>
          <p className="text-muted">Analyze value segments and engage VIP clients directly.</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="gap-2 rounded-xl border-gray-200">
          <Download size={18} /> Export CSV
        </Button>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/5 text-primary rounded-2xl flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Total Active Clients</p>
            <p className="text-2xl font-bold text-dark">{totalCustomers}</p>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center gap-4">
          <div className="w-14 h-14 bg-[#D4AF37]/10 text-[#D4AF37] rounded-2xl flex items-center justify-center">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Average Order Value (AOV)</p>
            <p className="text-2xl font-bold text-dark">{globalAOV} MAD</p>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-500/10 text-amber-600 rounded-2xl flex items-center justify-center">
            <Star size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">VIP Segment (Spent &ge; 1.5k)</p>
            <p className="text-2xl font-bold text-dark">{vipCount} Members</p>
          </div>
        </Card>
      </div>

      {/* Main Customers List */}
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
                filteredCustomers.map((customer) => {
                  const segment = getCustomerSegment(customer.total_spent || 0);
                  return (
                    <tr 
                      key={customer.id} 
                      onClick={() => { setSelectedCustomer(customer); setSidebarTab('profile'); }}
                      className="hover:bg-gray-50/70 transition-all cursor-pointer group"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                            <User size={18} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-dark">{customer.name || 'Unknown'}</p>
                              <span className={`px-2 py-0.5 text-[8px] font-bold rounded-full ${segment.color}`}>
                                {segment.label}
                              </span>
                            </div>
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
                      <td className="px-8 py-5 text-right rtl:text-left" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-3">
                          <Button 
                            onClick={() => { setSelectedCustomer(customer); setSidebarTab('profile'); }}
                            variant="outline" 
                            size="sm"
                            className="rounded-xl border-gray-200"
                          >
                            CRM File
                          </Button>
                          {customer.phone && (
                            <Button 
                              onClick={() => handleWhatsApp(customer.phone)} 
                              size="sm" 
                              variant="outline" 
                              className="text-[#25D366] border-[#25D366]/20 hover:bg-[#25D366]/10 rounded-xl"
                            >
                              WhatsApp
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* CRM Slide-over Sidebar Drawer */}
      {selectedCustomer && (
        <>
          {/* Overlay background */}
          <div 
            onClick={() => setSelectedCustomer(null)}
            className="fixed inset-0 bg-dark/20 backdrop-blur-xs z-40 transition-opacity animate-in fade-in"
          />

          {/* Drawer Panel */}
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/5 text-primary rounded-xl flex items-center justify-center">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-dark leading-tight">{selectedCustomer.name || 'Customer Details'}</h2>
                  <p className="text-[10px] text-muted tracking-widest uppercase mt-0.5">#{selectedCustomer.id.slice(0, 8)}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCustomer(null)}
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Segment Banner */}
            <div className="px-6 py-4 bg-gray-50 flex items-center justify-between border-b border-gray-100">
              <span className="text-xs text-muted font-medium">Customer Segment</span>
              <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${getCustomerSegment(selectedCustomer.total_spent || 0).color}`}>
                {getCustomerSegment(selectedCustomer.total_spent || 0).label}
              </span>
            </div>

            {/* Sidebar Tabs Navigation */}
            <div className="flex border-b border-gray-100 px-6 gap-6 bg-white">
              {[
                { id: 'profile', label: 'Overview' },
                { id: 'orders', label: `Orders (${customerOrders.length})` },
                { id: 'whatsapp', label: 'Concierge' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSidebarTab(tab.id as any)}
                  className={`py-4 text-[10px] font-bold uppercase tracking-widest border-b-2 transition-all ${
                    sidebarTab === tab.id 
                      ? 'border-primary text-primary' 
                      : 'border-transparent text-muted hover:text-dark'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Sidebar Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* PROFILE OVERVIEW */}
              {sidebarTab === 'profile' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-[9px] font-bold text-muted uppercase tracking-widest">Lifetime Value</p>
                      <p className="text-lg font-bold text-dark mt-1">{selectedCustomer.total_spent || 0} MAD</p>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-[9px] font-bold text-muted uppercase tracking-widest">Average Order</p>
                      <p className="text-lg font-bold text-dark mt-1">
                        {selectedCustomer.total_orders > 0 
                          ? ((selectedCustomer.total_spent || 0) / selectedCustomer.total_orders).toFixed(1) 
                          : 0} MAD
                      </p>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-dark uppercase tracking-widest border-b border-gray-100 pb-2">Information</h3>
                    
                    <div className="flex items-center gap-3 text-sm">
                      <Mail size={16} className="text-gray-400" />
                      <span className="text-gray-600">{selectedCustomer.email || 'No email registered'}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm">
                      <Phone size={16} className="text-gray-400" />
                      <span className="text-gray-600">{selectedCustomer.phone || 'No phone registered'}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="text-gray-600">{selectedCustomer.city || 'No city registered'}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm">
                      <Calendar size={16} className="text-gray-400" />
                      <span className="text-gray-600">
                        First Interaction: {selectedCustomer.created_at ? new Date(selectedCustomer.created_at).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ORDER HISTORY */}
              {sidebarTab === 'orders' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {customerOrders.length === 0 ? (
                    <div className="text-center py-12 text-muted">
                      <ShoppingBag size={32} className="mx-auto mb-2 opacity-40" />
                      <p className="text-xs italic">No orders found in table history.</p>
                    </div>
                  ) : (
                    customerOrders.map((order) => (
                      <div key={order.id} className="border border-gray-100 rounded-2xl p-4 hover:border-primary/20 transition-all space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-dark text-sm">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-[10px] text-muted">{new Date(order.created_at).toLocaleDateString()}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest ${
                            order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' :
                            order.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-gray-50 text-xs">
                          <span className="text-muted">{order.payment_method || 'COD'}</span>
                          <span className="font-bold text-dark">{order.total} MAD</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* CONCIERGE WHATSAPP TEMPLATES */}
              {sidebarTab === 'whatsapp' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 text-xs text-emerald-800 space-y-1.5">
                    <p className="font-bold uppercase tracking-wider">Direct Concierge Connect</p>
                    <p className="opacity-90 leading-relaxed">
                      Select one of our premium prepared messages to immediately engage this customer on WhatsApp.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Template English */}
                    <div className="border border-gray-100 rounded-2xl p-4 bg-white hover:border-emerald-500/20 transition-all space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-primary tracking-widest uppercase">English VIP Greeting</span>
                        <Button 
                          onClick={() => handleWhatsApp(
                            selectedCustomer.phone, 
                            `Dear ${selectedCustomer.name},\n\nThank you for choosing ZEENVARO. We hope you are enjoying your premium wellness ritual. Please let us know if there is anything we can do to elevate your experience.\n\nWarm regards,\nZEENVARO Concierge`
                          )}
                          size="sm" 
                          className="bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs"
                        >
                          Send
                        </Button>
                      </div>
                      <p className="text-xs text-muted bg-gray-50 p-3 rounded-xl italic">
                        &quot;Dear {selectedCustomer.name}, thank you for choosing ZEENVARO. We hope you are enjoying your premium wellness ritual...&quot;
                      </p>
                    </div>

                    {/* Template French */}
                    <div className="border border-gray-100 rounded-2xl p-4 bg-white hover:border-emerald-500/20 transition-all space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-primary tracking-widest uppercase">French Privilege Care</span>
                        <Button 
                          onClick={() => handleWhatsApp(
                            selectedCustomer.phone, 
                            `Bonjour ${selectedCustomer.name},\n\nNous espérons que votre rituel de bien-être ZEENVARO vous apporte entière satisfaction. Le Service Concierge reste à votre entière disposition pour vos prochaines commandes.\n\nCordialement,\nZEENVARO Concierge`
                          )}
                          size="sm" 
                          className="bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs"
                        >
                          Send
                        </Button>
                      </div>
                      <p className="text-xs text-muted bg-gray-50 p-3 rounded-xl italic">
                        &quot;Bonjour {selectedCustomer.name}, nous espérons que votre rituel de bien-être ZEENVARO vous apporte entière satisfaction...&quot;
                      </p>
                    </div>

                    {/* Template Arabic */}
                    <div className="border border-gray-100 rounded-2xl p-4 bg-white hover:border-emerald-500/20 transition-all space-y-3" dir="rtl">
                      <div className="flex items-center justify-between" dir="ltr">
                        <span className="text-[10px] font-bold text-primary tracking-widest uppercase">Arabic Luxury Support</span>
                        <Button 
                          onClick={() => handleWhatsApp(
                            selectedCustomer.phone, 
                            `مرحباً ${selectedCustomer.name}،\n\nنشكرك على اختيارك لـ ZEENVARO. نأمل أن تكون مستمتعاً بتجربتك الفريدة معنا. نحن هنا دائماً لتقديم الدعم والخدمة الفاخرة التي تستحقها.\n\nمع كامل تحياتنا،\nZEENVARO Concierge`
                          )}
                          size="sm" 
                          className="bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs"
                        >
                          Send
                        </Button>
                      </div>
                      <p className="text-xs text-muted bg-gray-50 p-3 rounded-xl italic text-right">
                        &quot;مرحباً {selectedCustomer.name}، نشكرك على اختيارك لـ ZEENVARO. نأمل أن تكون مستمتعاً بتجربتك الفريدة معنا...&quot;
                      </p>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </>
      )}
    </div>
  );
}
