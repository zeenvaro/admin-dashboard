'use client';

import { useEffect, useState } from 'react';
import { getReviews, addReview, updateReview, deleteReview, getProducts } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Plus, Edit2, Trash2, Star, CheckCircle, XCircle, Search, MessageSquare } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const initialForm = {
    customer_name: '',
    rating: 5,
    content: '',
    language: 'en',
    status: 'approved',
    product_id: ''
  };
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [reviewsData, productsData] = await Promise.all([
      getReviews(),
      getProducts()
    ]);
    setReviews(reviewsData);
    setProducts(productsData);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.customer_name || !formData.content) {
       toast.error("Name and Content are required");
       return;
    }

    const savePromise = async () => {
      if (editingReview) {
        await updateReview(editingReview.id, formData);
      } else {
        await addReview(formData);
      }
    };

    toast.promise(savePromise(), {
      loading: editingReview ? 'Updating review...' : 'Adding review...',
      success: () => {
        setIsModalOpen(false);
        loadData();
        setEditingReview(null);
        setFormData(initialForm);
        return editingReview ? 'Review updated' : 'Review added';
      },
      error: 'Failed to save review'
    });
  }

  function handleEdit(review: any) {
    setEditingReview(review);
    setFormData({
      customer_name: review.customer_name || '',
      rating: review.rating || 5,
      content: review.content || '',
      language: review.language || 'en',
      status: review.status || 'pending',
      product_id: review.product_id || ''
    });
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this review?')) {
      toast.promise(deleteReview(id), {
         loading: 'Deleting...',
         success: () => {
           loadData();
           return 'Review deleted';
         },
         error: 'Failed to delete review'
      });
    }
  }

  async function toggleStatus(review: any) {
    const newStatus = review.status === 'approved' ? 'hidden' : 'approved';
    toast.promise(updateReview(review.id, { status: newStatus }), {
       loading: 'Updating status...',
       success: () => {
         loadData();
         return `Review ${newStatus}`;
       },
       error: 'Failed to update status'
    });
  }

  const filteredReviews = reviews.filter(r => 
    r.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark">Reviews</h1>
          <p className="text-muted">Manage customer feedback and testimonials.</p>
        </div>
        <Button onClick={() => { setEditingReview(null); setFormData(initialForm); setIsModalOpen(true); }} className="gap-2 bg-primary hover:scale-105 transition-transform shadow-xl shadow-primary/20">
          <Plus size={18} /> Add Review
        </Button>
      </div>

      <Card className="p-0 overflow-hidden border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] bg-white rounded-[40px]">
        <div className="p-6 border-b border-gray-100 flex items-center gap-4 bg-white">
           <div className="relative flex-1 max-w-md">
             <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
             <Input 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="pl-12 h-12 bg-gray-50 border-none rounded-2xl" 
               placeholder="Search reviews..." 
             />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right">
            <thead className="bg-gray-50/50 text-muted text-[10px] uppercase tracking-widest font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Customer & Rating</th>
                <th className="px-8 py-4">Review</th>
                <th className="px-8 py-4">Product</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4 text-right rtl:text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Reviews...</td></tr>
              ) : filteredReviews.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted italic">No reviews found.</td></tr>
              ) : (
                filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
                          <MessageSquare size={16} />
                        </div>
                        <div>
                          <p className="font-bold text-dark">{review.customer_name}</p>
                          <div className="flex items-center text-accent mt-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={10} fill={i < review.rating ? "currentColor" : "none"} className={i >= review.rating ? "text-gray-300" : ""} />
                            ))}
                            <span className="text-[9px] font-bold text-muted ml-2 uppercase tracking-widest">{review.language}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 max-w-xs">
                      <p className="text-sm text-dark line-clamp-2">{review.content}</p>
                    </td>
                    <td className="px-8 py-5 text-sm text-muted font-medium">
                      {review.products?.name_en || 'General Review'}
                    </td>
                    <td className="px-8 py-5">
                      <button 
                        onClick={() => toggleStatus(review)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 transition-colors ${
                          review.status === 'approved' ? 'bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-700' : 'bg-gray-100 text-gray-700 hover:bg-green-100 hover:text-green-700'
                        }`}
                        title={review.status === 'approved' ? 'Click to hide' : 'Click to approve'}
                      >
                        {review.status === 'approved' ? <CheckCircle size={12} /> : <XCircle size={12} />}
                        {review.status || 'Pending'}
                      </button>
                    </td>
                    <td className="px-8 py-5 text-right rtl:text-left">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleEdit(review)} className="p-2 hover:bg-blue-50 text-blue-500 rounded-xl transition-all">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(review.id)} className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-all">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingReview ? 'Edit Review' : 'Add Review'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Customer Name</label>
              <Input value={formData.customer_name} onChange={e => setFormData({...formData, customer_name: e.target.value})} className="h-12 rounded-xl" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Rating (1-5)</label>
              <Input type="number" min="1" max="5" value={formData.rating} onChange={e => setFormData({...formData, rating: Number(e.target.value)})} className="h-12 rounded-xl" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Language</label>
              <select value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                 <option value="en">English</option>
                 <option value="fr">Français</option>
                 <option value="ar">العربية</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Status</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                 <option value="approved">Approved</option>
                 <option value="pending">Pending</option>
                 <option value="hidden">Hidden</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Linked Product</label>
              <select value={formData.product_id || ''} onChange={e => setFormData({...formData, product_id: e.target.value || ''})} className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                 <option value="">General (No specific product)</option>
                 {products.map(p => (
                   <option key={p.id} value={p.id}>{p.name_en || p.name_fr || p.name_ar}</option>
                 ))}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Review Content</label>
              <textarea value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[120px]" required />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
             <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)} className="rounded-xl px-6">Cancel</Button>
             <Button type="submit" className="rounded-xl px-8 shadow-xl shadow-primary/20 hover:scale-105 transition-transform">{editingReview ? 'Update Review' : 'Save Review'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
