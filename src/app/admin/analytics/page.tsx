'use client';

import { useEffect, useState } from 'react';
import { getAnalytics } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  Package, 
  Activity, 
  Target, 
  Layers,
  Sparkles,
  Globe
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

// Custom premium tooltips
const CustomAreaTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xl space-y-1">
        <p className="text-[10px] text-muted tracking-widest uppercase font-bold">{payload[0].payload.date}</p>
        <p className="text-sm font-bold text-primary">{payload[0].value.toFixed(0)} MAD</p>
        {payload[1] && <p className="text-xs text-muted font-medium">{payload[1].value} Orders</p>}
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xl">
        <p className="text-xs font-bold text-dark">{payload[0].name}</p>
        <p className="text-sm font-bold text-primary mt-1">{payload[0].value} units sold</p>
      </div>
    );
  }
  return null;
};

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

  const { sales, products, customers, salesTrend } = data;

  // Premium harmonized Zeenvaro color palette for product categories
  const PIE_COLORS = ['#0F3D2E', '#1a5c45', '#C7A86B', '#D4B97D', '#D35A38'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-dark">Store Analytics</h1>
        <p className="text-muted">In-depth insights, sales performance, and customer retention metrics.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Total Revenue</p>
            <h3 className="text-2xl font-bold text-dark mt-2">{sales.totalRevenue.toFixed(2)} MAD</h3>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center">
            <TrendingUp size={20} />
          </div>
        </Card>
        
        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Total Orders</p>
            <h3 className="text-2xl font-bold text-dark mt-2">{sales.totalOrders}</h3>
          </div>
          <div className="w-12 h-12 bg-primary/5 text-primary rounded-2xl flex items-center justify-center">
            <ShoppingBag size={20} />
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Avg Order Value</p>
            <h3 className="text-2xl font-bold text-dark mt-2">{sales.averageOrderValue.toFixed(2)} MAD</h3>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <Activity size={20} />
          </div>
        </Card>

        <Card className="p-6 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[32px] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Total Customers</p>
            <h3 className="text-2xl font-bold text-dark mt-2">{customers.totalCustomers}</h3>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <Users size={20} />
          </div>
        </Card>
      </div>

      {/* Main Revenue Trend Chart */}
      <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px] space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-dark flex items-center gap-3">
              <span className="p-2 bg-primary/5 text-primary rounded-xl"><Sparkles size={20} /></span>
              Revenue & Orders Trend
            </h2>
            <p className="text-xs text-muted mt-1">Daily overview of transactions and gross sales volume.</p>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F3D2E" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#0F3D2E" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#9CA3AF', fontSize: 11 }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#9CA3AF', fontSize: 11 }} 
              />
              <Tooltip content={<CustomAreaTooltip />} />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#0F3D2E" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
              <Area 
                type="monotone" 
                dataKey="orders" 
                stroke="#C7A86B" 
                strokeWidth={2} 
                fillOpacity={0} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left column: Top performing products */}
        <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px] flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-dark flex items-center gap-3 mb-6">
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
          </div>
        </Card>

        {/* Right column: Categories Split (PieChart) & Customer Insights */}
        <div className="space-y-8">
          {/* Categories Chart */}
          <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px] space-y-6">
            <h2 className="text-xl font-bold text-dark flex items-center gap-3">
              <span className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Layers size={20} /></span>
              Categories distribution
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Pie
                      data={products.categoryDistribution}
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {products.categoryDistribution?.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Custom Legend */}
              <div className="flex-1 space-y-3 w-full">
                {products.categoryDistribution?.map((entry: any, index: number) => (
                  <div key={entry.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} 
                      />
                      <span className="text-gray-600 font-medium">{entry.name}</span>
                    </div>
                    <span className="font-bold text-dark">{entry.value} items</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Customer Retention Card */}
          <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
            <h2 className="text-xl font-bold text-dark flex items-center gap-3 mb-6">
              <span className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Target size={20} /></span>
              Customer Insights
            </h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-gray-50 rounded-2xl">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted">New Customers (30d)</p>
                <h4 className="text-xl font-bold text-dark mt-1">{customers.newCustomers}</h4>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Repeat Customers</p>
                <h4 className="text-xl font-bold text-dark mt-1">{customers.repeatCustomers}</h4>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-dark uppercase tracking-widest text-muted">Customer Retention Rate</span>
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

      {/* Traffic Sources */}
      <Card className="p-8 border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-dark flex items-center gap-3">
              <span className="p-2 bg-purple-50 text-purple-600 rounded-xl"><Globe size={20} /></span>
              Traffic Sources
            </h2>
            <p className="text-xs text-muted mt-1">Breakdown of visitors, orders, and revenue by acquisition channel.</p>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="pb-4 text-xs font-bold text-muted uppercase tracking-widest">Source / Channel</th>
                <th className="pb-4 text-xs font-bold text-muted uppercase tracking-widest text-right">Visitors</th>
                <th className="pb-4 text-xs font-bold text-muted uppercase tracking-widest text-right">Orders</th>
                <th className="pb-4 text-xs font-bold text-muted uppercase tracking-widest text-right">Revenue</th>
                <th className="pb-4 text-xs font-bold text-muted uppercase tracking-widest text-right">Conv. Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.trafficSources && data.trafficSources.filter((t: any) => t.visitors > 0 || t.orders > 0).length > 0 ? (
                data.trafficSources.filter((t: any) => t.visitors > 0 || t.orders > 0).map((source: any, i: number) => {
                  const convRate = source.visitors > 0 ? ((source.orders / source.visitors) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 font-bold text-dark flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-xs text-muted">
                          {source.name.charAt(0)}
                        </div>
                        {source.name}
                      </td>
                      <td className="py-4 text-right font-medium text-gray-600">{source.visitors}</td>
                      <td className="py-4 text-right font-medium text-gray-600">{source.orders}</td>
                      <td className="py-4 text-right font-bold text-primary">{source.revenue.toFixed(2)} MAD</td>
                      <td className="py-4 text-right font-medium text-emerald-600">{convRate}%</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted font-bold tracking-widest">No traffic data recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

    </div>
  );
}
