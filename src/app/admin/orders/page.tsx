'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { getOrders, updateOrderStatus, getShippingCompanies, updateOrderShipping } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import OrderCommunicationPanel from '@/components/admin/OrderCommunicationPanel';
import {
  Search,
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
  Package,
  ArrowUpDown,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Layers,
  MapPin,
  Phone,
  Mail,
  MoreHorizontal,
  AlertTriangle,
  CheckSquare,
  Square,
  TrendingUp,
  Activity,
  ExternalLink,
  Copy,
  Printer,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { s: 'pending',   icon: Clock,       label: 'Pending',   color: 'bg-amber-50 text-amber-700 border-amber-200',   dot: 'bg-amber-400' },
  { s: 'confirmed', icon: CheckCircle, label: 'Confirmed', color: 'bg-blue-50 text-blue-700 border-blue-200',       dot: 'bg-blue-400' },
  { s: 'paid',      icon: CreditCard,  label: 'Paid',      color: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-400' },
  { s: 'shipped',   icon: Truck,       label: 'Shipped',   color: 'bg-violet-50 text-violet-700 border-violet-200', dot: 'bg-violet-400' },
  { s: 'delivered', icon: CheckCircle, label: 'Delivered', color: 'bg-green-50 text-green-700 border-green-200',    dot: 'bg-green-500' },
  { s: 'cancelled', icon: XCircle,     label: 'Cancelled', color: 'bg-red-50 text-red-700 border-red-200',          dot: 'bg-red-400' },
  { s: 'refunded',  icon: RefreshCcw,  label: 'Refunded',  color: 'bg-gray-50 text-gray-600 border-gray-200',       dot: 'bg-gray-400' },
];

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'Cash on Delivery', paypal: 'PayPal', card: 'Bank Card',
  cashplus: 'Cash Plus', wafacash: 'Wafacash', baridcash: 'Barid Cash', transfer: 'Bank Transfer',
};

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getStatusMeta(status: string) {
  return STATUS_OPTIONS.find(o => o.s === status) || STATUS_OPTIONS[STATUS_OPTIONS.length - 1];
}

function fmtOrderId(id: string) {
  return `#ORD-${id.replace(/^ord-?/i, '').slice(0, 8).toUpperCase()}`;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function KpiCard({ icon: Icon, label, value, sub, accent }: { icon: any; label: string; value: string | number; sub?: string; accent?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[28px] p-7 flex flex-col gap-3 bg-white border border-gray-100 shadow-[0_4px_24px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_32px_rgb(0,0,0,0.07)] transition-all duration-300 group`}>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${accent || 'bg-primary/8'}`}>
        <Icon size={22} className={accent ? 'text-white' : 'text-primary'} strokeWidth={1.8} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-muted uppercase tracking-[0.25em] mb-1">{label}</p>
        <p className="text-3xl font-heading font-bold text-dark tracking-tight">{value}</p>
        {sub && <p className="text-xs text-muted font-medium mt-1">{sub}</p>}
      </div>
      <div className="absolute bottom-0 right-0 w-28 h-28 rounded-full bg-gray-50/60 -mr-10 -mb-10 group-hover:scale-110 transition-transform duration-500" />
    </div>
  );
}

