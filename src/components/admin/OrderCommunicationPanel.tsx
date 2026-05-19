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
        {activeTab === 'whatsapp' && (
          <div className="grid md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-2">
            <div className="space-y-6">
              <h4 className="text-sm font-bold text-dark flex items-center gap-2">
                <MessageCircle size={18} className="text-[#25D366]" /> Send WhatsApp
              </h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Message Template</label>
                  <select 
                    value={messageForm.type}
                    onChange={e => setMessageForm({...messageForm, type: e.target.value})}
                    className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white text-sm font-medium"
                  >
                    <option value="order_confirmation">Order Confirmation</option>
                    <option value="shipping_update">Shipping Update</option>
                    <option value="delivery_reminder">Delivery Reminder</option>
                    <option value="feedback_request">Feedback Request</option>
                    <option value="custom">Custom Message</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted uppercase tracking-widest">Message Content</label>
                  <textarea 
                    value={messageForm.content}
                    onChange={e => setMessageForm({...messageForm, content: e.target.value})}
                    rows={5}
                    className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white resize-none text-sm font-medium"
                    placeholder="Type your WhatsApp message..."
                  />
                </div>
                <Button 
                  onClick={handleSendWhatsApp}
                  className="w-full rounded-xl h-12 text-[11px] font-bold uppercase tracking-widest bg-[#25D366] hover:bg-[#1da851] text-white border-none shadow-lg shadow-[#25D366]/20"
                >
                  <Send size={16} className="mr-2" /> Open WhatsApp & Log
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-dark flex items-center gap-2">
                <History size={16} /> WhatsApp History
              </h4>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {logs.filter(l => l.channel === 'whatsapp').map((log, i) => (
                  <div key={i} className="p-4 bg-[#25D366]/5 border border-[#25D366]/20 rounded-2xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#25D366]">{log.message_type.replace('_', ' ')}</span>
                      <span className="text-[10px] text-muted">{new Date(log.sent_at).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-dark line-clamp-3">{log.message_content}</p>
                  </div>
                ))}
                {logs.filter(l => l.channel === 'whatsapp').length === 0 && (
                  <p className="text-sm text-muted italic">No WhatsApp logs found.</p>
                )}
              </div>
            </div>
          </div>
        )}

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
