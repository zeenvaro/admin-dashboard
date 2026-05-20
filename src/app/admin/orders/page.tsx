'use client';

import { useEffect, useState, useMemo } from 'react';
import { getOrders, updateOrderStatus, getShippingCompanies, updateOrderShipping } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import OrderCommunicationPanel from '@/components/admin/OrderCommunicationPanel';
import { 
  Search, 
  Filter, 
  MessageCircle, 
  FileDown, 
  Eye, 
  CheckCircle, 
  Truck, 
  XCircle, 
  Clock, 
  CreditCard,
  RefreshCcw,
  Calendar,
  Users,
  DollarSign,
  Package
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const STATUS_OPTIONS = [
  { s: 'pending', icon: Clock, label: 'Pending', color: 'bg-orange-100 text-orange-700' },
  { s: 'confirmed', icon: CheckCircle, label: 'Confirmed', color: 'bg-blue-100 text-blue-700' },
  { s: 'paid', icon: CreditCard, label: 'Paid', color: 'bg-green-100 text-green-700' },
  { s: 'shipped', icon: Truck, label: 'Shipped', color: 'bg-purple-100 text-purple-700' },
  { s: 'delivered', icon: CheckCircle, label: 'Delivered', color: 'bg-emerald-100 text-emerald-700' },
  { s: 'cancelled', icon: XCircle, label: 'Cancelled', color: 'bg-red-100 text-red-700' },
  { s: 'refunded', icon: RefreshCcw, label: 'Refunded', color: 'bg-gray-100 text-gray-700' },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  // Search and Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  
  // Shipping State
  const [shippingCompanies, setShippingCompanies] = useState<any[]>([]);
  const [shippingForm, setShippingForm] = useState({
    shipping_company: '',
    tracking_number: '',
    shipping_status: 'preparing'
  });
  const [savingShipping, setSavingShipping] = useState(false);

  useEffect(() => {
    loadOrders();
    loadShippingCompanies();
  }, []);

  async function loadShippingCompanies() {
    const companies = await getShippingCompanies();
    setShippingCompanies(companies);
  }

  async function loadOrders() {
    setLoading(true);
    try {
      const data = await getOrders();
      setOrders(data || []);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateOrderStatus(id, newStatus);
      toast.success(`Order status updated to ${newStatus}`);
      loadOrders();
      if (selectedOrder?.id === id) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customer_phone?.includes(searchQuery) ||
        order.customer_email?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesPayment = paymentFilter === 'all' || order.payment_method === paymentFilter;
      
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const orderDate = new Date(order.created_at);
        const now = new Date();
        if (dateFilter === 'today') {
          matchesDate = orderDate.toDateString() === now.toDateString();
        } else if (dateFilter === 'week') {
          const weekAgo = new Date(now.setDate(now.getDate() - 7));
          matchesDate = orderDate >= weekAgo;
        } else if (dateFilter === 'month') {
          const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
          matchesDate = orderDate >= monthAgo;
        }
      }

      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });
  }, [orders, searchQuery, statusFilter, paymentFilter, dateFilter]);

  const exportToCSV = () => {
    const headers = ['Order ID', 'Customer', 'Phone', 'Email', 'City', 'Total', 'Status', 'Payment', 'Date'];
    const rows = filteredOrders.map(o => [
      `#ORD-${o.id.replace(/^ord-?/i, '').slice(0,8).toUpperCase()}`,
      o.customer_name,
      o.customer_phone,
      o.customer_email || 'N/A',
      o.city,
      `${o.total} MAD`,
      o.status,
      o.payment_method,
      new Date(o.created_at).toLocaleDateString()
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `zeenvaro_orders_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Orders exported successfully');
  };

  const getStatusStyle = (status: string) => {
    return STATUS_OPTIONS.find(o => o.s === status)?.color || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Order Management</span>
          </div>
          <h1 className="text-4xl font-heading font-bold text-dark tracking-tight">Ritual Orders</h1>
        </div>
        <Button onClick={exportToCSV} variant="outline" className="h-14 px-8 text-[11px] font-bold uppercase tracking-widest gap-3 hover:bg-primary hover:text-white transition-all shadow-sm">
          <FileDown size={18} /> Export CSV
        </Button>
      </div>

      <Card className="p-0 overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
        {/* Search & Filters Bar */}
        <div className="p-8 border-b border-gray-50 flex flex-col xl:flex-row gap-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-14 h-14 bg-gray-50/50 border-none rounded-[20px] focus:ring-2 ring-primary/10 transition-all text-sm font-medium" 
              placeholder="Search by name, phone, email, or order ID..." 
            />
          </div>
          <div className="flex flex-wrap gap-3">
             <select 
               value={statusFilter}
               onChange={(e) => setStatusFilter(e.target.value)}
               className="h-14 px-6 bg-gray-50/50 border-none rounded-[20px] text-[11px] font-bold uppercase tracking-widest focus:ring-2 ring-primary/10 transition-all cursor-pointer"
             >
               <option value="all">All Statuses</option>
               {STATUS_OPTIONS.map(o => <option key={o.s} value={o.s}>{o.label}</option>)}
             </select>
             
             <select 
               value={paymentFilter}
               onChange={(e) => setPaymentFilter(e.target.value)}
               className="h-14 px-6 bg-gray-50/50 border-none rounded-[20px] text-[11px] font-bold uppercase tracking-widest focus:ring-2 ring-primary/10 transition-all cursor-pointer"
             >
               <option value="all">All Payments</option>
               <option value="cod">Cash on Delivery</option>
               <option value="paypal">PayPal</option>
               <option value="card">Bank Card</option>
               <option value="cashplus">Cash Plus</option>
               <option value="wafacash">Wafacash</option>
               <option value="baridcash">Barid Cash</option>
               <option value="transfer">Bank Transfer</option>
             </select>

             <select 
               value={dateFilter}
               onChange={(e) => setDateFilter(e.target.value)}
               className="h-14 px-6 bg-gray-50/50 border-none rounded-[20px] text-[11px] font-bold uppercase tracking-widest focus:ring-2 ring-primary/10 transition-all cursor-pointer"
             >
               <option value="all">All Time</option>
               <option value="today">Today</option>
               <option value="week">This Week</option>
               <option value="month">This Month</option>
             </select>

             <Button 
               variant="outline" 
               className="h-14 w-14 p-0 rounded-[20px]"
               onClick={() => {
                 setSearchQuery('');
                 setStatusFilter('all');
                 setPaymentFilter('all');
                 setDateFilter('all');
               }}
             >
               <RefreshCcw size={18} className="text-muted" />
             </Button>
          </div>
        </div>

        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full text-left rtl:text-right border-separate border-spacing-y-3">
            <thead className="text-muted text-[10px] uppercase tracking-[0.2em]">
              <tr>
                <th className="px-6 py-4 font-bold">Order</th>
                <th className="px-6 py-4 font-bold">Customer</th>
                <th className="px-6 py-4 font-bold">Timeline</th>
                <th className="px-6 py-4 font-bold">Value</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold text-right rtl:text-left">Details</th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <div className="w-8 h-8 border-4 border-primary/10 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Loading Rituals...</p>
                  </td>
                </tr>
              ) : filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="group hover:bg-gray-50/50 transition-all duration-300">
                    <td className="px-6 py-5 first:rounded-l-[24px] bg-gray-50/30 group-hover:bg-gray-50 border-y border-l border-transparent group-hover:border-gray-100">
                      <span className="font-bold text-dark tracking-tight">#ORD-{order.id.replace(/^ord-?/i, '').slice(0, 8).toUpperCase()}</span>
                    </td>
                    <td className="px-6 py-5 bg-gray-50/30 group-hover:bg-gray-50 border-y border-transparent group-hover:border-gray-100">
                      <div className="space-y-0.5">
                        <p className="font-bold text-dark tracking-tight">{order.customer_name}</p>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-widest">{order.city}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5 bg-gray-50/30 group-hover:bg-gray-50 border-y border-transparent group-hover:border-gray-100 text-muted text-xs font-bold uppercase tracking-widest">
                      {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-5 bg-gray-50/30 group-hover:bg-gray-50 border-y border-transparent group-hover:border-gray-100 font-bold text-dark text-base">
                      {order.total} <span className="text-[10px] text-muted">MAD</span>
                    </td>
                    <td className="px-6 py-5 bg-gray-50/30 group-hover:bg-gray-50 border-y border-transparent group-hover:border-gray-100">
                      <div className="flex flex-col gap-2 items-start">
                        <span className={`px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-[0.15em] shadow-sm ${getStatusStyle(order.status)}`}>
                          {order.status}
                        </span>
                        {order.shipping_status && order.shipping_status !== 'preparing' && (
                          <span className="px-3 py-1 rounded-md text-[8px] font-bold uppercase tracking-widest bg-[#0F3D2E]/10 text-[#0F3D2E] border border-[#0F3D2E]/20 flex items-center gap-1">
                            <Truck size={10} /> {order.shipping_status}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5 last:rounded-r-[24px] bg-gray-50/30 group-hover:bg-gray-50 border-y border-r border-transparent group-hover:border-gray-100 text-right rtl:text-left">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <button 
                          onClick={() => { 
                            setSelectedOrder(order); 
                            setShippingForm({
                              shipping_company: order.shipping_company || '',
                              tracking_number: order.tracking_number || '',
                              shipping_status: order.shipping_status || 'preparing'
                            });
                            setIsDetailsOpen(true); 
                          }}
                          className="p-3 bg-white hover:bg-primary hover:text-white text-primary rounded-xl transition-all shadow-sm border border-gray-100"
                        >
                          <Eye size={18} />
                        </button>
                        <a 
                          href={`https://wa.me/${(order.customer_phone || '').replace(/\D/g, '')}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-3 bg-white hover:bg-emerald-500 hover:text-white text-emerald-500 rounded-xl transition-all shadow-sm border border-gray-100"
                        >
                          <MessageCircle size={18} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-20 text-center text-muted font-bold uppercase tracking-[0.2em] italic">No transaction records found matching your criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Order Details Modal */}
      <Modal 
        isOpen={isDetailsOpen} 
        onClose={() => setIsDetailsOpen(false)} 
        title={`Ritual Details #ORD-${selectedOrder?.id.replace(/^ord-?/i, '').slice(0,8).toUpperCase()}`}
        className="max-w-4xl rounded-[40px]"
      >
        {selectedOrder && (
          <div className="space-y-10 py-4">
            <div className="grid md:grid-cols-2 gap-10">
               <div className="space-y-6">
                  <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                    <Users size={14} className="text-accent" /> Customer Profile
                  </h3>
                  <div className="p-8 bg-gray-50/50 rounded-[32px] space-y-4 border border-gray-100">
                     <div className="flex justify-between items-start">
                        <div>
                           <p className="text-xl font-heading font-bold text-primary tracking-tight">{selectedOrder.customer_name}</p>
                           <p className="text-sm text-muted font-medium mt-1">{selectedOrder.customer_email || 'No email provided'}</p>
                        </div>
                        <a 
                          href={`tel:${selectedOrder.customer_phone}`}
                          className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-primary shadow-sm border border-gray-100 hover:scale-110 transition-transform"
                        >
                          <MessageCircle size={18} />
                        </a>
                     </div>
                     <div className="pt-4 border-t border-gray-100">
                        <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-2">Delivery Address</p>
                        <p className="text-sm text-dark font-medium leading-relaxed">{selectedOrder.address}, {selectedOrder.city}</p>
                        <p className="text-sm text-dark font-medium mt-1">{selectedOrder.customer_phone}</p>
                     </div>
                  </div>
               </div>
               
               <div className="space-y-6">
                  <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                    <DollarSign size={14} className="text-accent" /> Financial Snapshot
                  </h3>
                  <div className="p-8 bg-primary text-white rounded-[32px] space-y-4 shadow-xl shadow-primary/10 relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-8 opacity-[0.05]">
                        <CreditCard size={100} />
                     </div>
                     <div className="relative z-10 space-y-6">
                        <div className="flex justify-between items-center">
                           <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Status</span>
                           <span className={`px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-[0.15em] shadow-lg ${getStatusStyle(selectedOrder.status)}`}>
                              {selectedOrder.status}
                           </span>
                        </div>
                        <div className="flex justify-between items-center">
                           <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Payment Method</span>
                           <span className="text-sm font-bold tracking-tight">
                             {(() => {
                               const pm = selectedOrder.payment_method?.toLowerCase();
                               if (pm === 'cod') return 'Cash on Delivery';
                               if (pm === 'paypal') return 'PayPal';
                               if (pm === 'card') return 'Bank Card';
                               if (pm === 'cashplus') return 'Cash Plus';
                               if (pm === 'wafacash') return 'Wafacash';
                               if (pm === 'baridcash') return 'Barid Cash';
                               if (pm === 'transfer') return 'Bank Transfer';
                               return selectedOrder.payment_method || 'N/A';
                             })()}
                           </span>
                        </div>
                        <div className="border-t border-white/10 pt-6 flex justify-between items-baseline">
                           <span className="text-sm font-bold">Total Investment</span>
                           <span className="text-3xl font-heading font-bold text-accent">{selectedOrder.total} <span className="text-sm">MAD</span></span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Order Items */}
            <div className="space-y-6">
               <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                 <Package size={14} className="text-accent" /> Ritual Components
               </h3>
               <div className="bg-gray-50/50 rounded-[32px] overflow-hidden border border-gray-100">
                  <table className="w-full text-left rtl:text-right">
                     <thead className="bg-gray-100/50 text-[10px] font-bold text-muted uppercase tracking-widest">
                        <tr>
                           <th className="px-8 py-4">Product</th>
                           <th className="px-8 py-4 text-center">Qty</th>
                           <th className="px-8 py-4 text-right">Price</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100 text-sm font-medium">
                        {selectedOrder.order_items?.map((item: any, i: number) => (
                           <tr key={i} className="hover:bg-white transition-colors">
                              <td className="px-8 py-5 text-dark font-bold">{item.product_name || 'Premium Wellness Product'}</td>
                              <td className="px-8 py-5 text-center text-muted">{item.quantity}</td>
                              <td className="px-8 py-5 text-right text-dark font-bold">{item.price} MAD</td>
                           </tr>
                        ))}
                        {(!selectedOrder.order_items || selectedOrder.order_items.length === 0) && (
                           <tr>
                              <td colSpan={3} className="px-8 py-10 text-center text-muted italic font-medium">Item details not available for this record.</td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
            </div>

            <div className="space-y-6">
               <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                 <RefreshCcw size={14} className="text-accent" /> Orchestrate Ritual Status
               </h3>
               <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {STATUS_OPTIONS.map(btn => (
                    <button 
                      key={btn.s}
                      onClick={() => handleStatusChange(selectedOrder.id, btn.s)}
                      className={`flex flex-col items-center justify-center gap-3 p-4 rounded-[24px] text-[10px] font-bold uppercase tracking-widest transition-all duration-300 border ${
                        selectedOrder.status === btn.s 
                        ? 'bg-primary text-white border-primary shadow-xl shadow-primary/20 scale-105' 
                        : 'bg-white text-muted border-gray-100 hover:border-primary/20 hover:bg-primary/5'
                      }`}
                    >
                      <btn.icon size={20} strokeWidth={1.5} />
                      {btn.label}
                    </button>
                  ))}
               </div>
            </div>
            <div className="space-y-6">
               <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2">
                 <Truck size={14} className="text-accent" /> Shipping & Fulfillment
               </h3>
               <div className="p-8 bg-gray-50/50 rounded-[32px] space-y-6 border border-gray-100">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Shipping Company</label>
                      <select 
                        value={shippingForm.shipping_company}
                        onChange={(e) => setShippingForm({...shippingForm, shipping_company: e.target.value})}
                        className="w-full h-12 px-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium outline-none bg-white"
                      >
                        <option value="">Select Company</option>
                        {shippingCompanies.map(c => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Tracking Number</label>
                      <input 
                        type="text"
                        value={shippingForm.tracking_number}
                        onChange={(e) => setShippingForm({...shippingForm, tracking_number: e.target.value})}
                        placeholder="e.g. AM123456789"
                        className="w-full h-12 px-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Shipping Status</label>
                      <select 
                        value={shippingForm.shipping_status}
                        onChange={(e) => setShippingForm({...shippingForm, shipping_status: e.target.value})}
                        className="w-full h-12 px-4 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium outline-none bg-white"
                      >
                        <option value="preparing">Preparing</option>
                        <option value="shipped">Shipped</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="returned">Returned</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                    <div className="text-xs text-muted flex flex-col gap-1">
                      {selectedOrder.tracking_url ? (
                        <a href={selectedOrder.tracking_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-bold flex items-center gap-1"><Truck size={12}/> Track Shipment</a>
                      ) : (
                        <span>No tracking URL generated</span>
                      )}
                      <a href={`/en/track-order?q=${selectedOrder.id}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline font-bold flex items-center gap-1"><Eye size={12}/> Customer View</a>
                    </div>
                    <Button 
                      onClick={async () => {
                        setSavingShipping(true);
                        try {
                          const company = shippingCompanies.find(c => c.name === shippingForm.shipping_company);
                          const url = company?.tracking_url_template && shippingForm.tracking_number
                            ? company.tracking_url_template.replace('{tracking_number}', shippingForm.tracking_number) 
                            : '';
                          
                          await updateOrderShipping(selectedOrder.id, {
                            ...shippingForm,
                            tracking_url: url
                          });
                          toast.success('Shipping details updated successfully');
                          loadOrders();
                          setSelectedOrder({...selectedOrder, ...shippingForm, tracking_url: url});
                        } catch (err) {
                          toast.error('Failed to update shipping');
                        } finally {
                          setSavingShipping(false);
                        }
                      }}
                      disabled={savingShipping}
                      className="px-8 rounded-xl h-12 text-[10px] font-bold uppercase tracking-widest"
                    >
                      {savingShipping ? 'Saving...' : 'Save Shipping Details'}
                    </Button>
                  </div>
               </div>
            </div>
            
            <OrderCommunicationPanel 
              order={selectedOrder} 
              onUpdate={loadOrders} 
            />

            <div className="flex justify-end pt-6">
               <Button onClick={() => setIsDetailsOpen(false)} className="h-16 px-12 rounded-2xl text-[11px] font-bold uppercase tracking-widest shadow-xl shadow-primary/10">
                 Complete Review
               </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
