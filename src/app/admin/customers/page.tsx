'use client';

import { useEffect, useState } from 'react';
import { getCustomers, getOrders, supabase } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-hot-toast';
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
  ArrowRight,
  Filter,
  Send,
  MessageCircle,
  Loader2,
  AlertCircle,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSegmentFilter, setSelectedSegmentFilter] = useState<string>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [sidebarTab, setSidebarTab] = useState<'profile' | 'orders' | 'whatsapp'>('profile');
  
  // Custom message modal state
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [modalTargetType, setModalTargetType] = useState<'single' | 'segment'>('single');
  const [modalChannel, setModalChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [messageSubject, setMessageSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  // Dynamic unique segments list
  const [allSegments, setAllSegments] = useState<string[]>([]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [customersData, ordersData] = await Promise.all([
          getCustomers(),
          getOrders()
        ]);
        setCustomers(customersData);
        setOrders(ordersData);

        // Extract unique segment names from loaded database records
        const uniqueSegs = new Set<string>();
        customersData.forEach((c: any) => {
          if (c.customer_segments && Array.isArray(c.customer_segments)) {
            c.customer_segments.forEach((cs: any) => {
              if (cs.segment) uniqueSegs.add(cs.segment);
            });
          }
        });
        setAllSegments(Array.from(uniqueSegs));
      } catch (err) {
        console.error('Failed to load customers page data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtering Logic
  const filteredCustomers = customers.filter(c => {
    // Search query matching
    const matchesSearch = 
      c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone?.includes(searchQuery) ||
      c.city?.toLowerCase().includes(searchQuery.toLowerCase());

    // Segment filter matching
    if (selectedSegmentFilter === 'all') return matchesSearch;
    
    const hasDbSegment = c.customer_segments?.some((cs: any) => cs.segment === selectedSegmentFilter);
    return matchesSearch && hasDbSegment;
  });

  // Global calculations
  const totalCustomers = customers.length;
  const totalSpent = customers.reduce((sum, c) => sum + (Number(c.total_spent) || 0), 0);
  const totalOrders = customers.reduce((sum, c) => sum + (Number(c.total_orders) || 0), 0);
  const globalAOV = totalOrders > 0 ? (totalSpent / totalOrders).toFixed(1) : '0';
  const vipCount = customers.filter(c => (Number(c.total_spent) || 0) >= 1500).length;

  function exportCSV() {
    const headers = ['Name', 'Email', 'Phone', 'City', 'Total Orders', 'Total Spent (MAD)', 'Last Order Date', 'Database Segments'];
    const rows = filteredCustomers.map(c => {
      const segNames = c.customer_segments?.map((cs: any) => cs.segment).join(" | ") || 'None';
      return [
        c.name || 'N/A',
        c.email || 'N/A',
        c.phone || 'N/A',
        c.city || 'N/A',
        c.total_orders || 0,
        c.total_spent || 0,
        c.last_order_date ? new Date(c.last_order_date).toLocaleDateString() : 'N/A',
        segNames
      ];
    });
    
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + headers.join(",") + "\n" 
      + rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `zeenvaro_crm_${selectedSegmentFilter}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handleWhatsAppRedirect(phone: string, templateText?: string) {
    if (!phone) return;
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const url = templateText 
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(templateText)}`
      : `https://wa.me/${cleanPhone}`;
    window.open(url, '_blank');
  }

  // Trigger broadcast / custom message sender
  const handleSendBroadcast = async () => {
    if (!messageBody) {
      toast.error('Message content cannot be blank');
      return;
    }

    let targets: any[] = [];
    if (modalTargetType === 'single') {
      if (!selectedCustomer) return;
      targets = [selectedCustomer];
    } else {
      targets = filteredCustomers;
    }

    if (targets.length === 0) {
      toast.error('No customers found matching target list');
      return;
    }

    setSendingBroadcast(true);
    let successCount = 0;
    let failCount = 0;

    const endpoint = modalChannel === 'whatsapp' ? '/api/whatsapp/send' : '/api/email/send';

    toast.loading(`Dispatching ${targets.length} messages...`, { id: 'broadcast-toast' });

    for (const target of targets) {
      try {
        const payload: any = {
          orderId: 'ABANDONED-CART-MOCK', // mock recovery or custom flow context
          cartContext: {
            name: target.name || 'Valued Client',
            phone: target.phone || '',
            email: target.email || '',
            locale: target.locale || 'ar',
            cartId: 'custom-broadcast'
          }
        };

        if (modalChannel === 'whatsapp') {
          payload.messageType = 'custom';
          payload.customMessage = messageBody;
        } else {
          payload.emailType = 'custom';
          payload.customSubject = messageSubject || 'ZEENVARO Concierge Care';
          payload.customMessage = messageBody;
        }

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          successCount++;
        } else {
          failCount++;
        }
      } catch (err) {
        console.error('Error dispatching message to:', target.email || target.phone, err);
        failCount++;
      }
    }

    setSendingBroadcast(false);
    setShowMessageModal(false);
    setMessageBody('');
    setMessageSubject('');

    toast.success(`Broadcast Complete: ${successCount} sent successfully. ${failCount} failed.`, { id: 'broadcast-toast', duration: 5000 });
  };

  // Filter orders for selected customer
  const customerOrders = selectedCustomer 
    ? orders.filter(o => 
        (selectedCustomer.phone && o.customer_phone === selectedCustomer.phone) || 
        (selectedCustomer.email && o.customer_email === selectedCustomer.email)
      )
    : [];

  return (
    <div className="relative space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-primary">Customers & CRM</h1>
          <p className="text-xs text-muted font-bold uppercase tracking-wider mt-1">Analyze value segments and engage VIP clients directly</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => {
              setModalTargetType('segment');
              setShowMessageModal(true);
            }}
            className="bg-primary text-white hover:bg-primary-dark rounded-2xl px-5 py-3 text-xs uppercase tracking-widest font-bold flex items-center gap-2"
          >
            <Send size={14} /> Send Broadcast
          </Button>
          <Button onClick={exportCSV} variant="outline" className="gap-2 rounded-2xl border-gray-200 text-xs px-5 py-3 font-bold uppercase tracking-wider bg-white">
            <Download size={14} /> Export CSV
          </Button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/5 text-primary rounded-2xl flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Total Active Clients</p>
            <p className="text-2xl font-bold text-primary mt-1">{totalCustomers}</p>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center gap-4">
          <div className="w-14 h-14 bg-[#D4AF37]/10 text-[#D4AF37] rounded-2xl flex items-center justify-center">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Average Order Value (AOV)</p>
            <p className="text-2xl font-bold text-primary mt-1">{globalAOV} MAD</p>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-500/10 text-amber-600 rounded-2xl flex items-center justify-center">
            <Star size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">VIP Segment (Spent &ge; 1.5k)</p>
            <p className="text-2xl font-bold text-primary mt-1">{vipCount} Members</p>
          </div>
        </Card>
      </div>

      {/* Main Customers List */}
      <Card className="p-0 overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 bg-gray-50 border-none rounded-2xl text-xs font-semibold" 
              placeholder="Search by name, email, phone, or city..." 
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Filter size={14} className="text-muted" />
            <span className="text-[10px] font-bold text-muted uppercase tracking-wider mr-1">Filter segment:</span>
            <select
              value={selectedSegmentFilter}
              onChange={(e) => setSelectedSegmentFilter(e.target.value)}
              className="bg-gray-50 border-none rounded-2xl px-4 py-3.5 text-xs font-bold text-primary uppercase tracking-widest focus:outline-none focus:ring-0 cursor-pointer"
            >
              <option value="all">All Customer Segments</option>
              {allSegments.map(seg => (
                <option key={seg} value={seg}>{seg}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right border-collapse">
            <thead className="bg-gray-50/50 text-muted text-[10px] uppercase tracking-widest font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Customer Details & Segments</th>
                <th className="px-8 py-4">Contact Info</th>
                <th className="px-8 py-4">Order Count</th>
                <th className="px-8 py-4">Lifetime Spent</th>
                <th className="px-8 py-4 text-right rtl:text-left">Engage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Client Database...</td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted italic">No clients found matching the selected filter.</td></tr>
              ) : (
                filteredCustomers.map((customer) => {
                  return (
                    <tr 
                      key={customer.id} 
                      onClick={() => { setSelectedCustomer(customer); setSidebarTab('profile'); }}
                      className="hover:bg-gray-50/70 transition-all cursor-pointer group"
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors shrink-0">
                            <User size={18} />
                          </div>
                          <div>
                            <p className="font-bold text-primary text-sm group-hover:text-primary-dark transition-colors">{customer.name || 'Unknown'}</p>
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {/* Database Dynamic Segments */}
                              {customer.customer_segments && customer.customer_segments.map((cs: any) => (
                                <span key={cs.segment} className="px-2 py-0.5 text-[8px] font-bold rounded-full bg-primary/10 text-primary border border-primary/20">
                                  {cs.segment}
                                </span>
                              ))}
                              {(!customer.customer_segments || customer.customer_segments.length === 0) && (
                                <span className="px-2 py-0.5 text-[8px] font-bold rounded-full bg-gray-100 text-gray-500 border border-gray-200">
                                  New Client
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 space-y-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                          <Mail size={12} className="text-gray-400 shrink-0" /> {customer.email || '-'}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                          <Phone size={12} className="text-gray-400 shrink-0" /> {customer.phone || '-'}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted tracking-widest uppercase mt-0.5 font-bold">
                          <MapPin size={10} className="shrink-0" /> {customer.city || 'No City'}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <ShoppingBag size={14} className="text-primary" />
                          <span className="font-bold text-gray-800">{customer.total_orders || 0}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[9px] text-muted tracking-widest uppercase mt-1 font-bold">
                          <Calendar size={10} /> {customer.last_order_date ? new Date(customer.last_order_date).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                      <td className="px-8 py-5 font-bold text-primary">
                        {customer.total_spent || 0} MAD
                      </td>
                      <td className="px-8 py-5 text-right rtl:text-left" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end items-center gap-2">
                          <Button 
                            onClick={() => { setSelectedCustomer(customer); setSidebarTab('profile'); }}
                            variant="outline" 
                            size="sm"
                            className="rounded-xl border-gray-200 text-[10px] font-bold uppercase tracking-wider py-1.5 px-3 bg-white"
                          >
                            CRM Profile
                          </Button>
                          <Button
                            onClick={() => {
                              setSelectedCustomer(customer);
                              setModalTargetType('single');
                              setShowMessageModal(true);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest py-1.5 px-3 flex items-center gap-1"
                          >
                            <Send size={10} /> Contact
                          </Button>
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
          <div 
            onClick={() => setSelectedCustomer(null)}
            className="fixed inset-0 bg-dark/20 backdrop-blur-xs z-40 transition-opacity animate-in fade-in"
          />

          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/5 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-primary leading-tight">{selectedCustomer.name || 'Customer Details'}</h2>
                  <p className="text-[10px] text-muted tracking-widest uppercase mt-0.5 font-bold">#{selectedCustomer.id.slice(0, 8)}</p>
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
            <div className="px-6 py-4 bg-gray-50 flex flex-col gap-1 border-b border-gray-100">
              <span className="text-[9px] text-muted font-bold uppercase tracking-widest">Active Client Segments</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {selectedCustomer.customer_segments && selectedCustomer.customer_segments.map((cs: any) => (
                  <span key={cs.segment} className="px-2.5 py-1 text-[9px] font-bold rounded-full bg-primary/10 text-primary border border-primary/20">
                    {cs.segment}
                  </span>
                ))}
                {(!selectedCustomer.customer_segments || selectedCustomer.customer_segments.length === 0) && (
                  <span className="px-2.5 py-1 text-[9px] font-bold rounded-full bg-gray-100 text-gray-500 border border-gray-200">
                    New Client
                  </span>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 px-6 gap-6 bg-white shrink-0">
              {[
                { id: 'profile', label: 'Overview' },
                { id: 'orders', label: `Orders (${customerOrders.length})` },
                { id: 'whatsapp', label: 'Quick Connect' }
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

            {/* Sidebar body content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {sidebarTab === 'profile' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-[9px] font-bold text-muted uppercase tracking-widest">Lifetime Value</p>
                      <p className="text-lg font-bold text-primary mt-1">{selectedCustomer.total_spent || 0} MAD</p>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4">
                      <p className="text-[9px] font-bold text-muted uppercase tracking-widest">Average Order</p>
                      <p className="text-lg font-bold text-primary mt-1">
                        {selectedCustomer.total_orders > 0 
                          ? ((selectedCustomer.total_spent || 0) / selectedCustomer.total_orders).toFixed(1) 
                          : 0} MAD
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest border-b border-gray-100 pb-2">Information</h3>
                    
                    <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                      <Mail size={16} className="text-gray-400 shrink-0" />
                      <span className="truncate">{selectedCustomer.email || 'No email registered'}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                      <Phone size={16} className="text-gray-400 shrink-0" />
                      <span>{selectedCustomer.phone || 'No phone registered'}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                      <MapPin size={16} className="text-gray-400 shrink-0" />
                      <span>{selectedCustomer.city || 'No city registered'}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                      <Calendar size={16} className="text-gray-400 shrink-0" />
                      <span>
                        First order: {selectedCustomer.created_at ? new Date(selectedCustomer.created_at).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {sidebarTab === 'orders' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {customerOrders.length === 0 ? (
                    <div className="text-center py-12 text-muted">
                      <ShoppingBag size={32} className="mx-auto mb-2 opacity-40" />
                      <p className="text-xs italic">No orders found in table history.</p>
                    </div>
                  ) : (
                    customerOrders.map((order) => (
                      <div key={order.id} className="border border-gray-100 rounded-2xl p-4 hover:border-primary/20 transition-all space-y-3 bg-white">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-primary text-sm">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-[10px] text-muted font-semibold">{new Date(order.created_at).toLocaleDateString()}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest ${
                            order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            order.status === 'pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 
                            'bg-gray-100 text-gray-700 border border-gray-200'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-gray-50 text-xs font-semibold">
                          <span className="text-muted">{order.payment_method || 'COD'}</span>
                          <span className="font-bold text-primary">{order.total} MAD</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {sidebarTab === 'whatsapp' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 text-xs text-emerald-800 space-y-1.5">
                    <p className="font-bold uppercase tracking-wider">Direct Concierge Connect</p>
                    <p className="opacity-90 leading-relaxed font-semibold">
                      Select one of our premium prepared messages to immediately engage this customer on WhatsApp.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Template English */}
                    <div className="border border-gray-100 rounded-2xl p-4 bg-white hover:border-emerald-500/20 transition-all space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-primary tracking-widest uppercase">English VIP Greeting</span>
                        <Button 
                          onClick={() => handleWhatsAppRedirect(
                            selectedCustomer.phone, 
                            `Dear ${selectedCustomer.name},\n\nThank you for choosing ZEENVARO. We hope you are enjoying your premium wellness ritual. Please let us know if there is anything we can do to elevate your experience.\n\nWarm regards,\nZEENVARO Concierge`
                          )}
                          size="sm" 
                          className="bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[10px] px-3 py-1.5 font-bold uppercase tracking-wider"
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
                          onClick={() => handleWhatsAppRedirect(
                            selectedCustomer.phone, 
                            `Bonjour ${selectedCustomer.name},\n\nNous espérons que votre rituel de bien-être ZEENVARO vous apporte entière satisfaction. Le Service Concierge reste à votre entière disposition pour vos prochaines commandes.\n\nCordialement,\nZEENVARO Concierge`
                          )}
                          size="sm" 
                          className="bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[10px] px-3 py-1.5 font-bold uppercase tracking-wider"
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
                          onClick={() => handleWhatsAppRedirect(
                            selectedCustomer.phone, 
                            `مرحباً ${selectedCustomer.name}،\n\nنشكرك على اختيارك لـ ZEENVARO. نأمل أن تكون مستمتعاً بتجربتك الفريدة معنا. نحن هنا دائماً لتقديم الدعم والخدمة الفاخرة التي تستحقها.\n\nمع كامل تحياتنا،\nZEENVARO Concierge`
                          )}
                          size="sm" 
                          className="bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[10px] px-3 py-1.5 font-bold uppercase tracking-wider"
                        >
                          Send
                        </Button>
                      </div>
                      <p className="text-xs text-muted bg-gray-50 p-3 rounded-xl italic text-right font-medium">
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

      {/* Broadcast Broadcast Custom Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 bg-dark/30 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setShowMessageModal(false)}
            className="absolute inset-0"
          />
          <Card className="p-8 relative z-10 w-full max-w-lg bg-white rounded-[32px] shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="font-heading text-lg font-bold text-primary flex items-center gap-2">
                  <Send size={18} />
                  {modalTargetType === 'single' ? 'Direct Message Dispatch' : 'Segment Broadcast Campaign'}
                </h3>
                <p className="text-[10px] text-muted font-bold uppercase tracking-widest mt-0.5">
                  {modalTargetType === 'single' 
                    ? `To: ${selectedCustomer?.name || 'Customer'}` 
                    : `To Segment: ${selectedSegmentFilter === 'all' ? 'All Clients' : selectedSegmentFilter} (${filteredCustomers.length} targets)`
                  }
                </p>
              </div>
              <button 
                onClick={() => setShowMessageModal(false)}
                className="p-2 hover:bg-gray-50 rounded-xl transition-colors text-muted hover:text-primary"
              >
                <X size={20} />
              </button>
            </div>

            {/* Selector Channel */}
            <div className="grid grid-cols-2 gap-2 bg-gray-50 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setModalChannel('whatsapp')}
                className={`py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-300 ${
                  modalChannel === 'whatsapp'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-muted hover:text-primary'
                }`}
              >
                <MessageCircle size={14} /> WhatsApp
              </button>
              <button
                type="button"
                onClick={() => setModalChannel('email')}
                className={`py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-300 ${
                  modalChannel === 'email'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-muted hover:text-primary'
                }`}
              >
                <Mail size={14} /> Email
              </button>
            </div>

            {/* Input Forms */}
            <div className="space-y-4">
              {modalChannel === 'email' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Email Subject</label>
                  <Input
                    value={messageSubject}
                    onChange={(e) => setMessageSubject(e.target.value)}
                    placeholder="Enter broadcast subject line..."
                    className="rounded-2xl border-gray-100"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Message Content Body</label>
                <textarea
                  rows={6}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder={
                    modalChannel === 'whatsapp'
                      ? 'Type custom WhatsApp copy. Plain text supported...'
                      : 'Type custom Email body copy. HTML is supported...'
                  }
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-xs font-semibold focus:outline-none focus:border-primary transition-all duration-300"
                />
              </div>

              {/* Variables info */}
              <div className="flex gap-2 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl text-[10px] font-bold text-amber-800">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  NOTE: Variables like <span className="text-primary font-black">{'{customer_name}'}</span> will automatically resolve on dispatch based on each customer record.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setShowMessageModal(false)}
                className="rounded-2xl text-xs uppercase tracking-wider font-bold py-3 px-5 border-gray-200 text-muted"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendBroadcast}
                disabled={sendingBroadcast}
                className="bg-primary hover:bg-primary-dark text-white rounded-2xl text-xs uppercase tracking-widest font-bold py-3 px-6 flex items-center gap-2"
              >
                {sendingBroadcast ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {sendingBroadcast ? 'Sending Campaign...' : 'Launch Campaign'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
