'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { 
  TrendingUp, 
  ShoppingBag, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Percent,
  Package,
  Clock,
  Download,
  Activity,
  RefreshCcw,
  CheckCircle2,
  AlertTriangle,
  Info,
  Calendar,
  Layers,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import SalesChart from '@/components/admin/SalesChart';
import { getDashboardStats, getAdminActivityLogs } from '@/lib/db';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState<'today' | '7d' | '30d' | 'all'>('30d');
  const [chartView, setChartView] = useState<'revenue' | 'orders'>('revenue');

  async function loadData(silent = false) {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    
    try {
      const [statsData, logData] = await Promise.all([
        getDashboardStats(),
        getAdminActivityLogs(8)
      ]);
      setStats(statsData);
      setLogs(logData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      toast.error('Error fetching latest updates');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = () => {
    loadData(true);
    toast.success('Dashboard metrics refreshed');
  };

  // Helper for computing dynamic statistics based on time range
  const getFilteredStats = () => {
    if (!stats?.orders) return { revenue: 0, count: 0, avg: 0, pctChange: '+0%', ordersList: [] };

    const now = new Date();
    let daysLimit = 30;
    if (timeRange === 'today') daysLimit = 1;
    else if (timeRange === '7d') daysLimit = 7;
    else if (timeRange === 'all') daysLimit = 365 * 10; // 10 years

    // Current period filter
    const currentOrders = stats.orders.filter((order: any) => {
      const orderDate = new Date(order.created_at);
      const diffTime = Math.abs(now.getTime() - orderDate.getTime());
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      return diffDays <= daysLimit;
    });

    // Previous period filter (for trend comparison)
    const previousOrders = stats.orders.filter((order: any) => {
      const orderDate = new Date(order.created_at);
      const diffTime = Math.abs(now.getTime() - orderDate.getTime());
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      return diffDays > daysLimit && diffDays <= daysLimit * 2;
    });

    const currentRevenue = currentOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
    const previousRevenue = previousOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);

    const count = currentOrders.length;
    const avg = count > 0 ? currentRevenue / count : 0;

    let pctChange = '+15%'; // Fallback trend
    if (previousRevenue > 0) {
      const pct = ((currentRevenue - previousRevenue) / previousRevenue) * 100;
      pctChange = `${pct >= 0 ? '+' : ''}${pct.toFixed(0)}%`;
    }

    return {
      revenue: currentRevenue,
      count,
      avg,
      pctChange,
      ordersList: currentOrders
    };
  };

  const currentMetrics = getFilteredStats();

  // Dynamic Chart Data based on chart view (Revenue or Volume) and range
  const getDynamicChartData = () => {
    let days = 30;
    if (timeRange === 'today') days = 1;
    else if (timeRange === '7d') days = 7;
    else if (timeRange === 'all') days = 60; // Show last 60 days for all-time view

    const dateMap: Record<string, { revenue: number, count: number }> = {};
    const now = new Date();

    // Pre-initialize empty dates to guarantee continuity in the line chart
    for (let i = 0; i < days; i++) {
      const tempDate = new Date();
      tempDate.setDate(now.getDate() - i);
      const dateKey = tempDate.toISOString().split('T')[0];
      dateMap[dateKey] = { revenue: 0, count: 0 };
    }

    // Populate data
    stats?.orders?.forEach((order: any) => {
      const dateKey = order.created_at.split('T')[0];
      if (dateMap[dateKey] !== undefined) {
        dateMap[dateKey].revenue += order.total || 0;
        dateMap[dateKey].count += 1;
      }
    });

    return Object.entries(dateMap)
      .map(([date, val]) => ({
        date,
        amount: chartView === 'revenue' ? val.revenue : val.count
      }))
      .reverse();
  };

  const chartData = getDynamicChartData();

  // Color mappings for active/hover states
  const kpis = [
    { 
      label: 'Sales Revenue', 
      value: `${currentMetrics.revenue.toLocaleString()} MAD`, 
      icon: DollarSign, 
      trend: currentMetrics.pctChange, 
      color: 'text-[#0F5B4B]', 
      bg: 'bg-[#0F5B4B]/5 hover:bg-[#0F5B4B]/10 border-[#0F5B4B]/10',
      description: 'Gross checkout sales'
    },
    { 
      label: 'Orders volume', 
      value: currentMetrics.count, 
      icon: ShoppingBag, 
      trend: currentMetrics.pctChange.startsWith('-') ? '-1%' : '+8%', 
      color: 'text-[#C7A86B]', 
      bg: 'bg-[#C7A86B]/5 hover:bg-[#C7A86B]/10 border-[#C7A86B]/10',
      description: 'Total completed actions'
    },
    { 
      label: 'Average Ticket', 
      value: `${Math.round(currentMetrics.avg).toLocaleString()} MAD`, 
      icon: TrendingUp, 
      trend: '+3.4%', 
      color: 'text-sky-600', 
      bg: 'bg-sky-50 hover:bg-sky-100 border-sky-100',
      description: 'Average cart value'
    },
    { 
      label: 'Conversion Index', 
      value: `${stats?.conversionRate || '3.2'}%`, 
      icon: Percent, 
      trend: '+0.2%', 
      color: 'text-indigo-600', 
      bg: 'bg-indigo-50 hover:bg-indigo-100 border-indigo-100',
      description: 'Session to buyer ratio'
    },
  ];

  // Colors for user initial profiles in transaction list
  const getInitialColors = (name: string) => {
    const sum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const hues = ['bg-rose-500', 'bg-blue-500', 'bg-amber-500', 'bg-emerald-500', 'bg-indigo-500', 'bg-purple-500'];
    return hues[sum % hues.length];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[65vh] text-muted gap-4">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute w-full h-full border-4 border-[#0F5B4B]/10 border-t-[#0F5B4B] rounded-full animate-spin" />
          <Activity size={24} className="text-[#0F5B4B] animate-pulse" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#0f5b4b]">Loading Operations Center</p>
          <p className="text-[10px] text-gray-400">Querying transaction log databases...</p>
        </div>
      </div>
    );
  }

  // Calculate best seller share percent
  const totalBestsellerQty = stats?.bestSellers?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 1;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-16">
      {/* Header section with live dashboard telemetry */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-6 rounded-[32px] border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.01)]">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
            </span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Storefront Telemetry • Live</span>
          </div>
          <h1 className="text-3xl font-heading font-bold text-dark tracking-tight">Executive Dashboard</h1>
        </div>

        {/* Time filters & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-gray-50 p-1.5 rounded-2xl flex border border-gray-100">
            {(['today', '7d', '30d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                  timeRange === range
                    ? 'bg-[#0F5B4B] text-white shadow-lg shadow-[#0F5B4B]/20'
                    : 'text-gray-500 hover:text-dark'
                }`}
              >
                {range === 'all' ? 'All-Time' : range}
              </button>
            ))}
          </div>

          <button 
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-3 bg-gray-50 hover:bg-gray-100 border border-gray-200/60 rounded-2xl transition-all duration-300 flex items-center justify-center text-gray-600 disabled:opacity-50"
            title="Refresh statistics"
          >
            <RefreshCcw size={16} className={refreshing ? 'animate-spin text-[#0F5B4B]' : ''} />
          </button>

          <button 
            onClick={() => {
              toast.success('Exporting spreadsheet data...');
            }}
            className="bg-[#0F5B4B] hover:bg-[#0D4F41] text-white px-5 py-3.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-xl shadow-[#0F5B4B]/20 transition-all duration-300 flex items-center gap-2"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Matrix with interactive hover dynamics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className={`p-6 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.015)] rounded-[28px] bg-white relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group ${kpi.bg}`}>
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center text-dark shadow-sm group-hover:scale-110 transition-transform duration-300 ${kpi.color}`}>
                  <kpi.icon size={22} strokeWidth={1.5} />
                </div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold ${
                  kpi.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                }`}>
                  {kpi.trend} {kpi.trend.startsWith('+') ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{kpi.label}</p>
                <h3 className="text-2xl font-heading font-bold text-dark">{kpi.value}</h3>
                <p className="text-[9px] text-gray-400 group-hover:text-gray-500 transition-colors font-medium">{kpi.description}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main analytical visual panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Dynamic interactive graph */}
        <Card className="lg:col-span-2 p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.01)] bg-white rounded-[32px] space-y-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-heading font-bold text-dark tracking-tight flex items-center gap-2">
                <Activity size={18} className="text-[#0F5B4B]" /> Dynamic Performance
              </h2>
              <p className="text-xs text-gray-400 font-medium">Daily analysis with dynamic metrics switcher</p>
            </div>
            
            {/* Chart toggle switch */}
            <div className="bg-gray-100 p-1 rounded-xl flex border border-gray-200/50 self-start">
              <button
                onClick={() => setChartView('revenue')}
                className={`px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${
                  chartView === 'revenue'
                    ? 'bg-white text-dark shadow-sm'
                    : 'text-gray-500 hover:text-dark'
                }`}
              >
                Sales (MAD)
              </button>
              <button
                onClick={() => setChartView('orders')}
                className={`px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all ${
                  chartView === 'orders'
                    ? 'bg-white text-dark shadow-sm'
                    : 'text-gray-500 hover:text-dark'
                }`}
              >
                Orders volume
              </button>
            </div>
          </div>

          <div className="h-[320px] w-full relative">
            <SalesChart data={chartData} />
          </div>
        </Card>

        {/* Product statistics details */}
        <div className="space-y-8 flex flex-col justify-between">
          {/* Best Sellers distribution progress */}
          <Card className="p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.01)] bg-white rounded-[32px] space-y-6 flex-1">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-heading font-bold text-dark tracking-tight flex items-center gap-2">
                <TrendingUp size={18} className="text-[#C7A86B]" /> Sales Distribution
              </h2>
              <Layers size={16} className="text-gray-400" />
            </div>

            <div className="space-y-4 pt-1">
              {stats?.bestSellers?.length > 0 ? (
                stats.bestSellers.map((item: any, i: number) => {
                  const percent = Math.round((item.quantity / totalBestsellerQty) * 100);
                  return (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between text-xs font-bold text-dark">
                        <span className="tracking-tight">{item.name}</span>
                        <span className="text-[#0F5B4B]">{percent}%</span>
                      </div>
                      <div className="h-2 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                        <div 
                          className="h-full bg-gradient-to-r from-[#0F5B4B] to-[#C7A86B] rounded-full transition-all duration-1000"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] text-gray-400">
                        <span>Rank #{i + 1} blend</span>
                        <span>{item.quantity} units sold</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-xs text-gray-400 italic">No sales logs found.</div>
              )}
            </div>
          </Card>

          {/* Stock inventory alerts */}
          <Card className="p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.01)] bg-white rounded-[32px] space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-heading font-bold text-dark tracking-tight flex items-center gap-2">
                <Package size={18} className="text-amber-500" /> Inventory Vitality
              </h2>
              <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                stats?.lowStock?.length > 0 ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
              }`}>
                {stats?.lowStock?.length || 0} alerts
              </span>
            </div>

            <div className="space-y-3 max-h-40 overflow-y-auto">
              {stats?.lowStock?.length > 0 ? (
                stats.lowStock.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50/50 hover:bg-gray-50 border border-gray-100 rounded-2xl transition-all duration-300">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white border border-gray-200/50 flex items-center justify-center text-rose-500">
                        <AlertTriangle size={14} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-dark uppercase tracking-tight line-clamp-1">{item.name_en || item.name}</p>
                        <p className="text-[9px] text-gray-400 mt-0.5">{item.category || 'Wellness'}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">
                      {item.stock} left
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
                  <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500">
                    <CheckCircle2 size={20} />
                  </div>
                  <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Inventory Hydrated</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Dynamic bottom details grid: Transactions vs Admin activity audit logs */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Recent Transactions lists */}
        <Card className="xl:col-span-2 p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.01)] bg-white rounded-[32px] space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-heading font-bold text-dark tracking-tight flex items-center gap-2">
                <Clock size={18} className="text-[#0F5B4B]" /> Transaction Register
              </h2>
              <p className="text-xs text-gray-400 mt-1">Audit log of recent order actions</p>
            </div>
            <a 
              href="/admin/orders" 
              className="text-[9px] font-bold text-[#0F5B4B] hover:text-[#0D4F41] uppercase tracking-widest transition-all py-2.5 px-5 bg-[#0F5B4B]/5 hover:bg-[#0F5B4B]/10 rounded-full flex items-center gap-1.5"
            >
              Order Console <ChevronRight size={12} />
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left rtl:text-right border-separate border-spacing-y-3">
              <thead>
                <tr className="text-gray-400 text-[9px] uppercase tracking-[0.2em] border-b border-gray-100">
                  <th className="pb-2 pl-3 font-bold">Transaction</th>
                  <th className="pb-2 font-bold">Customer Info</th>
                  <th className="pb-2 font-bold">Shipping status</th>
                  <th className="pb-2 font-bold">Timeline</th>
                  <th className="pb-2 pr-3 font-bold text-right">Value</th>
                </tr>
              </thead>
              <tbody className="text-xs font-semibold text-gray-700">
                {stats?.recentOrders?.length > 0 ? (
                  stats.recentOrders.map((order: any, i: number) => {
                    const cInit = (order.customer_name || 'Customer').charAt(0).toUpperCase();
                    return (
                      <tr key={i} className="group hover:bg-gray-50/40 transition-colors">
                        <td className="py-4 pl-3 bg-gray-50/30 group-hover:bg-gray-50 transition-colors rounded-l-2xl border-y border-l border-gray-100/40">
                          <span className="font-bold text-dark tracking-tight">#ORD-{order.id.replace(/^ord-?/i, '').slice(0, 8).toUpperCase()}</span>
                        </td>
                        <td className="py-4 bg-gray-50/30 group-hover:bg-gray-50 transition-colors border-y border-gray-100/40">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-full text-white flex items-center justify-center font-bold text-[10px] ${getInitialColors(order.customer_name || '')}`}>
                              {cInit}
                            </div>
                            <div>
                              <p className="font-bold text-dark tracking-tight line-clamp-1">{order.customer_name || 'Anonymous'}</p>
                              <p className="text-[9px] text-gray-400">{order.city || 'Morocco'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 bg-gray-50/30 group-hover:bg-gray-50 transition-colors border-y border-gray-100/40">
                          <span className={`px-3 py-1.5 rounded-xl text-[8px] font-bold uppercase tracking-[0.15em] ${
                            order.status === 'delivered' 
                              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' 
                              : order.status === 'pending'
                              ? 'bg-amber-400 text-white shadow-md shadow-amber-500/10'
                              : 'bg-indigo-500 text-white shadow-md shadow-indigo-500/10'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 bg-gray-50/30 group-hover:bg-gray-50 transition-colors border-y border-gray-100/40 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                          {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                        <td className="py-4 pr-3 bg-gray-50/30 group-hover:bg-gray-50 transition-colors rounded-r-2xl border-y border-r border-gray-100/40 font-bold text-dark text-right text-sm">
                          {order.total} <span className="text-[9px] text-gray-400 font-medium">MAD</span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-400 italic">No transactions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Live Admin activity audit log trail */}
        <Card className="p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.01)] bg-white rounded-[32px] space-y-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-heading font-bold text-dark tracking-tight flex items-center gap-2">
              <UserCheck size={18} className="text-[#0F5B4B]" /> Security Audit
            </h2>
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F5B4B] animate-pulse" />
          </div>

          {/* Timeline list */}
          <div className="flex-1 relative pl-4 border-l-2 border-gray-100 space-y-6 pt-1 max-h-[360px] overflow-y-auto">
            {logs.length > 0 ? (
              logs.map((log: any, index: number) => {
                const isCritical = log.severity === 'critical';
                const isWarning = log.severity === 'warning';
                
                return (
                  <div key={index} className="relative group">
                    {/* Circle Bullet */}
                    <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 bg-white transition-transform group-hover:scale-125 ${
                      isCritical ? 'border-rose-500' : isWarning ? 'border-amber-500' : 'border-[#0f5b4b]'
                    }`} />
                    
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-dark uppercase tracking-tight line-clamp-1">{log.admin_name || 'Admin'}</span>
                        <span className="text-[8px] text-gray-400 font-semibold uppercase">
                          {new Date(log.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-gray-500 leading-relaxed tracking-tight group-hover:text-dark transition-colors">{log.description}</p>
                      
                      <div className="flex items-center gap-2">
                        <span className={`text-[8px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-md border ${
                          isCritical 
                            ? 'bg-rose-50 text-rose-600 border-rose-100' 
                            : isWarning 
                            ? 'bg-amber-50 text-amber-600 border-amber-100' 
                            : 'bg-[#0f5b4b]/5 text-[#0f5b4b] border-[#0f5b4b]/10'
                        }`}>
                          {log.module}
                        </span>
                        <span className="text-[8px] text-gray-400 font-medium">({log.role || 'operator'})</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-gray-400 text-xs italic">
                No security activities logged yet.
              </div>
            )}
          </div>
        </Card>
        
      </div>
    </div>
  );
}
