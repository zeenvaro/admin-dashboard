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
  Download
} from 'lucide-react';
import SalesChart from '@/components/admin/SalesChart';
import { getDashboardStats } from '@/lib/db';
import { motion } from 'framer-motion';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const data = await getDashboardStats();
      setStats(data);
      setLoading(false);
    }
    loadData();
  }, []);

  const kpis = [
    { label: 'Total Revenue', value: `${stats?.revenue || 0} MAD`, icon: DollarSign, trend: '+12%', color: 'text-primary', bg: 'bg-primary/5 shadow-primary/5' },
    { label: 'Orders', value: stats?.ordersCount || 0, icon: ShoppingBag, trend: '+5%', color: 'text-accent', bg: 'bg-accent/5 shadow-accent/5' },
    { label: 'Conv. Rate', value: '3.2%', icon: Percent, trend: '+0.4%', color: 'text-blue-600', bg: 'bg-blue-50 shadow-blue-500/5' },
    { label: 'Avg. Order', value: `${Math.round(stats?.avgOrder || 0)} MAD`, icon: TrendingUp, trend: '-2%', color: 'text-orange-600', bg: 'bg-orange-50 shadow-orange-500/5' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-muted gap-4">
        <div className="w-12 h-12 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] animate-pulse">Synchronizing Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Live Performance</span>
          </div>
          <h1 className="text-4xl font-heading font-bold text-dark tracking-tight">Executive Dashboard</h1>
        </div>
        <div className="flex gap-4">
          <button className="bg-white border border-gray-100 px-5 py-3 rounded-2xl text-[11px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300">
            <Clock size={16} className="text-primary" /> Last 30 Days
          </button>
          <button className="bg-primary text-white px-7 py-3 rounded-2xl text-[11px] font-bold uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2">
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {kpis.map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.04)] transition-all duration-500 group relative overflow-hidden bg-white rounded-[32px]">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className={`w-14 h-14 rounded-2xl ${kpi.bg} ${kpi.color} flex items-center justify-center transition-transform duration-500 group-hover:scale-110 shadow-lg`}>
                    <kpi.icon size={26} strokeWidth={1.5} />
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold ${kpi.trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {kpi.trend} {kpi.trend.startsWith('+') ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  </div>
                </div>
                <p className="text-[10px] font-bold text-muted uppercase tracking-[0.2em] mb-1">{kpi.label}</p>
                <h3 className="text-3xl font-heading font-bold text-dark">{kpi.value}</h3>
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-gray-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Sales Chart */}
        <Card className="lg:col-span-2 p-10 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-8 bg-white rounded-[40px]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-heading font-bold text-dark tracking-tight">Revenue Dynamics</h2>
              <p className="text-xs text-muted mt-1 font-medium">Daily performance analysis</p>
            </div>
            <div className="flex gap-4">
               <div className="flex items-center gap-2">
                 <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-lg shadow-primary/20" />
                 <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Growth</span>
               </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <SalesChart data={stats?.recentSales} />
          </div>
        </Card>

        <div className="space-y-8">
          {/* Best Sellers */}
          <Card className="p-10 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-8 bg-white rounded-[40px]">
            <div className="flex items-center justify-between">
               <h2 className="text-2xl font-heading font-bold text-dark tracking-tight">Best Sellers</h2>
               <TrendingUp size={20} className="text-accent" />
            </div>
            <div className="space-y-6">
              {stats?.bestSellers?.length > 0 ? (
                stats.bestSellers.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-accent/5 text-accent rounded-xl flex items-center justify-center font-bold text-xs">
                        #{i + 1}
                      </div>
                      <p className="text-sm font-bold text-dark tracking-tight group-hover:text-primary transition-colors">{item.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-primary">{item.quantity} units</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted italic text-center py-4">No sales data yet.</p>
              )}
            </div>
          </Card>

          {/* Low Stock Alerts */}
          <Card className="p-10 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-8 bg-white rounded-[40px]">
            <div className="flex items-center justify-between">
               <h2 className="text-2xl font-heading font-bold text-dark tracking-tight">Stock Vitality</h2>
               <span className="bg-red-50 text-red-500 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border border-red-100">
                 {stats?.lowStock?.length || 0} Alerts
               </span>
            </div>
            <div className="space-y-6">
              {stats?.lowStock?.length > 0 ? (
                stats.lowStock.map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-5 p-4 bg-gray-50/50 hover:bg-white hover:shadow-xl hover:shadow-gray-200/50 rounded-3xl transition-all duration-300 border border-transparent hover:border-gray-100 group">
                    <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all duration-300">
                      <Package size={22} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-dark uppercase tracking-tight line-clamp-1">{item.name_en}</p>
                      <p className="text-[10px] text-red-500 font-bold uppercase tracking-widest mt-1">{item.stock} units remaining</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 space-y-2">
                   <p className="text-[10px] font-bold text-dark uppercase tracking-widest text-green-600">All sets ready</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Orders */}
      <Card className="p-10 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] space-y-8 bg-white rounded-[40px] overflow-hidden">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-heading font-bold text-dark tracking-tight">Recent Rituals</h2>
            <p className="text-xs text-muted mt-1 font-medium">Latest customer transactions</p>
          </div>
          <button className="text-[10px] font-bold text-primary uppercase tracking-widest hover:tracking-[0.15em] transition-all py-2.5 px-5 bg-primary/5 rounded-full border border-primary/10">View All Orders</button>
        </div>
        <div className="overflow-x-auto -mx-10 px-10">
          <table className="w-full text-left rtl:text-right border-separate border-spacing-y-4">
            <thead>
              <tr className="text-muted text-[10px] uppercase tracking-[0.2em]">
                <th className="pb-2 pl-4 font-bold">Transaction</th>
                <th className="pb-2 font-bold">Status</th>
                <th className="pb-2 font-bold">Timeline</th>
                <th className="pb-2 pr-4 font-bold text-right rtl:text-left">Value</th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium">
              {stats?.recentOrders?.length > 0 ? (
                stats.recentOrders.map((order: any, i: number) => (
                  <tr key={i} className="group hover:bg-gray-50/50 transition-all duration-300">
                    <td className="py-6 pl-4 first:rounded-l-[24px] last:rounded-r-[24px] bg-gray-50/30 group-hover:bg-gray-50 transition-colors border-y border-transparent group-hover:border-gray-100 border-l border-transparent group-hover:border-l-gray-100">
                       <span className="font-bold text-dark tracking-tight">#ORD-{order.id.replace(/^ord-?/i, '').slice(0, 8).toUpperCase()}</span>
                    </td>
                    <td className="py-6 bg-gray-50/30 group-hover:bg-gray-50 transition-colors border-y border-transparent group-hover:border-gray-100">
                      <span className={`px-4 py-2 rounded-xl text-[9px] font-bold uppercase tracking-[0.15em] ${
                        order.status === 'delivered' 
                          ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' 
                          : 'bg-orange-400 text-white shadow-lg shadow-orange-500/20'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-6 bg-gray-50/30 group-hover:bg-gray-50 transition-colors border-y border-transparent group-hover:border-gray-100 text-muted text-xs font-bold uppercase tracking-widest">
                      {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-6 pr-4 bg-gray-50/30 group-hover:bg-gray-50 transition-colors border-y border-transparent group-hover:border-gray-100 border-r border-transparent group-hover:border-r-gray-100 font-bold text-dark text-right rtl:text-left text-base">
                      {order.total} <span className="text-[10px] text-muted">MAD</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-20 text-center text-muted font-bold uppercase tracking-[0.2em] italic">No transaction records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