function StatusBadge({ status, size = 'md' }: { status: string; size?: 'sm' | 'md' }) {
  const meta = getStatusMeta(status);
  const px = size === 'sm' ? 'px-2.5 py-1 text-[8px]' : 'px-3.5 py-1.5 text-[9px]';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg font-bold uppercase tracking-[0.12em] border ${px} ${meta.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

function QuickStatusSelect({ orderId, currentStatus, onChange }: { orderId: string; currentStatus: string; onChange: (id: string, s: string) => void }) {
  return (
    <select
      value={currentStatus}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => { e.stopPropagation(); onChange(orderId, e.target.value); }}
      className="text-[9px] font-bold uppercase tracking-widest border border-gray-200 rounded-lg px-2 py-1.5 bg-white cursor-pointer focus:ring-2 ring-primary/20 outline-none hover:border-primary/40 transition-colors"
    >
      {STATUS_OPTIONS.map(o => <option key={o.s} value={o.s}>{o.label}</option>)}
    </select>
  );
}

function OrderTimeline({ order }: { order: any }) {
  const steps = ['pending', 'confirmed', 'paid', 'shipped', 'delivered'];
  const currentIndex = steps.indexOf(order.status);
  const isCancelled = order.status === 'cancelled' || order.status === 'refunded';

  const events = [
    { label: 'Order Placed', time: order.created_at, done: true },
    { label: 'Confirmed', time: currentIndex >= 1 ? order.updated_at : null, done: currentIndex >= 1 },
    { label: 'Payment Received', time: currentIndex >= 2 ? order.updated_at : null, done: currentIndex >= 2 },
    { label: 'Shipped', time: order.shipping_status === 'shipped' ? order.updated_at : null, done: currentIndex >= 3 || order.shipping_status === 'shipped' },
    { label: 'Delivered', time: order.status === 'delivered' ? order.updated_at : null, done: order.status === 'delivered' },
  ];

  if (isCancelled) {
    return (
      <div className="flex items-center gap-4 p-6 bg-red-50 rounded-2xl border border-red-100">
        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
          <XCircle size={18} className="text-red-500" />
        </div>
        <div>
          <p className="font-bold text-red-700 text-sm">Order {order.status === 'refunded' ? 'Refunded' : 'Cancelled'}</p>
          <p className="text-xs text-red-500 font-medium mt-0.5">{fmtDate(order.updated_at || order.created_at)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-1">
      {events.map((ev, i) => (
        <div key={i} className="flex items-start gap-4">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
              ev.done ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-gray-100'
            }`}>
              {ev.done
                ? <CheckCircle size={14} className="text-white" />
                : <div className="w-2 h-2 rounded-full bg-gray-300" />
              }
            </div>
            {i < events.length - 1 && (
              <div className={`w-0.5 h-8 mt-1 rounded-full ${ev.done && events[i+1]?.done ? 'bg-primary/30' : 'bg-gray-100'}`} />
            )}
          </div>
          <div className="pb-6 pt-1">
            <p className={`text-sm font-bold ${ev.done ? 'text-dark' : 'text-muted/50'}`}>{ev.label}</p>
            {ev.time && ev.done && (
              <p className="text-[10px] text-muted font-medium mt-0.5 uppercase tracking-widest">
                {fmtDate(ev.time)} · {fmtTime(ev.time)}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminOrdersPage() {
  const [orders, setOrders]               = useState<any[]>([]);
  const [loading, setLoading]             = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // Filters & Sort
  const [searchQuery,   setSearchQuery]   = useState('');
  const [statusFilter,  setStatusFilter]  = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateFilter,    setDateFilter]    = useState('all');
  const [sortBy,        setSortBy]        = useState<'date_desc' | 'date_asc' | 'value_desc' | 'value_asc' | 'name_asc'>('date_desc');

  // Pagination
  const [pageSize,    setPageSize]    = useState(25);
  const [currentPage, setCurrentPage] = useState(1);

  // Batch select
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [batchStatus, setBatchStatus] = useState('confirmed');
  const [batchLoading, setBatchLoading] = useState(false);

  // Shipping
  const [shippingCompanies, setShippingCompanies] = useState<any[]>([]);
  const [shippingForm, setShippingForm] = useState({ shipping_company: '', tracking_number: '', shipping_status: 'preparing' });
  const [savingShipping, setSavingShipping] = useState(false);

  useEffect(() => { loadOrders(); loadShippingCompanies(); }, []);

  async function loadOrders() {
    setLoading(true);
    try { setOrders((await getOrders()) || []); }
    catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }

  async function loadShippingCompanies() {
    setShippingCompanies(await getShippingCompanies());
  }

  const handleStatusChange = useCallback(async (id: string, newStatus: string) => {
    try {
      await updateOrderStatus(id, newStatus);
      toast.success(`Status → ${newStatus}`);
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
      if (selectedOrder?.id === id) setSelectedOrder((p: any) => ({ ...p, status: newStatus }));
    } catch { toast.error('Failed to update status'); }
  }, [selectedOrder]);

  const handleBatchStatusUpdate = async () => {
    if (!selectedIds.size) return;
    setBatchLoading(true);
    try {
      await Promise.all([...selectedIds].map(id => updateOrderStatus(id, batchStatus)));
      toast.success(`${selectedIds.size} orders updated to ${batchStatus}`);
      setOrders(prev => prev.map(o => selectedIds.has(o.id) ? { ...o, status: batchStatus } : o));
      setSelectedIds(new Set());
    } catch { toast.error('Batch update failed'); }
    finally { setBatchLoading(false); }
  };

  // KPI calculations
  const kpis = useMemo(() => {
    const total    = orders.length;
    const revenue  = orders.reduce((s, o) => s + (parseFloat(o.total) || 0), 0);
    const pending  = orders.filter(o => ['pending', 'confirmed'].includes(o.status)).length;
    const shipped  = orders.filter(o => ['shipped', 'out_for_delivery'].includes(o.shipping_status || o.status)).length;
    return { total, revenue, pending, shipped };
  }, [orders]);

  // Filter + sort + paginate
  const filteredOrders = useMemo(() => {
    let result = orders.filter(order => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || order.id.toLowerCase().includes(q) ||
        order.customer_name?.toLowerCase().includes(q) ||
        order.customer_phone?.includes(q) ||
        order.customer_email?.toLowerCase().includes(q);
      const matchesStatus  = statusFilter  === 'all' || order.status          === statusFilter;
      const matchesPayment = paymentFilter === 'all' || order.payment_method  === paymentFilter;
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const d = new Date(order.created_at), now = new Date();
        if (dateFilter === 'today') matchesDate = d.toDateString() === now.toDateString();
        else if (dateFilter === 'week')  { const w = new Date(now); w.setDate(w.getDate()-7);  matchesDate = d >= w; }
        else if (dateFilter === 'month') { const m = new Date(now); m.setMonth(m.getMonth()-1); matchesDate = d >= m; }
      }
      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === 'date_desc')   return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortBy === 'date_asc')    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortBy === 'value_desc')  return (parseFloat(b.total)||0) - (parseFloat(a.total)||0);
      if (sortBy === 'value_asc')   return (parseFloat(a.total)||0) - (parseFloat(b.total)||0);
      if (sortBy === 'name_asc')    return (a.customer_name||'').localeCompare(b.customer_name||'');
      return 0;
    });

    return result;
  }, [orders, searchQuery, statusFilter, paymentFilter, dateFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage   = Math.min(currentPage, totalPages);
  const pageOrders = filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize);

  const allPageSelected = pageOrders.length > 0 && pageOrders.every(o => selectedIds.has(o.id));
  const somePageSelected = pageOrders.some(o => selectedIds.has(o.id));

  function toggleSelectAll() {
    if (allPageSelected) setSelectedIds(prev => { const n = new Set(prev); pageOrders.forEach(o => n.delete(o.id)); return n; });
    else                  setSelectedIds(prev => { const n = new Set(prev); pageOrders.forEach(o => n.add(o.id)); return n; });
  }

  function toggleRow(id: string) {
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  function openOrder(order: any) {
    setSelectedOrder(order);
    setShippingForm({ shipping_company: order.shipping_company || '', tracking_number: order.tracking_number || '', shipping_status: order.shipping_status || 'preparing' });
    setIsDetailsOpen(true);
  }

  const exportToCSV = (subset?: any[]) => {
    const rows = (subset || filteredOrders).map(o => [
      fmtOrderId(o.id), o.customer_name, o.customer_phone, o.customer_email || 'N/A',
      o.city, `${o.total} MAD`, o.status, PAYMENT_LABELS[o.payment_method] || o.payment_method, fmtDate(o.created_at),
    ]);
    const csv = [['Order ID','Customer','Phone','Email','City','Total','Status','Payment','Date'], ...rows].map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `zeenvaro_orders_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success('Exported successfully');
  };

  const exportSelected = () => {
    const sel = filteredOrders.filter(o => selectedIds.has(o.id));
    if (!sel.length) return toast.error('No orders selected');
    exportToCSV(sel);
  };

  const handlePrintOrders = useCallback((ordersToPrint: any[]) => {
    if (!ordersToPrint.length) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Popup blocked! Please allow popups for printing.');
      return;
    }

    const invoicesHtml = ordersToPrint.map(order => {
      const itemsRows = (order.order_items || []).map((item: any) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #F4F1EC;">${item.product_name || 'Premium Product'}</td>
          <td style="padding: 12px; border-bottom: 1px solid #F4F1EC; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px; border-bottom: 1px solid #F4F1EC; text-align: right;">${Number(item.price).toLocaleString()} MAD</td>
          <td style="padding: 12px; border-bottom: 1px solid #F4F1EC; text-align: right; font-weight: bold;">${(Number(item.price) * Number(item.quantity)).toLocaleString()} MAD</td>
        </tr>
      `).join('');

      return `
        <div class="invoice-page">
          <div class="header">
            <div>
              <div class="logo">ZEENVARO</div>
              <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8F87; margin-top: 4px;">Premium Wellness & Rituals</div>
            </div>
            <div style="text-align: right;">
              <div class="invoice-title">INVOICE</div>
              <div class="order-id">${fmtOrderId(order.id)}</div>
            </div>
          </div>

          <div class="grid">
            <div class="info-block">
              <div class="section-title">Billing & Shipping To</div>
              <p class="name">${order.customer_name}</p>
              <p>${order.address || 'N/A'}</p>
              <p>${order.city || 'N/A'}, Morocco</p>
              <p style="margin-top: 8px;"><strong>Phone:</strong> ${order.customer_phone || 'N/A'}</p>
              ${order.customer_email ? `<p><strong>Email:</strong> ${order.customer_email}</p>` : ''}
            </div>
            <div class="info-block" style="text-align: right;">
              <div class="section-title" style="text-align: right;">Order Information</div>
              <p><strong>Order Date:</strong> ${fmtDate(order.created_at)}</p>
              <p><strong>Order Time:</strong> ${fmtTime(order.created_at)}</p>
              <p><strong>Payment Method:</strong> ${PAYMENT_LABELS[order.payment_method] || order.payment_method}</p>
              <p><strong>Fulfillment Status:</strong> ${order.status.toUpperCase()}</p>
            </div>
          </div>

          <table class="table">
            <thead>
              <tr>
                <th style="text-align: left; padding: 10px 12px; border-bottom: 2px solid #0F3D2E;">Product</th>
                <th style="text-align: center; padding: 10px 12px; border-bottom: 2px solid #0F3D2E; width: 60px;">Qty</th>
                <th style="text-align: right; padding: 10px 12px; border-bottom: 2px solid #0F3D2E; width: 120px;">Unit Price</th>
                <th style="text-align: right; padding: 10px 12px; border-bottom: 2px solid #0F3D2E; width: 120px;">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows.length > 0 ? itemsRows : '<tr><td colspan="4" style="padding: 20px; text-align: center; color: #7A8F87; font-style: italic;">No items found</td></tr>'}
            </tbody>
          </table>

          <div class="summary-box">
            <div class="summary-row">
              <span style="color: #7A8F87;">Subtotal</span>
              <span style="font-weight: 500;">${Number(order.total).toLocaleString()} MAD</span>
            </div>
            <div class="summary-row">
              <span style="color: #7A8F87;">Shipping</span>
              <span style="font-weight: 500;">0.00 MAD</span>
            </div>
            <div class="summary-row total">
               <span>Total Amount</span>
               <span style="color: #0F3D2E;">${Number(order.total).toLocaleString()} MAD</span>
            </div>
          </div>
          <div class="clear"></div>

          <div class="footer-note">
            <p style="margin: 0; font-weight: 600; color: #0F3D2E; margin-bottom: 4px;">Thank you for shopping with ZEENVARO!</p>
            <p style="margin: 0;">For inquiries or support, contact us at hello@zeenvaro.com or WhatsApp: +212 600-000000</p>
          </div>
        </div>
      `;
    }).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Zeenvaro Invoices</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;1,400&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            color: #0F3D2E;
            margin: 0;
            padding: 0;
            background-color: #fff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .invoice-page {
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
            page-break-after: always;
            position: relative;
            min-height: 100vh;
            box-sizing: border-box;
          }
          .invoice-page:last-child {
            page-break-after: avoid;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #0F3D2E;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-family: 'Playfair Display', serif;
            font-size: 28px;
            font-weight: 600;
            letter-spacing: 0.1em;
            color: #0F3D2E;
            text-transform: uppercase;
          }
          .invoice-title {
            font-size: 14px;
            font-weight: 700;
            letter-spacing: 0.2em;
            text-transform: uppercase;
            color: #C7A86B;
            text-align: right;
          }
          .order-id {
            font-family: monospace;
            font-size: 18px;
            font-weight: bold;
            color: #0F3D2E;
            margin-top: 5px;
          }
          .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 40px;
            margin-bottom: 30px;
          }
          .section-title {
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.25em;
            color: #C7A86B;
            border-bottom: 1px solid #E8E2DC;
            padding-bottom: 5px;
            margin-bottom: 12px;
          }
          .info-block p {
            margin: 4px 0;
            font-size: 13px;
            line-height: 1.5;
          }
          .info-block .name {
            font-size: 15px;
            font-weight: 700;
            color: #0F3D2E;
          }
          .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 40px;
          }
          .table th {
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.2em;
            color: #7A8F87;
            text-align: left;
            padding: 10px 12px;
            border-bottom: 1px solid #E8E2DC;
          }
          .table td {
            padding: 12px;
            font-size: 13px;
            border-bottom: 1px solid #F4F1EC;
            color: #0F3D2E;
          }
          .summary-box {
            float: right;
            width: 300px;
            margin-top: -20px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            font-size: 13px;
          }
          .summary-row.total {
            border-top: 2px solid #0F3D2E;
            font-size: 16px;
            font-weight: bold;
            padding-top: 12px;
            margin-top: 4px;
          }
          .footer-note {
            position: absolute;
            bottom: 40px;
            left: 40px;
            right: 40px;
            border-top: 1px solid #E8E2DC;
            padding-top: 15px;
            text-align: center;
            font-size: 11px;
            color: #7A8F87;
            letter-spacing: 0.05em;
          }
          .clear {
            clear: both;
          }
          @media print {
            body {
              background-color: #fff;
            }
            .invoice-page {
              min-height: 100vh;
            }
          }
        </style>
      </head>
      <body>
        ${invoicesHtml}
        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() {
              window.close();
            };
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }, []);

  const printSelected = useCallback(() => {
    const sel = filteredOrders.filter(o => selectedIds.has(o.id));
    if (!sel.length) return toast.error('No orders selected');
    handlePrintOrders(sel);
  }, [filteredOrders, selectedIds, handlePrintOrders]);

  function SortButton({ field, label }: { field: typeof sortBy; label: string }) {
    const active = sortBy === field;
    return (
      <button onClick={() => setSortBy(field)} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${active ? 'bg-primary text-white shadow-md' : 'bg-gray-100 text-muted hover:bg-gray-200'}`}>
        {label}
        {active ? <CheckCircle size={10} /> : <ArrowUpDown size={10} />}
      </button>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Logistics Control</span>
          </div>
          <h1 className="text-4xl font-heading font-bold text-dark tracking-tight">Orders</h1>
          <p className="text-sm text-muted font-medium mt-1">{orders.length} total orders · {filteredOrders.length} matching</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => exportToCSV()} variant="outline" className="h-12 px-6 text-[10px] font-bold uppercase tracking-widest gap-2 hover:bg-primary hover:text-white transition-all">
            <FileDown size={16} /> Export All
          </Button>
          <Button onClick={loadOrders} variant="outline" className="h-12 w-12 p-0 rounded-2xl">
            <RefreshCcw size={16} className="text-muted" />
          </Button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard icon={Layers}    label="Total Orders"      value={kpis.total}                          sub="All time records"            accent="bg-primary/10" />
        <KpiCard icon={DollarSign} label="Gross Revenue"    value={`${kpis.revenue.toLocaleString()} MAD`} sub="Sum of all order values"   accent="bg-emerald-500" />
        <KpiCard icon={Clock}     label="Awaiting Action"   value={kpis.pending}                        sub="Pending + Confirmed"         accent="bg-amber-400" />
        <KpiCard icon={Truck}     label="Active Shipments"  value={kpis.shipped}                        sub="Shipped + Out for delivery"  accent="bg-violet-500" />
      </div>

      {/* ── Floating Batch Bar ── */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-dark text-white px-8 py-4 rounded-full shadow-2xl shadow-dark/20 animate-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-2">
            <CheckSquare size={18} className="text-accent" />
            <span className="font-bold text-sm">{selectedIds.size} selected</span>
          </div>
          <div className="w-px h-6 bg-white/20" />
          <select
            value={batchStatus}
            onChange={e => setBatchStatus(e.target.value)}
            className="bg-white/10 border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl px-4 py-2 outline-none cursor-pointer"
          >
            {STATUS_OPTIONS.map(o => <option key={o.s} value={o.s} className="text-dark bg-white">{o.label}</option>)}
          </select>
          <button onClick={handleBatchStatusUpdate} disabled={batchLoading} className="bg-accent text-dark font-bold text-[10px] uppercase tracking-widest px-6 py-2.5 rounded-full hover:scale-105 transition-transform disabled:opacity-60">
            {batchLoading ? 'Updating…' : 'Update Status'}
          </button>
          <button onClick={exportSelected} className="bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-full hover:bg-white/20 transition-colors flex items-center gap-1.5">
            <FileDown size={13} /> Export
          </button>
          <button onClick={printSelected} className="bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-full hover:bg-white/20 transition-colors flex items-center gap-1.5">
            <Printer size={13} /> Print
          </button>
          <button onClick={() => setSelectedIds(new Set())} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
            <XCircle size={16} />
          </button>
        </div>
      )}

      {/* ── Main Table Card ── */}
      <Card className="p-0 overflow-hidden border-none shadow-[0_4px_40px_rgb(0,0,0,0.03)] bg-white rounded-[36px]">

        {/* Filters Bar */}
        <div className="p-6 border-b border-gray-50 flex flex-col xl:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-11 h-12 bg-gray-50/70 border-none rounded-2xl text-sm font-medium focus:ring-2 ring-primary/10 transition-all outline-none"
              placeholder="Search by name, phone, email, or order ID…"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { val: statusFilter,  set: (v: string) => { setStatusFilter(v);  setCurrentPage(1); }, options: [['all','All Statuses'], ...STATUS_OPTIONS.map(o => [o.s, o.label])] },
              { val: paymentFilter, set: (v: string) => { setPaymentFilter(v); setCurrentPage(1); }, options: [['all','All Payments'],['cod','COD'],['card','Card'],['paypal','PayPal'],['cashplus','Cash Plus'],['wafacash','Wafacash'],['baridcash','Barid Cash'],['transfer','Transfer']] },
              { val: dateFilter,    set: (v: string) => { setDateFilter(v);    setCurrentPage(1); }, options: [['all','All Time'],['today','Today'],['week','This Week'],['month','This Month']] },
            ].map((f, i) => (
              <select key={i} value={f.val} onChange={e => f.set(e.target.value)} className="h-12 px-4 bg-gray-50/70 border-none rounded-2xl text-[10px] font-bold uppercase tracking-widest focus:ring-2 ring-primary/10 transition-all cursor-pointer outline-none">
                {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
            <button onClick={() => { setSearchQuery(''); setStatusFilter('all'); setPaymentFilter('all'); setDateFilter('all'); setSortBy('date_desc'); setCurrentPage(1); }} className="h-12 w-12 bg-gray-50/70 rounded-2xl flex items-center justify-center hover:bg-gray-100 transition-colors">
              <RefreshCcw size={16} className="text-muted" />
            </button>
          </div>
        </div>

        {/* Sort Bar */}
        <div className="px-6 py-3 border-b border-gray-50 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted mr-1">Sort:</span>
          <SortButton field="date_desc"  label="Newest" />
          <SortButton field="date_asc"   label="Oldest" />
          <SortButton field="value_desc" label="Highest Value" />
          <SortButton field="value_asc"  label="Lowest Value" />
          <SortButton field="name_asc"   label="Name A→Z" />
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Show:</span>
            {PAGE_SIZE_OPTIONS.map(n => (
              <button key={n} onClick={() => { setPageSize(n); setCurrentPage(1); }} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${pageSize === n ? 'bg-primary text-white' : 'bg-gray-100 text-muted hover:bg-gray-200'}`}>{n}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-6 py-4 w-12">
                  <button onClick={toggleSelectAll} className="text-muted hover:text-primary transition-colors">
                    {allPageSelected ? <CheckSquare size={18} className="text-primary" /> : somePageSelected ? <Square size={18} className="text-primary/50" /> : <Square size={18} />}
                  </button>
                </th>
                {['Order', 'Customer', 'Date', 'Value', 'Status', 'Quick Action', ''].map((h, i) => (
                  <th key={i} className="px-4 py-4 text-[10px] font-bold text-muted uppercase tracking-[0.2em] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50/80">
              {loading ? (
                Array.from({length: 6}).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-6 py-4">
                      <div className="h-10 bg-gray-50 rounded-2xl animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : pageOrders.length > 0 ? pageOrders.map(order => {
                const isSelected = selectedIds.has(order.id);
                return (
                  <tr key={order.id} className={`group transition-all duration-200 hover:bg-gray-50/60 cursor-pointer ${isSelected ? 'bg-primary/3' : ''}`} onClick={() => openOrder(order)}>
                    <td className="px-6 py-4" onClick={e => { e.stopPropagation(); toggleRow(order.id); }}>
                      {isSelected
                        ? <CheckSquare size={18} className="text-primary" />
                        : <Square size={18} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
                      }
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-mono font-bold text-dark text-sm tracking-tight">{fmtOrderId(order.id)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-bold text-dark text-sm leading-snug">{order.customer_name}</p>
                        <p className="text-[10px] text-muted font-medium uppercase tracking-widest mt-0.5">{order.city}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-widest">{fmtDate(order.created_at)}</p>
                        <p className="text-[9px] text-muted/60 font-medium mt-0.5">{fmtTime(order.created_at)}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="font-heading font-bold text-dark text-base">{Number(order.total).toLocaleString()}</span>
                      <span className="text-[10px] text-muted ml-1">MAD</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1.5">
                        <StatusBadge status={order.status} />
                        {order.shipping_status && order.shipping_status !== 'preparing' && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[8px] font-bold uppercase tracking-widest bg-violet-50 text-violet-700 border border-violet-200 w-fit">
                            <Truck size={9} /> {order.shipping_status}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                      <QuickStatusSelect orderId={order.id} currentStatus={order.status} onChange={handleStatusChange} />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                        <button onClick={e => { e.stopPropagation(); openOrder(order); }} className="p-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20">
                          <Eye size={15} />
                        </button>
                        <a href={`https://wa.me/${(order.customer_phone||'').replace(/\D/g,'')}`} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-500 hover:text-white transition-colors">
                          <MessageCircle size={15} />
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={8} className="py-24 text-center">
                    <div className="inline-flex flex-col items-center gap-4">
                      <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center">
                        <Package size={28} className="text-gray-300" />
                      </div>
                      <div>
                        <p className="font-bold text-dark text-sm">No orders found</p>
                        <p className="text-xs text-muted font-medium mt-1">Try adjusting your filters</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredOrders.length > 0 && (
          <div className="px-6 py-5 border-t border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">
              Showing {Math.min((safePage-1)*pageSize+1, filteredOrders.length)}–{Math.min(safePage*pageSize, filteredOrders.length)} of {filteredOrders.length}
            </p>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage(p => Math.max(1, p-1))} disabled={safePage <= 1} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center disabled:opacity-40 hover:border-primary hover:text-primary transition-colors">
                <ChevronLeft size={16} />
              </button>
              {Array.from({length: Math.min(totalPages, 7)}, (_, i) => {
                const page = totalPages <= 7 ? i+1 : safePage <= 4 ? i+1 : safePage >= totalPages-3 ? totalPages-6+i : safePage-3+i;
                return (
                  <button key={page} onClick={() => setCurrentPage(page)} className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${page === safePage ? 'bg-primary text-white shadow-md shadow-primary/20' : 'border border-gray-200 hover:border-primary hover:text-primary'}`}>
                    {page}
                  </button>
                );
              })}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p+1))} disabled={safePage >= totalPages} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center disabled:opacity-40 hover:border-primary hover:text-primary transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* ── Details Modal ── */}
      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title={selectedOrder ? fmtOrderId(selectedOrder.id) : ''}
        className="max-w-5xl rounded-[40px]"
      >
        {selectedOrder && (
          <div className="space-y-10 py-4">

            {/* Top Info Grid */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Customer */}
              <div className="md:col-span-1 space-y-3">
                <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2"><Users size={13} className="text-accent" /> Customer</h3>
                <div className="p-6 bg-gray-50/60 rounded-[28px] border border-gray-100 space-y-4">
                  <p className="text-lg font-heading font-bold text-primary leading-snug">{selectedOrder.customer_name}</p>
                  <div className="space-y-2">
                    {selectedOrder.customer_phone && (
                      <a href={`tel:${selectedOrder.customer_phone}`} className="flex items-center gap-2 text-sm text-dark font-medium hover:text-primary transition-colors">
                        <Phone size={13} className="text-muted shrink-0" /> {selectedOrder.customer_phone}
                      </a>
                    )}
                    {selectedOrder.customer_email && (
                      <a href={`mailto:${selectedOrder.customer_email}`} className="flex items-center gap-2 text-sm text-dark font-medium hover:text-primary transition-colors">
                        <Mail size={13} className="text-muted shrink-0" /> {selectedOrder.customer_email}
                      </a>
                    )}
                    <div className="flex items-start gap-2 text-sm text-dark font-medium">
                      <MapPin size={13} className="text-muted shrink-0 mt-0.5" />
                      <span>{selectedOrder.address}, {selectedOrder.city}</span>
                    </div>
                  </div>
                  <a href={`https://wa.me/${(selectedOrder.customer_phone||'').replace(/\D/g,'')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 mt-2 text-[10px] font-bold uppercase tracking-widest text-emerald-600 hover:text-emerald-700 transition-colors">
                    <MessageCircle size={13} /> WhatsApp Customer
                  </a>
                </div>
              </div>

              {/* Financial */}
              <div className="md:col-span-1 space-y-3">
                <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2"><DollarSign size={13} className="text-accent" /> Financials</h3>
                <div className="p-6 bg-primary rounded-[28px] shadow-xl shadow-primary/15 text-white space-y-4 relative overflow-hidden">
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/5 rounded-full" />
                  <div className="absolute -bottom-8 -left-4 w-32 h-32 bg-white/5 rounded-full" />
                  <div className="relative space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="opacity-60 font-medium">Payment</span>
                      <span className="font-bold">{PAYMENT_LABELS[selectedOrder.payment_method] || selectedOrder.payment_method || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="opacity-60 font-medium">Status</span>
                      <StatusBadge status={selectedOrder.status} size="sm" />
                    </div>
                    <div className="border-t border-white/10 pt-4 flex justify-between items-baseline">
                      <span className="font-bold text-sm">Total</span>
                      <div className="text-right">
                        <span className="text-3xl font-heading font-bold text-accent">{Number(selectedOrder.total).toLocaleString()}</span>
                        <span className="text-sm ml-1 opacity-60">MAD</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="md:col-span-1 space-y-3">
                <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2"><Activity size={13} className="text-accent" /> Timeline</h3>
                <div className="p-6 bg-gray-50/60 rounded-[28px] border border-gray-100">
                  <OrderTimeline order={selectedOrder} />
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2"><Package size={13} className="text-accent" /> Order Items</h3>
              <div className="bg-gray-50/60 rounded-[28px] overflow-hidden border border-gray-100">
                <table className="w-full text-left rtl:text-right">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Product</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest text-center">Qty</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest text-right">Unit Price</th>
                      <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedOrder.order_items?.length > 0
                      ? selectedOrder.order_items.map((item: any, i: number) => (
                        <tr key={i} className="hover:bg-white/80 transition-colors">
                          <td className="px-6 py-4 font-bold text-dark text-sm">{item.product_name || 'Premium Product'}</td>
                          <td className="px-6 py-4 text-center text-muted font-medium">{item.quantity}</td>
                          <td className="px-6 py-4 text-right font-medium text-dark">{Number(item.price).toLocaleString()} MAD</td>
                          <td className="px-6 py-4 text-right font-bold text-dark">{(Number(item.price) * Number(item.quantity)).toLocaleString()} MAD</td>
                        </tr>
                      ))
                      : <tr><td colSpan={4} className="px-6 py-8 text-center text-muted italic text-sm">Item details not available for this record.</td></tr>
                    }
                    {selectedOrder.order_items?.length > 0 && (
                      <tr className="bg-white/60">
                        <td colSpan={3} className="px-6 py-4 text-right font-bold text-dark text-sm uppercase tracking-widest">Total</td>
                        <td className="px-6 py-4 text-right font-heading font-bold text-primary text-lg">{Number(selectedOrder.total).toLocaleString()} MAD</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Status Control */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2"><RefreshCcw size={13} className="text-accent" /> Update Order Status</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {STATUS_OPTIONS.map(btn => {
                  const isActive = selectedOrder.status === btn.s;
                  return (
                    <button
                      key={btn.s}
                      onClick={() => handleStatusChange(selectedOrder.id, btn.s)}
                      className={`flex flex-col items-center justify-center gap-2.5 p-4 rounded-[22px] text-[9px] font-bold uppercase tracking-widest transition-all duration-300 border-2 ${
                        isActive ? 'bg-primary text-white border-primary shadow-xl shadow-primary/25 scale-105' : 'bg-white text-muted border-gray-100 hover:border-primary/30 hover:bg-primary/4 hover:text-primary'
                      }`}
                    >
                      <btn.icon size={18} strokeWidth={isActive ? 2 : 1.5} />
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shipping */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-muted uppercase tracking-[0.3em] flex items-center gap-2"><Truck size={13} className="text-accent" /> Shipping & Fulfillment</h3>
              <div className="p-7 bg-gray-50/60 rounded-[28px] border border-gray-100 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {[
                    {
                      label: 'Shipping Company',
                      field: (
                        <select value={shippingForm.shipping_company} onChange={e => setShippingForm({...shippingForm, shipping_company: e.target.value})} className="w-full h-12 px-4 rounded-2xl border border-gray-200 bg-white text-sm font-medium focus:ring-2 ring-primary/20 outline-none cursor-pointer">
                          <option value="">Select carrier…</option>
                          {shippingCompanies.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                      )
                    },
                    {
                      label: 'Tracking Number',
                      field: (
                        <input type="text" value={shippingForm.tracking_number} onChange={e => setShippingForm({...shippingForm, tracking_number: e.target.value})} placeholder="e.g. AM123456789" className="w-full h-12 px-4 rounded-2xl border border-gray-200 text-sm font-medium focus:ring-2 ring-primary/20 outline-none" />
                      )
                    },
                    {
                      label: 'Shipping Status',
                      field: (
                        <select value={shippingForm.shipping_status} onChange={e => setShippingForm({...shippingForm, shipping_status: e.target.value})} className="w-full h-12 px-4 rounded-2xl border border-gray-200 bg-white text-sm font-medium focus:ring-2 ring-primary/20 outline-none cursor-pointer">
                          {['preparing','shipped','out_for_delivery','delivered','returned','cancelled'].map(s => <option key={s} value={s}>{s.replace(/_/g,' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
                        </select>
                      )
                    }
                  ].map(({label, field}) => (
                    <div key={label} className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-muted">{label}</label>
                      {field}
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap justify-between items-center pt-5 border-t border-gray-100 gap-4">
                  <div className="flex flex-col gap-2">
                    {selectedOrder.tracking_url
                      ? <a href={selectedOrder.tracking_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"><ExternalLink size={12} /> Track on carrier website</a>
                      : <span className="text-xs text-muted">No tracking URL yet — save shipping details to generate one.</span>
                    }
                    <a href={`/en/track-order?q=${selectedOrder.id}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-accent hover:underline"><Eye size={12} /> Customer tracking view</a>
                  </div>
                  <Button
                    onClick={async () => {
                      setSavingShipping(true);
                      try {
                        const company = shippingCompanies.find(c => c.name === shippingForm.shipping_company);
                        const url = company?.tracking_url_template && shippingForm.tracking_number
                          ? company.tracking_url_template.replace('{tracking_number}', shippingForm.tracking_number) : '';
                        await updateOrderShipping(selectedOrder.id, { ...shippingForm, tracking_url: url });
                        toast.success('Shipping updated!');
                        loadOrders();
                        setSelectedOrder({ ...selectedOrder, ...shippingForm, tracking_url: url });
                      } catch { toast.error('Update failed'); }
                      finally { setSavingShipping(false); }
                    }}
                    disabled={savingShipping}
                    className="h-12 px-8 rounded-2xl text-[10px] font-bold uppercase tracking-widest"
                  >
                    {savingShipping ? 'Saving…' : 'Save Shipping'}
                  </Button>
                </div>
              </div>
            </div>

            {/* Communication Panel */}
            <OrderCommunicationPanel order={selectedOrder} onUpdate={loadOrders} />

            {/* Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-50">
              <div className="flex items-center gap-4">
                <p className="text-[10px] text-muted font-bold uppercase tracking-widest">
                  Created {fmtDate(selectedOrder.created_at)} · {fmtTime(selectedOrder.created_at)}
                </p>
                <Button onClick={() => handlePrintOrders([selectedOrder])} variant="outline" className="h-10 px-4 text-[9px] font-bold uppercase tracking-widest gap-1.5 hover:bg-primary hover:text-white transition-all">
                  <Printer size={13} /> Print Invoice
                </Button>
              </div>
              <Button onClick={() => setIsDetailsOpen(false)} className="h-12 px-10 rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-primary/10">
                Done
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
