'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  Search, Download, RefreshCw, Shield, AlertTriangle,
  Info, X, ChevronDown, Clock,
  ShieldOff, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Types ──────────────────────────────────────────────────────────
type Severity = 'info' | 'warning' | 'critical';

interface LogEntry {
  id: string;
  admin_id: string | null;
  admin_email: string | null;
  admin_name: string | null;
  role: string | null;
  action: string;
  module: string;
  description: string;
  severity: Severity;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

// ── Helpers ────────────────────────────────────────────────────────
const SEVERITY_STYLES: Record<Severity, string> = {
  info: 'bg-blue-50 text-blue-600 border-blue-100',
  warning: 'bg-amber-50 text-amber-600 border-amber-100',
  critical: 'bg-red-50 text-red-600 border-red-100',
};

const SEVERITY_ICONS: Record<Severity, React.ReactNode> = {
  info: <Info size={12} />,
  warning: <AlertTriangle size={12} />,
  critical: <Shield size={12} />,
};

const MODULE_COLORS: Record<string, string> = {
  auth: 'bg-purple-50 text-purple-600',
  products: 'bg-green-50 text-green-600',
  orders: 'bg-blue-50 text-blue-600',
  users: 'bg-orange-50 text-orange-600',
  settings: 'bg-gray-100 text-gray-600',
  coupons: 'bg-pink-50 text-pink-600',
  content: 'bg-teal-50 text-teal-600',
  system: 'bg-slate-50 text-slate-600',
};

const MODULES = ['all', 'auth', 'products', 'orders', 'users', 'settings', 'coupons', 'content'];
const SEVERITIES = ['all', 'info', 'warning', 'critical'];
const DATE_RANGES = [
  { label: 'Today', value: 'today' },
  { label: 'Last 7 days', value: '7d' },
  { label: 'Last 30 days', value: '30d' },
  { label: 'All time', value: 'all' },
];

function getDateFrom(range: string): string | null {
  const now = new Date();
  if (range === 'today') {
    now.setHours(0, 0, 0, 0);
    return now.toISOString();
  }
  if (range === '7d') { now.setDate(now.getDate() - 7); return now.toISOString(); }
  if (range === '30d') { now.setDate(now.getDate() - 30); return now.toISOString(); }
  return null;
}

function exportCSV(logs: LogEntry[]) {
  const headers = ['Date', 'Admin', 'Email', 'Role', 'Module', 'Action', 'Severity', 'Description'];
  const rows = logs.map(l => [
    new Date(l.created_at).toLocaleString(),
    l.admin_name || '',
    l.admin_email || '',
    l.role || '',
    l.module,
    l.action,
    l.severity,
    `"${(l.description || '').replace(/"/g, "'")}"`,
  ]);
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `zeenvaro-logs-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Main Page ──────────────────────────────────────────────────────
export default function SystemLogsPage() {
  const { profile } = useAdmin();

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [module, setModule] = useState('all');
  const [severity, setSeverity] = useState('all');
  const [dateRange, setDateRange] = useState('7d');
  const [page, setPage] = useState(0);
  const PER_PAGE = 25;

  // Detail drawer
  const [selected, setSelected] = useState<LogEntry | null>(null);

  // ── Access guard ─────────────────────────────────────────────────
  const isSuperAdmin = profile?.role === 'super_admin';

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('admin_activity_logs')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(page * PER_PAGE, (page + 1) * PER_PAGE - 1);

      if (module !== 'all') query = query.eq('module', module);
      if (severity !== 'all') query = query.eq('severity', severity);
      const from = getDateFrom(dateRange);
      if (from) query = query.gte('created_at', from);
      if (search.trim()) {
        query = query.or(
          `admin_email.ilike.%${search}%,admin_name.ilike.%${search}%,action.ilike.%${search}%,description.ilike.%${search}%`
        );
      }

      const { data, error: qErr, count } = await query;

      if (qErr) {
        if (qErr.code === '42P01' || qErr.message?.includes('does not exist')) {
          setError('table_missing');
        } else {
          setError(qErr.message);
        }
        return;
      }

      setLogs((data as LogEntry[]) || []);
      setTotal(count || 0);
    } catch (e: any) {
      setError(e.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [module, severity, dateRange, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLogs();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchLogs]);

  // ── Access denied ────────────────────────────────────────────────
  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-4 text-center">
        <div className="p-5 bg-red-50 rounded-3xl">
          <ShieldOff size={40} className="text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-primary">Access Restricted</h2>
        <p className="text-muted max-w-sm text-sm">
          System Logs are restricted to <strong>Super Admins</strong> only.
          Contact your Super Admin if you need access.
        </p>
      </div>
    );
  }

  // ── Table missing state ──────────────────────────────────────────
  if (error === 'table_missing') {
    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        <PageHeader onExport={() => exportCSV(logs)} onRefresh={fetchLogs} loading={loading} total={total} />
        <div className="p-8 bg-amber-50 border border-amber-100 rounded-[32px] flex items-start gap-6">
          <div className="p-4 bg-amber-100 rounded-2xl shrink-0">
            <AlertTriangle size={28} className="text-amber-600" />
          </div>
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-amber-800">Database Table Missing</h2>
            <p className="text-sm text-amber-700">
              The <code className="bg-amber-100 px-1 rounded font-mono">admin_activity_logs</code> table does not exist.
              Run the SQL schema in your Supabase Dashboard → SQL Editor.
            </p>
            <button onClick={fetchLogs} className="px-5 py-2.5 bg-amber-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-amber-700 transition-colors">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      <PageHeader onExport={() => exportCSV(logs)} onRefresh={fetchLogs} loading={loading} total={total} />

      {/* Filters */}
      <Card className="p-6 bg-white border-none shadow-sm rounded-3xl">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/50" size={16} />
            <Input
              placeholder="Search admin, action, description..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
              className="pl-10 h-11 bg-gray-50 border-gray-100 rounded-xl text-sm"
            />
          </div>

          {/* Date range */}
          <FilterSelect label="Period" value={dateRange} onChange={v => { setDateRange(v); setPage(0); }}>
            {DATE_RANGES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
          </FilterSelect>

          {/* Module */}
          <FilterSelect label="Module" value={module} onChange={v => { setModule(v); setPage(0); }}>
            {MODULES.map(m => <option key={m} value={m}>{m === 'all' ? 'All Modules' : m}</option>)}
          </FilterSelect>

          {/* Severity */}
          <FilterSelect label="Severity" value={severity} onChange={v => { setSeverity(v); setPage(0); }}>
            {SEVERITIES.map(s => <option key={s} value={s}>{s === 'all' ? 'All Severity' : s}</option>)}
          </FilterSelect>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden border-none shadow-sm rounded-[32px] bg-white">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-muted text-xs uppercase tracking-widest font-bold animate-pulse">Loading Logs...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3 text-center">
            <AlertTriangle size={36} className="text-red-400" />
            <p className="font-bold text-primary">Failed to load logs</p>
            <p className="text-sm text-muted max-w-xs">{error}</p>
            <button onClick={fetchLogs} className="px-5 py-2 bg-primary text-white rounded-xl text-xs font-bold">Retry</button>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3 text-center">
            <div className="p-5 bg-gray-50 rounded-3xl">
              <Activity size={36} className="text-muted/40" />
            </div>
            <p className="font-bold text-primary">No logs found</p>
            <p className="text-sm text-muted">Try changing your filters or date range.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Timestamp</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Admin</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Module</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Action</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Severity</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Description</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.map(log => (
                  <tr
                    key={log.id}
                    className="group hover:bg-gray-50/50 transition-colors cursor-pointer"
                    onClick={() => setSelected(log)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs text-muted whitespace-nowrap">
                        <Clock size={12} className="shrink-0" />
                        {new Date(log.created_at).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                          {(log.admin_name || log.admin_email || '?').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-primary whitespace-nowrap">{log.admin_name || '—'}</p>
                          <p className="text-[10px] text-muted">{log.role || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${MODULE_COLORS[log.module] || 'bg-gray-100 text-gray-600'}`}>
                        {log.module}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-primary whitespace-nowrap">{log.action}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-widest ${SEVERITY_STYLES[log.severity] || SEVERITY_STYLES.info}`}>
                        {SEVERITY_ICONS[log.severity]}
                        {log.severity}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <p className="text-xs text-muted truncate">{log.description}</p>
                    </td>
                    <td className="px-6 py-4">
                      <ChevronDown size={14} className="text-muted/40 group-hover:text-primary transition-colors rotate-[-90deg]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <p className="text-xs text-muted">
              Showing {page * PER_PAGE + 1}–{Math.min((page + 1) * PER_PAGE, total)} of {total} logs
            </p>
            <div className="flex gap-2">
              <button
                disabled={page === 0}
                onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-gray-100 hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-gray-100 hover:bg-gray-50 disabled:opacity-40 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Detail Drawer */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-primary/30 backdrop-blur-sm"
              onClick={() => setSelected(null)}
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-full max-w-lg z-50 bg-white shadow-2xl overflow-y-auto"
            >
              <div className="p-8 bg-primary text-white flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-heading font-bold">Log Details</h2>
                  <p className="text-white/60 text-xs mt-1 font-mono">{selected.id}</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                {/* Severity + Module badges */}
                <div className="flex gap-3 flex-wrap">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold uppercase tracking-widest ${SEVERITY_STYLES[selected.severity]}`}>
                    {SEVERITY_ICONS[selected.severity]} {selected.severity}
                  </span>
                  <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-widest ${MODULE_COLORS[selected.module] || 'bg-gray-100 text-gray-600'}`}>
                    {selected.module}
                  </span>
                </div>

                <DetailSection title="Action">
                  <p className="font-bold text-primary">{selected.action}</p>
                </DetailSection>

                <DetailSection title="Description">
                  <p className="text-sm text-muted leading-relaxed">{selected.description}</p>
                </DetailSection>

                <DetailSection title="Admin">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary font-bold">
                      {(selected.admin_name || '?').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-primary text-sm">{selected.admin_name || '—'}</p>
                      <p className="text-xs text-muted">{selected.admin_email}</p>
                      <p className="text-[10px] text-muted uppercase tracking-widest mt-0.5">{selected.role}</p>
                    </div>
                  </div>
                </DetailSection>

                <DetailSection title="Timestamp">
                  <p className="text-sm font-mono text-primary">{new Date(selected.created_at).toLocaleString()}</p>
                </DetailSection>

                {selected.ip_address && (
                  <DetailSection title="IP Address">
                    <p className="text-sm font-mono text-muted">{selected.ip_address}</p>
                  </DetailSection>
                )}

                {selected.metadata && Object.keys(selected.metadata).length > 0 && (
                  <DetailSection title="Metadata">
                    <pre className="text-xs bg-gray-50 rounded-2xl p-4 overflow-x-auto text-muted font-mono leading-relaxed">
                      {JSON.stringify(selected.metadata, null, 2)}
                    </pre>
                  </DetailSection>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────

function PageHeader({ onExport, onRefresh, loading, total }: {
  onExport: () => void;
  onRefresh: () => void;
  loading: boolean;
  total: number;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary text-accent rounded-2xl shadow-lg shadow-primary/20">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="text-4xl font-heading font-bold text-primary tracking-tight">System Logs</h1>
            <p className="text-muted text-sm mt-1">{total} total records</p>
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-2 px-5 py-3 bg-gray-100 text-primary rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-5 py-3 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
        >
          <Download size={14} />
          Export CSV
        </button>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onChange, children }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] font-black uppercase tracking-widest text-muted ml-1">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="appearance-none h-11 pl-4 pr-8 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary/10 transition-all cursor-pointer"
        >
          {children}
        </select>
        <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted/50 pointer-events-none" />
      </div>
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">{title}</p>
      <div className="p-4 bg-gray-50 rounded-2xl">{children}</div>
    </div>
  );
}
