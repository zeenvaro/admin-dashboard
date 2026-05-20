'use client';

import { useEffect, useState } from 'react';
import { getProducts, addProduct, updateProduct, deleteProduct, uploadProductImage } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Plus, Edit2, Trash2, Package, Search, UploadCloud, X, Loader2, Image as ImageIcon } from 'lucide-react';

import { toast } from 'react-hot-toast';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'ar' | 'fr' | 'en' | 'details'>('basic');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploading, setUploading] = useState(false);

  const initialForm = {
    name_ar: '', name_fr: '', name_en: '',
    slug: '', price: 0, compare_price: 0, stock: 0, category: 'Wellness',
    status: 'active', image: '',
    short_description_ar: '', short_description_fr: '', short_description_en: '',
    description_ar: '', description_fr: '', description_en: '',
    benefits_ar: '', benefits_fr: '', benefits_en: '',
    ingredients_ar: '', ingredients_fr: '', ingredients_en: '',
    how_to_use_ar: '', how_to_use_fr: '', how_to_use_en: '',
    faq_ar: '', faq_fr: '', faq_en: '',
    sku: '', weight: '', meta_title: '', meta_desc: '', tags: ''
  };

  const [formData, setFormData] = useState(initialForm);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      const imageUrl = await uploadProductImage(file);
      setFormData(prev => ({ ...prev, image: imageUrl }));
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);
    const data = await getProducts();
    setProducts(data);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name_en || !formData.slug) {
       toast.error("Name (EN) and Slug are required");
       return;
    }
    const savePromise = async () => {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await addProduct(formData);
      }
    };

    toast.promise(savePromise(), {
      loading: editingProduct ? 'Updating product...' : 'Creating product...',
      success: () => {
        setIsModalOpen(false);
        loadProducts();
        setEditingProduct(null);
        setFormData(initialForm);
        return editingProduct ? 'Product updated successfully' : 'Product created successfully';
      },
      error: 'Failed to save product'
    });
  }

  function handleEdit(product: any) {
    setEditingProduct(product);
    setFormData({ ...initialForm, ...product });
    setActiveTab('basic');
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      toast.promise(deleteProduct(id), {
         loading: 'Deleting...',
         success: () => {
           loadProducts();
           return 'Product deleted';
         },
         error: 'Failed to delete product'
      });
    }
  }

  const filteredProducts = products.filter(p => 
    p.name_en?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.slug?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark">Products Hub</h1>
          <p className="text-muted">Manage your premium wellness catalog.</p>
        </div>
        <Button onClick={() => { setEditingProduct(null); setFormData(initialForm); setActiveTab('basic'); setIsModalOpen(true); }} className="gap-2 bg-primary hover:scale-105 transition-transform shadow-xl shadow-primary/20">
          <Plus size={18} /> New Product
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
               placeholder="Search products by name or slug..." 
             />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right">
            <thead className="bg-gray-50/50 text-muted text-[10px] uppercase tracking-widest font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Product</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Price</th>
                <th className="px-8 py-4">Stock</th>
                <th className="px-8 py-4 text-right rtl:text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Catalog...</td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted italic">No products found.</td></tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
                          {product.image ? <img src={product.image} alt={product.name_en || 'Product'} className="w-full h-full object-cover" /> : <Package size={20} />}
                        </div>
                        <div>
                          <p className="font-bold text-dark">{product.name_en || 'Unnamed Product'}</p>
                          <p className="text-[10px] text-muted tracking-widest uppercase mt-0.5">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        product.status === 'active' ? 'bg-green-100 text-green-700' :
                        product.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                        product.status === 'out_of_stock' ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {product.status || 'Active'}
                      </span>
                    </td>
                    <td className="px-8 py-5 font-bold text-dark">{product.price} MAD {product.compare_price > product.price && <span className="text-muted line-through text-xs ml-2">{product.compare_price}</span>}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        product.stock <= 0 ? 'bg-red-50 text-red-600' : 
                        product.stock < 10 ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'
                      }`}>
                        {product.stock} units
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right rtl:text-left">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleEdit(product)} className="p-2 hover:bg-blue-50 text-blue-500 rounded-xl transition-all">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-all">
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
        title={editingProduct ? 'Edit Ritual Product' : 'Create Ritual Product'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="flex border-b border-gray-100 mb-6 gap-6 px-1">
             {[
               { id: 'basic', label: 'Basic Info' },
               { id: 'details', label: 'Details' },
               { id: 'en', label: 'English' },
               { id: 'fr', label: 'Français' },
               { id: 'ar', label: 'العربية' }
             ].map(tab => (
               <button
                 key={tab.id}
                 type="button"
                 onClick={() => setActiveTab(tab.id as any)}
                 className={`pb-3 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-dark'}`}
               >
                 {tab.label}
               </button>
             ))}
          </div>

          <div className="flex-1 overflow-y-auto pr-2 pb-4 space-y-6">
            {activeTab === 'basic' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Product Name (EN - Main)</label>
                  <Input value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} className="h-12 rounded-xl" required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">URL Slug</label>
                  <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="h-12 rounded-xl" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Price (MAD)</label>
                  <Input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="h-12 rounded-xl" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Compare Price (MAD)</label>
                  <Input type="number" value={formData.compare_price} onChange={e => setFormData({...formData, compare_price: Number(e.target.value)})} className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Stock Level</label>
                  <Input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} className="h-12 rounded-xl" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Category</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                     <option value="Wellness">Wellness</option>
                     <option value="Body Care">Body Care</option>
                     <option value="Hair Care">Hair Care</option>
                     <option value="Skincare">Skincare</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                     <option value="active">Active</option>
                     <option value="draft">Draft</option>
                     <option value="out_of_stock">Out of Stock</option>
                     <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="space-y-3 md:col-span-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest block">Product Image</label>
                  
                  {formData.image ? (
                    <div className="relative group rounded-2xl overflow-hidden border border-gray-100 shadow-sm aspect-video bg-gray-50 flex items-center justify-center max-h-48">
                      <img src={formData.image} alt="Product preview" className="w-full h-full object-contain" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                          className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full transition-transform hover:scale-110 shadow-lg"
                          title="Remove image"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 hover:border-primary/50 rounded-2xl p-8 text-center cursor-pointer bg-gray-50/50 hover:bg-gray-50 transition-all group min-h-[160px]">
                      {uploading ? (
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="animate-spin text-primary" size={32} />
                          <p className="text-xs text-muted font-bold tracking-widest uppercase">Uploading photo...</p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-gray-400 border border-gray-100 shadow-sm group-hover:scale-105 transition-transform">
                            <UploadCloud size={20} className="text-muted" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-dark uppercase tracking-wider">Click or drag image here</p>
                            <p className="text-[10px] text-muted">Supports PNG, JPG, WEBP up to 5MB</p>
                          </div>
                        </div>
                      )}
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageUpload} 
                        className="hidden" 
                        disabled={uploading}
                      />
                    </label>
                  )}
                  
                  <details className="text-[11px] text-muted cursor-pointer select-none">
                    <summary className="hover:text-dark transition-colors font-bold uppercase tracking-wider">Or enter image URL manually</summary>
                    <div className="mt-2 pt-1">
                      <Input 
                        value={formData.image} 
                        onChange={e => setFormData({...formData, image: e.target.value})} 
                        className="h-10 rounded-xl text-xs bg-white border-gray-200" 
                        placeholder="e.g. https://example.com/product.jpg" 
                      />
                    </div>
                  </details>
                </div>
              </div>
            )}

            {activeTab === 'en' && (
              <div className="space-y-6">
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Short Description</label><textarea value={formData.short_description_en} onChange={e => setFormData({...formData, short_description_en: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Full Description</label><textarea value={formData.description_en} onChange={e => setFormData({...formData, description_en: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[150px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Benefits</label><textarea value={formData.benefits_en} onChange={e => setFormData({...formData, benefits_en: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Ingredients</label><textarea value={formData.ingredients_en} onChange={e => setFormData({...formData, ingredients_en: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">How to Use</label><textarea value={formData.how_to_use_en} onChange={e => setFormData({...formData, how_to_use_en: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">FAQ</label><textarea value={formData.faq_en} onChange={e => setFormData({...formData, faq_en: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
              </div>
            )}

            {activeTab === 'fr' && (
              <div className="space-y-6">
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Product Name (FR)</label><Input value={formData.name_fr} onChange={e => setFormData({...formData, name_fr: e.target.value})} className="h-12 rounded-xl" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Short Description</label><textarea value={formData.short_description_fr} onChange={e => setFormData({...formData, short_description_fr: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Full Description</label><textarea value={formData.description_fr} onChange={e => setFormData({...formData, description_fr: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[150px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Benefits</label><textarea value={formData.benefits_fr} onChange={e => setFormData({...formData, benefits_fr: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Ingredients</label><textarea value={formData.ingredients_fr} onChange={e => setFormData({...formData, ingredients_fr: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">How to Use</label><textarea value={formData.how_to_use_fr} onChange={e => setFormData({...formData, how_to_use_fr: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">FAQ</label><textarea value={formData.faq_fr} onChange={e => setFormData({...formData, faq_fr: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
              </div>
            )}

            {activeTab === 'ar' && (
              <div className="space-y-6" dir="rtl">
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">Product Name (AR)</label><Input value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} className="h-12 rounded-xl text-right" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">Short Description</label><textarea value={formData.short_description_ar} onChange={e => setFormData({...formData, short_description_ar: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">Full Description</label><textarea value={formData.description_ar} onChange={e => setFormData({...formData, description_ar: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[150px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">Benefits</label><textarea value={formData.benefits_ar} onChange={e => setFormData({...formData, benefits_ar: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">Ingredients</label><textarea value={formData.ingredients_ar} onChange={e => setFormData({...formData, ingredients_ar: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">How to Use</label><textarea value={formData.how_to_use_ar} onChange={e => setFormData({...formData, how_to_use_ar: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">FAQ</label><textarea value={formData.faq_ar} onChange={e => setFormData({...formData, faq_ar: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" /></div>
              </div>
            )}
            
            {activeTab === 'details' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-4 text-xs text-amber-800 space-y-1.5">
                  <p className="font-bold uppercase tracking-wider">Database Compatibility Mode</p>
                  <p className="opacity-90 leading-relaxed">
                    Logistic details, SEO metadata, and translations are filtered out before sending to Supabase to prevent schema errors. Translation content is rendered dynamically on the storefront.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark uppercase tracking-widest">SKU Code</label>
                    <Input 
                      value={formData.sku || (formData.slug ? `${formData.slug.toUpperCase()}-RITUAL` : '')} 
                      onChange={e => setFormData({...formData, sku: e.target.value})} 
                      className="h-12 rounded-xl" 
                      placeholder="e.g. CALMA-RITUAL-01" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-dark uppercase tracking-widest">Weight / Volume (g/ml)</label>
                    <Input 
                      value={formData.weight} 
                      onChange={e => setFormData({...formData, weight: e.target.value})} 
                      className="h-12 rounded-xl" 
                      placeholder="e.g. 150g" 
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-dark uppercase tracking-widest">Product Tags (Comma Separated)</label>
                    <Input 
                      value={formData.tags} 
                      onChange={e => setFormData({...formData, tags: e.target.value})} 
                      className="h-12 rounded-xl" 
                      placeholder="e.g. sleep, evening, wellness, calming" 
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-dark uppercase tracking-widest">SEO Meta Title</label>
                    <Input 
                      value={formData.meta_title || (formData.name_en ? `${formData.name_en} | Premium Wellness Ritual | ZEENVARO` : '')} 
                      onChange={e => setFormData({...formData, meta_title: e.target.value})} 
                      className="h-12 rounded-xl" 
                      placeholder="Custom SEO Title tag" 
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-dark uppercase tracking-widest">SEO Meta Description</label>
                    <textarea 
                      value={formData.meta_desc || formData.short_description_en} 
                      onChange={e => setFormData({...formData, meta_desc: e.target.value})} 
                      className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[100px]" 
                      placeholder="Search engine snippet description..." 
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 mt-auto bg-white sticky bottom-0">
             <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)} className="rounded-xl px-6">Cancel</Button>
             <Button type="submit" className="rounded-xl px-8 shadow-xl shadow-primary/20 hover:scale-105 transition-transform">{editingProduct ? 'Update Product' : 'Save New Product'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
