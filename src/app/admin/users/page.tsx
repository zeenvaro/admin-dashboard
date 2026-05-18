'use client';

import { useEffect, useState } from 'react';
import { 
  getAdminProfiles, saveAdminProfile, deleteAdminUser, 
  getAdminActivityLogs
} from '@/lib/db';
import { useAdmin } from '@/context/AdminContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-hot-toast';
import { 
  Plus, Trash2, Edit2, Shield, ShieldCheck, 
  UserPlus, Search, Users,
  Mail, Calendar, Clock, Lock, CheckCircle, XCircle,
  Activity, ArrowUpRight, UserX, UserCheck, ShieldAlert, AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminUsersPage() {
  const { profile: currentAdmin, hasPermission } = useAdmin();
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableReady, setTableReady] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'users' | 'activity'>('users');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userForm, setUserForm] = useState({
    full_name: '',
    email: '',
    role: 'viewer',
    status: 'active'
  });

  const roles = [
    { id: 'super_admin', label: 'Super Admin', color: 'bg-red-50 text-red-600 border-red-100', icon: ShieldCheck },
    { id: 'manager', label: 'Manager', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: Shield },
    { id: 'content_editor', label: 'Content Editor', color: 'bg-green-50 text-green-600 border-green-100', icon: Edit2 },
    { id: 'support_agent', label: 'Support Agent', color: 'bg-purple-50 text-purple-600 border-purple-100', icon: UserPlus },
    { id: 'viewer', label: 'Viewer', color: 'bg-gray-50 text-gray-600 border-gray-100', icon: Lock },
  ];

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const { supabase } = await import('@/lib/supabase');

      // Test if the table exists first
      const { error: tableCheck } = await supabase
        .from('admin_profiles')
        .select('id')
        .limit(1);

      if (tableCheck && (tableCheck.code === '42P01' || tableCheck.message?.includes('does not exist') || tableCheck.code === 'PGRST116')) {
        setTableReady(false);
        setLoading(false);
        return;
      }

      setTableReady(true);
      const [usersData, logsData] = await Promise.all([
        getAdminProfiles(),
        getAdminActivityLogs(20)
      ]);
      setUsers(usersData || []);
      setLogs(logsData || []);
    } catch (error) {
      console.error('loadData error:', error);
      // Don't crash the page — show empty state instead
      setTableReady(false);
    } finally {
      setLoading(false);
    }
  }

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasPermission('users', 'manage')) {
      toast.error('Access denied');
      return;
    }

    try {
      const data = editingUser ? { ...userForm, id: editingUser.id } : userForm;
      await saveAdminProfile(data);
      toast.success(editingUser ? 'User updated' : 'User created');
      setIsModalOpen(false);
      loadData();
    } catch (error) {
      toast.error('Failed to save user');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to remove this admin user? This action cannot be undone.')) return;
    
    try {
      await deleteAdminUser(id);
      toast.success('User removed successfully');
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove user');
    }
  };

  const handleToggleStatus = async (user: any) => {
    if (user.auth_user_id === currentAdmin?.auth_user_id) {
      toast.error('You cannot deactivate your own account');
      return;
    }

    try {
      const newStatus = user.status === 'active' ? 'inactive' : 'active';
      await saveAdminProfile({ ...user, status: newStatus });
      toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
      loadData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-muted font-medium tracking-widest uppercase text-xs animate-pulse">Loading Admin Directory...</p>
      </div>
    );
  }

  if (!tableReady) {
    return (
      <div className="max-w-7xl mx-auto space-y-8 pb-20">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary text-accent rounded-2xl shadow-lg shadow-primary/20">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-4xl font-heading font-bold text-primary tracking-tight">Admin Directory</h1>
        </div>
        <div className="p-8 bg-amber-50 border border-amber-100 rounded-[32px] flex items-start gap-6">
          <div className="p-4 bg-amber-100 rounded-2xl shrink-0">
            <AlertTriangle size={28} className="text-amber-600" />
          </div>
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-amber-800">Database Setup Required</h2>
            <p className="text-sm text-amber-700 leading-relaxed">
              The <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">admin_profiles</code> table was not found in your Supabase database.
              You need to run the SQL schema to create the required tables.
            </p>
            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-widest text-amber-600">Steps to fix:</p>
              <ol className="text-sm text-amber-700 space-y-2 list-decimal ml-4">
                <li>Open your <strong>Supabase Dashboard</strong> → SQL Editor</li>
                <li>Run the admin schema SQL (create tables: <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-xs">admin_profiles</code>, <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-xs">admin_permissions</code>, <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-xs">admin_activity_logs</code>)</li>
                <li>Refresh this page</li>
              </ol>
            </div>
            <button
              onClick={() => loadData()}
              className="mt-2 px-6 py-3 bg-amber-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-amber-700 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary text-accent rounded-2xl shadow-lg shadow-primary/20">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-4xl font-heading font-bold text-primary tracking-tight">Admin Directory</h1>
          </div>
          <p className="text-muted text-lg ml-1">Manage dashboard access, roles, and security permissions.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => {
              setEditingUser(null);
              setUserForm({ full_name: '', email: '', role: 'viewer', status: 'active' });
              setIsModalOpen(true);
            }}
            className="bg-primary text-white hover:bg-primary/90 rounded-xl h-12 px-6 shadow-xl shadow-primary/10"
            disabled={!hasPermission('users', 'manage')}
          >
            <UserPlus size={18} className="mr-2" />
            Add Admin
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Admins', value: users.length, icon: Users, color: 'text-blue-600' },
          { label: 'Super Admins', value: users.filter(u => u.role === 'super_admin').length, icon: ShieldCheck, color: 'text-red-600' },
          { label: 'Active Sessions', value: users.filter(u => u.status === 'active').length, icon: CheckCircle, color: 'text-green-600' },
          { label: 'Actions Logged', value: logs.length, icon: Activity, color: 'text-purple-600' },
        ].map((stat, i) => (
          <Card key={i} className="p-6 bg-white border-none shadow-sm hover:shadow-md transition-all rounded-3xl group">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-2xl bg-gray-50 group-hover:bg-primary/5 transition-colors ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-muted uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-primary">{stat.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 p-1.5 bg-gray-100/50 rounded-2xl w-fit border border-gray-100">
          {[
            { id: 'users', label: 'Admin Users', icon: <Users size={16} /> },
            { id: 'activity', label: 'Activity Logs', icon: <Activity size={16} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                ? 'bg-white text-primary shadow-md border border-gray-100' 
                : 'text-muted hover:text-primary hover:bg-white/50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'users' ? (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted/50" size={18} />
                  <Input 
                    placeholder="Search by name or email..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 bg-white border-gray-100 rounded-xl focus:ring-primary/20"
                  />
                </div>
              </div>

              <Card className="overflow-hidden border-none shadow-sm rounded-[32px] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50/50 border-b border-gray-100">
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Admin User</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Role & Privilege</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Status</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted">Activity</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {filteredUsers.map((user) => {
                        const roleInfo = roles.find(r => r.id === user.role) || roles[roles.length - 1];
                        return (
                          <tr key={user.id} className="group hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary font-bold text-lg border border-primary/10">
                                  {user.full_name?.charAt(0) || user.email?.charAt(0)}
                                </div>
                                <div>
                                  <p className="font-bold text-primary">{user.full_name}</p>
                                  <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                                    <Mail size={12} />
                                    {user.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest ${roleInfo.color}`}>
                                <roleInfo.icon size={12} />
                                {roleInfo.label}
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${user.status === 'active' ? 'text-green-600' : 'text-gray-400'}`}>
                                {user.status === 'active' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                {user.status === 'active' ? 'Active' : 'Disabled'}
                              </span>
                            </td>
                            <td className="px-8 py-5">
                              <div className="space-y-1">
                                <p className="text-xs font-medium text-primary flex items-center gap-1.5">
                                  <Clock size={12} className="text-muted" />
                                  {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never logged in'}
                                </p>
                                <p className="text-[10px] text-muted flex items-center gap-1.5">
                                  <Calendar size={12} />
                                  Joined {new Date(user.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </td>
                            <td className="px-8 py-5 text-right">
                              <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => {
                                    setEditingUser(user);
                                    setUserForm({
                                      full_name: user.full_name,
                                      email: user.email,
                                      role: user.role,
                                      status: user.status
                                    });
                                    setIsModalOpen(true);
                                  }}
                                  className="p-2.5 text-muted hover:text-primary hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-gray-100 transition-all"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button 
                                  onClick={() => handleToggleStatus(user)}
                                  className={`p-2.5 rounded-xl shadow-sm border border-transparent hover:border-gray-100 transition-all ${user.status === 'active' ? 'text-orange-400 hover:text-orange-500 hover:bg-orange-50' : 'text-green-400 hover:text-green-500 hover:bg-green-50'}`}
                                >
                                  {user.status === 'active' ? <UserX size={16} /> : <UserCheck size={16} />}
                                </button>
                                <button 
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="p-2.5 text-red-300 hover:text-red-600 hover:bg-red-50 rounded-xl shadow-sm border border-transparent hover:border-gray-100 transition-all"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <Card className="p-8 bg-white border-none shadow-sm rounded-[32px]">
                <div className="space-y-8">
                  {logs.map((log, i) => (
                    <div key={log.id} className="relative flex gap-6">
                      {i !== logs.length - 1 && (
                        <div className="absolute left-[23px] top-12 bottom-[-32px] w-px bg-gray-100" />
                      )}
                      <div className="relative z-10 w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-primary shadow-sm border border-gray-100 shrink-0">
                        {log.action?.includes('create') ? <Plus size={20} /> : 
                         log.action?.includes('delete') ? <Trash2 size={20} /> : 
                         log.action?.includes('login') ? <Clock size={20} /> : <Activity size={20} />}
                      </div>
                      <div className="flex-1 pb-8">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-bold text-primary">
                            {log.admin_profiles?.full_name || 'System'} 
                            <span className="mx-2 text-muted font-normal">performed</span>
                            <span className="px-2 py-0.5 bg-gray-100 rounded-md uppercase text-[10px] font-black tracking-widest">{log.action}</span>
                          </p>
                          <span className="text-xs text-muted">{new Date(log.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-muted">{log.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-[10px] font-bold text-muted/60 uppercase tracking-widest">
                          <span className="flex items-center gap-1"><Shield size={10} /> {log.module}</span>
                          {log.ip_address && <span className="flex items-center gap-1"><ArrowUpRight size={10} /> {log.ip_address}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 bg-primary text-white flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/10 rounded-2xl">
                    <UserPlus size={24} className="text-accent" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-heading font-bold">{editingUser ? 'Refine Admin Profile' : 'Invite New Admin'}</h2>
                    <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-1">Authorization Matrix</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <XCircle size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveUser} className="p-10 space-y-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-muted ml-1">Full Name</label>
                    <Input 
                      placeholder="e.g. Alexander Vance"
                      value={userForm.full_name} 
                      onChange={e => setUserForm({...userForm, full_name: e.target.value})}
                      className="h-14 bg-gray-50 border-gray-100 rounded-2xl px-6 focus:ring-primary/10"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-muted ml-1">Secure Email Address</label>
                    <Input 
                      type="email"
                      placeholder="admin@zeenvaro.com"
                      value={userForm.email} 
                      onChange={e => setUserForm({...userForm, email: e.target.value})}
                      className="h-14 bg-gray-50 border-gray-100 rounded-2xl px-6 focus:ring-primary/10"
                      required
                      disabled={!!editingUser}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-[0.2em] text-muted ml-1">Access Role</label>
                      <select 
                        value={userForm.role} 
                        onChange={e => setUserForm({...userForm, role: e.target.value})}
                        className="w-full h-14 bg-gray-50 border-gray-100 rounded-2xl px-6 font-bold text-primary appearance-none focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                      >
                        {roles.map(role => (
                          <option key={role.id} value={role.id}>{role.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-[0.2em] text-muted ml-1">Account Status</label>
                      <select 
                        value={userForm.status} 
                        onChange={e => setUserForm({...userForm, status: e.target.value})}
                        className="w-full h-14 bg-gray-50 border-gray-100 rounded-2xl px-6 font-bold text-primary appearance-none focus:ring-2 focus:ring-primary/10 transition-all outline-none"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Disabled</option>
                      </select>
                    </div>
                  </div>
                </div>

                {userForm.role === 'super_admin' && (
                  <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-start gap-4">
                    <ShieldAlert size={20} className="text-red-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-red-600 font-medium leading-relaxed">
                      <strong>Elevated Privilege Alert:</strong> Super Admins have unrestricted access to all dashboard modules, including financial data and user management. Use caution.
                    </p>
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1 h-14 rounded-2xl font-bold uppercase tracking-widest text-xs">Cancel</Button>
                  <Button type="submit" className="flex-1 h-14 bg-primary text-white hover:bg-primary/90 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-primary/20">
                    {editingUser ? 'Save Updates' : 'Send Invitation'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
