'use client';

import { useState, useEffect } from 'react';
import { 
  Truck, 
  MessageCircle, 
  Mail, 
  Clock, 
  Save, 
  Edit3, 
  Send,
  History,
  FileText
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-hot-toast';
import { 
  getShippingTracking, 
  updateShippingTracking, 
  getOrderTimeline, 
  addTimelineEvent,
  getCommunicationLogs,
  logWhatsAppMessage,
  logEmailMessage
} from '@/lib/tracking';
import { supabase } from '@/lib/supabase';

interface OrderCommunicationPanelProps {
  order: any;
  onUpdate?: () => void;
}

export default function OrderCommunicationPanel({ order, onUpdate }: OrderCommunicationPanelProps) {
  const [activeTab, setActiveTab] = useState<'shipping' | 'timeline' | 'whatsapp' | 'email' | 'notes'>('shipping');
  const [loading, setLoading] = useState(true);
  const [sendingMessage, setSendingMessage] = useState<string | null>(null);
  
  // Data
  const [tracking, setTracking] = useState<any>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [internalNotes, setInternalNotes] = useState(order.internal_notes || '');

  // Forms
  const [trackingForm, setTrackingForm] = useState({
    shipping_company: '',
    tracking_number: '',
    shipping_status: order.status || 'pending',
    estimated_delivery: ''
  });
  
  const [timelineForm, setTimelineForm] = useState({
    status: order.status || 'pending',
    description: ''
  });

  const [messageForm, setMessageForm] = useState({
    type: 'order_update',
    content: ''
  });

  useEffect(() => {
    if (order?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadData();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInternalNotes(order.internal_notes || '');
    }
  }, [order?.id]);

  async function loadData() {
    setLoading(true);
    try {
      const [trackData, timeData, commData] = await Promise.all([
        getShippingTracking(order.id),
        getOrderTimeline(order.id),
        getCommunicationLogs(order.id)
      ]);
      
      setTracking(trackData);
      setTimeline(timeData);
      setLogs(commData);
      
      if (trackData) {
        setTrackingForm({
          shipping_company: trackData.shipping_company || '',
          tracking_number: trackData.tracking_number || '',
          shipping_status: trackData.shipping_status || order.status,
          estimated_delivery: trackData.estimated_delivery ? new Date(trackData.estimated_delivery).toISOString().split('T')[0] : ''
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const handleSaveTracking = async () => {
    try {
      await updateShippingTracking(order.id, trackingForm);
      toast.success('Tracking information updated');
      loadData();
      if (onUpdate) onUpdate();
    } catch (err) {
      toast.error('Failed to update tracking');
    }
  };

  const handleAddTimeline = async () => {
    if (!timelineForm.status) return;
    try {
      await addTimelineEvent(order.id, timelineForm.status, timelineForm.description);
      setTimelineForm({ ...timelineForm, description: '' });
      toast.success('Timeline event added');
      loadData();
      if (onUpdate) onUpdate();
    } catch (err) {
      toast.error('Failed to add timeline event');
    }
  };

  const handleSaveNotes = async () => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ internal_notes: internalNotes })
        .eq('id', order.id);
      if (error) throw error;
      toast.success('Internal notes saved');
      if (onUpdate) onUpdate();
    } catch (err) {
      toast.error('Failed to save notes');
    }
  };

  const handleSendAPIWhatsApp = async (messageType: string, customMessage?: string) => {
    setSendingMessage(messageType);
    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          messageType,
          customMessage
        })
      });
      const data = await response.json();
      if (data.success) {
        toast.success(`WhatsApp ${messageType} notification sent successfully!`);
        if (messageType === 'custom') {
          setMessageForm({ ...messageForm, content: '' });
        }
        await loadData();
        if (onUpdate) onUpdate();
      } else {
        toast.error(`Failed to send WhatsApp: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      console.error(err);
      toast.error('Network error sending WhatsApp');
    } finally {
      setSendingMessage(null);
    }
  };

  const handleSendWhatsApp = async () => {
    if (!messageForm.content) return;
    try {
      // Here you would normally integrate with WhatsApp API
      // For now, we open WhatsApp Web and log it
      const text = encodeURIComponent(messageForm.content);
      window.open(`https://wa.me/${(order.customer_phone || '').replace(/\D/g, '')}?text=${text}`, '_blank');
      
      await logWhatsAppMessage(order.id, order.customer_phone, messageForm.type, messageForm.content);
      setMessageForm({ ...messageForm, content: '' });
      toast.success('WhatsApp action logged');
      loadData();
    } catch (err) {
      toast.error('Failed to log WhatsApp');
    }
  };

  const handleSendEmail = async () => {
    if (!messageForm.content || !order.customer_email) return;
    try {
      // Here you would normally integrate with an Email Provider (e.g. Resend)
      // For now, we open mailto and log it
      const subject = encodeURIComponent(`Update on your ZEENVARO Order #${order.id.slice(0,8).toUpperCase()}`);
      const body = encodeURIComponent(messageForm.content);
      window.location.href = `mailto:${order.customer_email}?subject=${subject}&body=${body}`;
      
      await logEmailMessage(order.id, order.customer_email, messageForm.type, `Update on your ZEENVARO Order`);
      setMessageForm({ ...messageForm, content: '' });
      toast.success('Email action logged');
      loadData();
    } catch (err) {
      toast.error('Failed to log Email');
    }
  };

  const tabs = [
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'timeline', label: 'Timeline', icon: Clock },
    { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'notes', label: 'Notes', icon: FileText }
  ] as const;

  if (loading) {
    return <div className="p-8 text-center text-muted animate-pulse font-bold text-xs uppercase tracking-widest">Loading Communications...</div>;
  }

  return (
    <div className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm mt-6">
      <div className="flex overflow-x-auto border-b border-gray-100 bg-gray-50/50">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-[11px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                isActive 
                ? 'text-primary border-b-2 border-primary bg-white' 
                : 'text-muted hover:text-dark hover:bg-gray-100'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-6 md:p-8">
        
        {/* SHIPPING TRACKING */}
        {activeTab === 'shipping' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <h4 className="text-sm font-bold text-dark mb-4">Shipping & Delivery Tracking</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Shipping Company</label>
                <input 
                  type="text" 
                  value={trackingForm.shipping_company}
                  onChange={e => setTrackingForm({...trackingForm, shipping_company: e.target.value})}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 transition-all text-sm font-medium"
                  placeholder="e.g. Amana, Aramex"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Tracking Number</label>
                <input 
                  type="text" 
                  value={trackingForm.tracking_number}
                  onChange={e => setTrackingForm({...trackingForm, tracking_number: e.target.value})}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 transition-all text-sm font-medium"
                  placeholder="Tracking code"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Shipping Status</label>
                <select 
                  value={trackingForm.shipping_status}
                  onChange={e => setTrackingForm({...trackingForm, shipping_status: e.target.value})}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 transition-all text-sm font-medium"
                >
                  <option value="pending">Pending</option>
                  <option value="preparing">Preparing</option>
                  <option value="shipped">Shipped</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                  <option value="returned">Returned</option>
                  <option value="failed">Failed Delivery</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Estimated Delivery</label>
                <input 
                  type="date" 
                  value={trackingForm.estimated_delivery}
                  onChange={e => setTrackingForm({...trackingForm, estimated_delivery: e.target.value})}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 ring-primary/20 transition-all text-sm font-medium"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button onClick={handleSaveTracking} className="rounded-xl px-6 h-12 text-[11px] font-bold uppercase tracking-widest">
                <Save size={16} className="mr-2" /> Save Tracking Info
              </Button>
            </div>
          </div>
        )}

        {/* TIMELINE */}
        {activeTab === 'timeline' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-4">
              <h4 className="text-sm font-bold text-dark">Add Timeline Event</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select 
                  value={timelineForm.status}
                  onChange={e => setTimelineForm({...timelineForm, status: e.target.value})}
                  className="h-12 px-4 rounded-xl border border-gray-200 bg-white focus:ring-2 ring-primary/20 text-sm font-medium"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="preparing">Preparing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <input 
                  type="text" 
                  value={timelineForm.description}
                  onChange={e => setTimelineForm({...timelineForm, description: e.target.value})}
                  placeholder="Optional description (e.g. Courier picked up package)"
                  className="md:col-span-2 h-12 px-4 rounded-xl border border-gray-200 bg-white focus:ring-2 ring-primary/20 text-sm font-medium"
                />
              </div>
              <div className="flex justify-end">
                <Button onClick={handleAddTimeline} className="rounded-xl px-6 h-12 text-[11px] font-bold uppercase tracking-widest bg-dark text-white">
                  Add Event
                </Button>
              </div>
            </div>

            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
              {timeline.map((event, i) => (
                <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                    <Clock size={14} />
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-dark capitalize">{event.status}</span>
                      <time className="text-[10px] text-muted font-bold tracking-wider">{new Date(event.created_at).toLocaleDateString()}</time>
                    </div>
                    {event.description && <p className="text-sm text-gray-500">{event.description}</p>}
                  </div>
                </div>
              ))}
              {timeline.length === 0 && (
                <p className="text-center text-muted text-sm italic py-4">No timeline events recorded yet.</p>
              )}
            </div>
          </div>
        )}

        {/* WHATSAPP */}
        {activeTab === 'whatsapp' && (() => {
          const whatsappLogs = logs.filter(l => l.channel === 'whatsapp');
          const lastWhatsAppLog = whatsappLogs[0];
          const lastStatus = lastWhatsAppLog ? lastWhatsAppLog.status : 'none';
          const lastSentAt = lastWhatsAppLog ? new Date(lastWhatsAppLog.sent_at || lastWhatsAppLog.created_at).toLocaleString() : null;
          const lastType = lastWhatsAppLog ? lastWhatsAppLog.message_type : null;

          return (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              
              {/* TOP HEADER STATUS PANEL */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Customer Phone</span>
                  <span className="text-base font-bold text-dark mt-1">{order.customer_phone || 'N/A'}</span>
                  <span className="text-[10px] text-muted font-medium mt-1">Normalizes to: {(order.customer_phone || '').replace(/\D/g, '').startsWith('0') ? '+212' + (order.customer_phone || '').replace(/\D/g, '').substring(1) : '+' + (order.customer_phone || '').replace(/\D/g, '')}</span>
                </div>
                
                <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Last WhatsApp Status</span>
                  <div className="flex items-center gap-2 mt-1">
                    {lastStatus === 'sent' && (
                      <span className="px-2.5 py-1 text-[10px] font-bold bg-green-50 text-green-600 rounded-full border border-green-200/50 uppercase tracking-wider">Sent</span>
                    )}
                    {lastStatus === 'delivered' && (
                      <span className="px-2.5 py-1 text-[10px] font-bold bg-blue-50 text-blue-600 rounded-full border border-blue-200/50 uppercase tracking-wider">Delivered</span>
                    )}
                    {lastStatus === 'failed' && (
                      <span className="px-2.5 py-1 text-[10px] font-bold bg-red-50 text-red-600 rounded-full border border-red-200/50 uppercase tracking-wider">Failed</span>
                    )}
                    {lastStatus === 'none' && (
                      <span className="px-2.5 py-1 text-[10px] font-bold bg-gray-100 text-gray-500 rounded-full border border-gray-200 uppercase tracking-wider">No Message Sent</span>
                    )}
                  </div>
                  <span className="text-[10px] text-muted font-medium mt-1">
                    {lastSentAt ? `${lastType?.replace('_', ' ').toUpperCase()} • ${lastSentAt}` : 'No events logged yet'}
                  </span>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col justify-between">
                  <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Active Provider</span>
                  <span className="text-sm font-bold text-dark mt-1 capitalize">{lastWhatsAppLog?.provider || 'WhatsApp API Server'}</span>
                  <span className="text-[10px] text-muted font-medium mt-1">Auto-configured in settings</span>
                </div>
              </div>

              {/* ACTION CENTER */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* LEFT COLUMN: TRIGGER BUTTONS & COMPOSER */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-6">
                    <div>
                      <h4 className="text-xs font-bold text-dark uppercase tracking-widest mb-1">Instant Workflow Dispatch</h4>
                      <p className="text-[11px] text-muted">Click to automatically generate and send dynamic multilingual transactional messages.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        onClick={() => handleSendAPIWhatsApp('confirmation')}
                        disabled={sendingMessage !== null}
                        className="h-11 rounded-xl text-[10px] font-bold uppercase tracking-widest border bg-white text-dark hover:bg-gray-50 hover:text-dark flex items-center justify-center"
                      >
                        {sendingMessage === 'confirmation' ? 'Sending...' : 'Resend Confirm'}
                      </Button>
                      
                      <Button
                        onClick={() => handleSendAPIWhatsApp('preparing')}
                        disabled={sendingMessage !== null}
                        className="h-11 rounded-xl text-[10px] font-bold uppercase tracking-widest border bg-white text-dark hover:bg-gray-50 hover:text-dark flex items-center justify-center"
                      >
                        {sendingMessage === 'preparing' ? 'Preparing Update' : 'Send Preparing'}
                      </Button>
                      
                      <Button
                        onClick={() => handleSendAPIWhatsApp('shipped')}
                        disabled={sendingMessage !== null}
                        className="h-11 rounded-xl text-[10px] font-bold uppercase tracking-widest border bg-white text-dark hover:bg-gray-50 hover:text-dark flex items-center justify-center"
                      >
                        {sendingMessage === 'shipped' ? 'Shipping Update' : 'Send Shipped'}
                      </Button>
                      
                      <Button
                        onClick={() => handleSendAPIWhatsApp('delivered')}
                        disabled={sendingMessage !== null}
                        className="h-11 rounded-xl text-[10px] font-bold uppercase tracking-widest border bg-white text-dark hover:bg-gray-50 hover:text-dark flex items-center justify-center"
                      >
                        {sendingMessage === 'delivered' ? 'Delivered Update' : 'Send Delivered'}
                      </Button>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-dark uppercase tracking-widest mb-1">Custom Message Composer</h4>
                      <p className="text-[11px] text-muted">Draft a unique message to the customer. Choose your delivery channel below.</p>
                    </div>
                    
                    <textarea
                      value={messageForm.content}
                      onChange={e => setMessageForm({ ...messageForm, content: e.target.value })}
                      rows={4}
                      className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white resize-none text-xs font-semibold focus:ring-2 ring-primary/20"
                      placeholder="Enter custom message text here..."
                    />

                    <div className="flex flex-col gap-2">
                      <Button
                        onClick={() => handleSendAPIWhatsApp('custom', messageForm.content)}
                        disabled={sendingMessage !== null || !messageForm.content}
                        className="w-full rounded-xl h-11 text-[10px] font-bold uppercase tracking-widest bg-dark text-white border-none shadow-md"
                      >
                        {sendingMessage === 'custom' ? 'Sending Custom...' : 'Send Custom Message (API)'}
                      </Button>
                      
                      <button
                        onClick={handleSendWhatsApp}
                        disabled={!messageForm.content}
                        className="w-full rounded-xl h-11 text-[10px] font-bold uppercase tracking-widest border border-[#25D366]/30 text-[#25D366] bg-white hover:bg-[#25D366]/5 flex items-center justify-center gap-1 font-semibold transition-all disabled:opacity-50"
                      >
                        <MessageCircle size={14} /> Open WhatsApp Web (Manual)
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: DETAILED HISTORY TABLE */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
                    <h4 className="text-xs font-bold text-dark uppercase tracking-widest mb-4 flex items-center gap-2">
                      <History size={16} /> WhatsApp Notification History
                    </h4>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-gray-100">
                            <th className="pb-3 text-[10px] font-bold text-muted uppercase tracking-widest">Date / Time</th>
                            <th className="pb-3 text-[10px] font-bold text-muted uppercase tracking-widest">Type</th>
                            <th className="pb-3 text-[10px] font-bold text-muted uppercase tracking-widest">Provider</th>
                            <th className="pb-3 text-[10px] font-bold text-muted uppercase tracking-widest">Status</th>
                            <th className="pb-3 text-[10px] font-bold text-muted uppercase tracking-widest">API Ref</th>
                          </tr>
                        </thead>
                        <tbody>
                          {whatsappLogs.map((log, index) => (
                            <tr key={log.id || index} className="border-b border-gray-50/50 hover:bg-gray-50/50 transition-colors">
                              <td className="py-3 text-[11px] font-medium text-dark whitespace-nowrap">
                                {new Date(log.sent_at || log.created_at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                              </td>
                              <td className="py-3 text-[11px] font-bold capitalize text-dark">
                                <span className="inline-block px-2 py-0.5 bg-gray-100 rounded text-[9px] tracking-wide">
                                  {log.message_type}
                                </span>
                              </td>
                              <td className="py-3 text-[11px] font-medium text-muted capitalize">
                                {log.provider}
                              </td>
                              <td className="py-3 text-[11px]">
                                {log.status === 'sent' && (
                                  <span className="text-green-600 font-bold text-[9px] uppercase tracking-wider bg-green-50 px-2 py-0.5 rounded border border-green-200/50">Sent</span>
                                )}
                                {log.status === 'delivered' && (
                                  <span className="text-blue-600 font-bold text-[9px] uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-200/50">Delivered</span>
                                )}
                                {log.status === 'failed' && (
                                  <span className="text-red-600 font-bold text-[9px] uppercase tracking-wider bg-red-50 px-2 py-0.5 rounded border border-red-200/50">Failed</span>
                                )}
                                {log.status === 'pending' && (
                                  <span className="text-yellow-600 font-bold text-[9px] uppercase tracking-wider bg-yellow-50 px-2 py-0.5 rounded border border-yellow-200/50">Pending</span>
                                )}
                              </td>
                              <td className="py-3 text-[11px] text-muted font-mono whitespace-nowrap">
                                {log.response_id ? (log.response_id.startsWith('mock') ? 'Mock API' : log.response_id.slice(0, 10) + '...') : 'N/A'}
                              </td>
                            </tr>
                          ))}
                          {whatsappLogs.length === 0 && (
                            <tr>
                              <td colSpan={5} className="py-8 text-center text-xs text-muted italic">
                                No WhatsApp transactions recorded for this order.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          );
        })()}

        {/* EMAIL */}
        {activeTab === 'email' && (
          <div className="grid md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-6">
              <h4 className="text-sm font-bold text-dark flex items-center gap-2">
                <Mail size={18} className="text-primary" /> Send Email
              </h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Email Type</label>
                  <select 
                    value={messageForm.type}
                    onChange={e => setMessageForm({...messageForm, type: e.target.value})}
                    className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm font-medium"
                  >
                    <option value="invoice">Send Invoice</option>
                    <option value="shipping_update">Shipping Update</option>
                    <option value="customer_support">Customer Support</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Email Content</label>
                  <textarea 
                    value={messageForm.content}
                    onChange={e => setMessageForm({...messageForm, content: e.target.value})}
                    rows={5}
                    className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white resize-none text-sm font-medium"
                    placeholder="Type your Email message..."
                  />
                </div>
                {!order.customer_email ? (
                  <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold text-center">No email address on file.</div>
                ) : (
                  <Button 
                    onClick={handleSendEmail}
                    className="w-full rounded-xl h-12 text-[11px] font-bold uppercase tracking-widest shadow-lg"
                  >
                    <Send size={16} className="mr-2" /> Open Mail Client & Log
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-dark flex items-center gap-2">
                <History size={16} /> Email History
              </h4>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {logs.filter(l => l.channel === 'email').map((log, i) => (
                  <div key={i} className="p-4 bg-gray-50 border border-gray-100 rounded-2xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-primary">{log.email_type.replace('_', ' ')}</span>
                      <span className="text-[10px] text-muted">{new Date(log.sent_at).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-dark font-medium">{log.subject}</p>
                  </div>
                ))}
                {logs.filter(l => l.channel === 'email').length === 0 && (
                  <p className="text-sm text-muted italic">No Email logs found.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* INTERNAL NOTES */}
        {activeTab === 'notes' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-bold text-dark flex items-center gap-2">
                <FileText size={18} /> Internal Notes (Private)
              </h4>
            </div>
            <textarea 
              value={internalNotes}
              onChange={e => setInternalNotes(e.target.value)}
              rows={8}
              className="w-full p-6 rounded-2xl border border-gray-200 bg-yellow-50/50 focus:bg-yellow-50 focus:ring-2 ring-yellow-400/20 transition-all text-sm font-medium resize-none"
              placeholder="Add internal notes about this order, customer preferences, or special instructions..."
            />
            <div className="flex justify-end">
              <Button onClick={handleSaveNotes} className="rounded-xl px-8 h-12 text-[11px] font-bold uppercase tracking-widest bg-dark text-white">
                <Save size={16} className="mr-2" /> Save Notes
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
