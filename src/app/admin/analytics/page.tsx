'use client';

import { useEffect, useState } from 'react';
import { getAnalytics } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { TrendingUp, Users, ShoppingBag, Package, Activity, Target } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const analytics = await getAnalytics();
      setData(analytics);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <div className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Analytics...</div>;

  if (!data) return <div className="p-12 text-center text-red-500 font-bold tracking-widest">Failed to load analytics data.</div>;

  const { sales, products, customers } = data;

  const COLORS = ['#D35A38', '#E68A73', '#FFB5A3', '#FFD2C8', '#FFEBE5'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-dark">Store Analytics</h1>
        <p className="text-muted">Comprehensive performance overview and insights.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-[32px] hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-muted">Total Revenue</p>
              <h3 className="text-3xl font-bold text-dark mt-2">{sales.totalRevenue.toFixed(2)} MAD</h3>
            </div>
            <div className="w-12 h-12 bg-green-50 text-green-500 rounded-2xl flex items-center justify-center">
              <TrendingUp size={24} />
            </div>
          </div>
        </Card>
        
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-[32px] hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-muted">Total Orders</p>
              <h3 className="text-3xl font-bold text-dark mt-2">{sales.totalOrders}</h3>
            </div>
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
              <ShoppingBag size={24} />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-[32px] hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-muted">Avg Order Value</p>
              <h3 className="text-3xl font-bold text-dark mt-2">{sales.averageOrderValue.toFixed(2)} MAD</h3>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
              <Activity size={24} />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white rounded-[32px] hover:scale-[1.02] transition-transform">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-muted">Total Customers</p>
              <h3 className="text-3xl font-bold text-dark mt-2">{customers.totalCustomers}</h3>
            </div>
            <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center">
              <Users size={24} />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Top Products */}
        <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
          <h2 className="text-xl font-bold text-dark flex items-center gap-3 mb-8">
            <span className="p-2 bg-primary/5 text-primary rounded-xl"><Package size={20} /></span>
            Top Performing Products
          </h2>
          
          {products.topProducts.length === 0 ? (
            <div className="py-12 text-center text-muted font-bold tracking-widest">No product sales yet.</div>
          ) : (
            <div className="space-y-6">
              {products.topProducts.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-dark font-bold text-sm">
                      #{i + 1}
                    </div>
                    <div>
                      <p className="font-bold text-dark">{p.name}</p>
                      <p className="text-xs text-muted">{p.count} units sold</p>
                    </div>
                  </div>
                  <div className="font-bold text-primary">
                    {p.revenue.toFixed(2)} MAD
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Customer Insights */}
        <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
          <h2 className="text-xl font-bold text-dark flex items-center gap-3 mb-8">
            <span className="p-2 bg-purple-50 text-purple-500 rounded-xl"><Target size={20} /></span>
            Customer Insights
          </h2>
          
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="p-6 bg-gray-50 rounded-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">New Customers (30d)</p>
              <h4 className="text-2xl font-bold text-dark mt-2">{customers.newCustomers}</h4>
            </div>
            <div className="p-6 bg-gray-50 rounded-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Repeat Customers</p>
              <h4 className="text-2xl font-bold text-dark mt-2">{customers.repeatCustomers}</h4>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-dark">Customer Retention Rate</span>
              <span className="text-sm font-bold text-primary">{customers.repeatRate.toFixed(1)}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full" 
                style={{ width: `${Math.min(customers.repeatRate, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted mt-2">Percentage of customers who have made more than one purchase.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
