'use client';

import { useEffect, useState } from 'react';
import { getAllBlogPosts, addBlogPost, updateBlogPost, deleteBlogPost } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Plus, Edit2, Trash2, Search, FileText, Image as ImageIcon, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'en' | 'fr' | 'ar'>('en');

  const initialForm = {
    slug: '',
    image: '',
    category: '',
    status: 'draft',
    seo_title: '',
    meta_description: '',
    title_en: '', title_fr: '', title_ar: '',
    excerpt_en: '', excerpt_fr: '', excerpt_ar: '',
    content_en: '', content_fr: '', content_ar: ''
  };
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const data = await getAllBlogPosts();
    setPosts(data);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.slug) {
       toast.error("Slug is required");
       return;
    }

    const savePromise = async () => {
      if (editingPost) {
        await updateBlogPost(editingPost.id, formData);
      } else {
        await addBlogPost(formData);
      }
    };

    toast.promise(savePromise(), {
      loading: editingPost ? 'Updating post...' : 'Creating post...',
      success: () => {
        setIsModalOpen(false);
        loadData();
        setEditingPost(null);
        setFormData(initialForm);
        return editingPost ? 'Post updated' : 'Post created';
      },
      error: 'Failed to save post (Check if slug is unique)'
    });
  }

  function handleEdit(post: any) {
    setEditingPost(post);
    setFormData({
      ...initialForm,
      ...post
    });
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this post?')) {
      toast.promise(deleteBlogPost(id), {
         loading: 'Deleting...',
         success: () => {
           loadData();
           return 'Post deleted';
         },
         error: 'Failed to delete post'
      });
    }
  }

  const filteredPosts = posts.filter(p => 
    p.title_en?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.slug?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark">Blog</h1>
          <p className="text-muted">Manage your articles and journal entries.</p>
        </div>
        <Button onClick={() => { setEditingPost(null); setFormData(initialForm); setIsModalOpen(true); }} className="gap-2 bg-primary hover:scale-105 transition-transform shadow-xl shadow-primary/20">
          <Plus size={18} /> Create Article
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
               placeholder="Search articles..." 
             />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right">
            <thead className="bg-gray-50/50 text-muted text-[10px] uppercase tracking-widest font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Article</th>
                <th className="px-8 py-4">Category</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Date</th>
                <th className="px-8 py-4 text-right rtl:text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Articles...</td></tr>
              ) : filteredPosts.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted italic">No articles found.</td></tr>
              ) : (
                filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center">
                          {post.image ? <img src={post.image} alt={post.title_en} className="w-full h-full object-cover" /> : <FileText size={18} className="text-gray-400" />}
                        </div>
                        <div>
                          <p className="font-bold text-dark">{post.title_en || post.slug}</p>
                          <p className="text-xs text-muted">/{post.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-dark font-medium">
                      {post.category || '-'}
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 w-fit ${
                        post.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {post.status === 'published' ? <Eye size={12} /> : <EyeOff size={12} />}
                        {post.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm text-muted">
                      {new Date(post.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-5 text-right rtl:text-left">
                      <div className="flex justify-end gap-2">
                        <Button onClick={() => handleEdit(post)} size="sm" variant="outline" className="h-8 w-8 p-0 rounded-xl text-blue-500 border-blue-100 hover:bg-blue-50">
                          <Edit2 size={14} />
                        </Button>
                        <Button onClick={() => handleDelete(post.id)} size="sm" variant="outline" className="h-8 w-8 p-0 rounded-xl text-red-500 border-red-100 hover:bg-red-50">
                          <Trash2 size={14} />
                        </Button>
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
        title={editingPost ? 'Edit Article' : 'Create Article'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Slug (URL)</label>
              <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/\\s+/g, '-')})} className="h-12 rounded-xl" required placeholder="e.g. benefits-of-argan" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Status</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                 <option value="draft">Draft</option>
                 <option value="published">Published</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Category</label>
              <Input value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="h-12 rounded-xl" placeholder="e.g. Skincare" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Featured Image URL</label>
              <div className="relative">
                <ImageIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <Input value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="pl-12 h-12 rounded-xl" placeholder="https://..." />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">SEO Title</label>
              <Input value={formData.seo_title} onChange={e => setFormData({...formData, seo_title: e.target.value})} className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-dark uppercase tracking-widest">Meta Description</label>
              <Input value={formData.meta_description} onChange={e => setFormData({...formData, meta_description: e.target.value})} className="h-12 rounded-xl" />
            </div>
          </div>

          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            <div className="flex border-b border-gray-200 bg-gray-50">
              <button type="button" onClick={() => setActiveTab('en')} className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest ${activeTab === 'en' ? 'bg-white text-primary border-b-2 border-primary' : 'text-muted'}`}>English</button>
              <button type="button" onClick={() => setActiveTab('fr')} className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest ${activeTab === 'fr' ? 'bg-white text-primary border-b-2 border-primary' : 'text-muted'}`}>FranÃ§ais</button>
              <button type="button" onClick={() => setActiveTab('ar')} className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest ${activeTab === 'ar' ? 'bg-white text-primary border-b-2 border-primary' : 'text-muted'}`}>Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©</button>
            </div>
            
            <div className="p-6 space-y-4 bg-white">
               <div className="space-y-2">
                 <label className="text-xs font-bold text-dark uppercase tracking-widest">Title</label>
                 <Input value={formData[`title_${activeTab}` as keyof typeof formData]} onChange={e => setFormData({...formData, [`title_${activeTab}`]: e.target.value})} className="h-12 rounded-xl" required />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-bold text-dark uppercase tracking-widest">Excerpt</label>
                 <textarea value={formData[`excerpt_${activeTab}` as keyof typeof formData]} onChange={e => setFormData({...formData, [`excerpt_${activeTab}`]: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[80px]" />
               </div>
               <div className="space-y-2">
                 <label className="text-xs font-bold text-dark uppercase tracking-widest">Content (Markdown)</label>
                 <textarea value={formData[`content_${activeTab}` as keyof typeof formData]} onChange={e => setFormData({...formData, [`content_${activeTab}`]: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[200px]" dir={activeTab === 'ar' ? 'rtl' : 'ltr'} />
               </div>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-6">
             <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)} className="rounded-xl px-6">Cancel</Button>
             <Button type="submit" className="rounded-xl px-8 shadow-xl shadow-primary/20 hover:scale-105 transition-transform">{editingPost ? 'Update Article' : 'Publish Article'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
