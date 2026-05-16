'use client';

import { useEffect, useState } from 'react';
import { getBundles, addBundle, updateBundle, deleteBundle, getProducts } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Plus, Edit2, Trash2, Package, Search, Gift } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminBundlesPage() {
  const [bundles, setBundles] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBundle, setEditingBundle] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'products' | 'ar' | 'fr' | 'en'>('basic');
  const [searchQuery, setSearchQuery] = useState('');

  const initialForm = {
    name_ar: '', name_fr: '', name_en: '',
    slug: '', price: 0, compare_price: 0, 
    status: 'active', image: '', discount_badge: '',
    description_ar: '', description_fr: '', description_en: ''
  };

  const [formData, setFormData] = useState(initialForm);
  const [selectedProducts, setSelectedProducts] = useState<{product_id: string, quantity: number}[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [bundlesData, productsData] = await Promise.all([
      getBundles(),
      getProducts()
    ]);
    setBundles(bundlesData);
    setProducts(productsData);
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name_en || !formData.slug) {
       toast.error("Name (EN) and Slug are required");
       return;
    }
    if (selectedProducts.length === 0) {
       toast.error("Please select at least one product for the bundle");
       return;
    }

    const savePromise = async () => {
      if (editingBundle) {
        await updateBundle(editingBundle.id, formData, selectedProducts);
      } else {
        await addBundle(formData, selectedProducts);
      }
    };

    toast.promise(savePromise(), {
      loading: editingBundle ? 'Updating bundle...' : 'Creating bundle...',
      success: () => {
        setIsModalOpen(false);
        loadData();
        setEditingBundle(null);
        setFormData(initialForm);
        setSelectedProducts([]);
        return editingBundle ? 'Bundle updated successfully' : 'Bundle created successfully';
      },
      error: 'Failed to save bundle'
    });
  }

  function handleEdit(bundle: any) {
    setEditingBundle(bundle);
    setFormData({ ...initialForm, ...bundle });
    
    // Map bundle items to selectedProducts format
    const items = bundle.bundle_items?.map((item: any) => ({
      product_id: item.product_id,
      quantity: item.quantity
    })) || [];
    
    setSelectedProducts(items);
    setActiveTab('basic');
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this bundle?')) {
      toast.promise(deleteBundle(id), {
         loading: 'Deleting...',
         success: () => {
           loadData();
           return 'Bundle deleted';
         },
         error: 'Failed to delete bundle'
      });
    }
  }

  function handleProductToggle(productId: string) {
    const exists = selectedProducts.find(p => p.product_id === productId);
    if (exists) {
      setSelectedProducts(selectedProducts.filter(p => p.product_id !== productId));
    } else {
      setSelectedProducts([...selectedProducts, { product_id: productId, quantity: 1 }]);
    }
  }

  function handleQuantityChange(productId: string, quantity: number) {
    if (quantity < 1) return;
    setSelectedProducts(selectedProducts.map(p => 
      p.product_id === productId ? { ...p, quantity } : p
    ));
  }

  const filteredBundles = bundles.filter(b => 
    b.name_en?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.slug?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dark">Ritual Bundles</h1>
          <p className="text-muted">Curate and manage product collections.</p>
        </div>
        <Button onClick={() => { setEditingBundle(null); setFormData(initialForm); setSelectedProducts([]); setActiveTab('basic'); setIsModalOpen(true); }} className="gap-2 bg-primary hover:scale-105 transition-transform shadow-xl shadow-primary/20">
          <Plus size={18} /> New Bundle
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
               placeholder="Search bundles..." 
             />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left rtl:text-right">
            <thead className="bg-gray-50/50 text-muted text-[10px] uppercase tracking-widest font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-4">Bundle</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Products</th>
                <th className="px-8 py-4">Price</th>
                <th className="px-8 py-4 text-right rtl:text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted font-bold tracking-widest animate-pulse">Loading Bundles...</td></tr>
              ) : filteredBundles.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-muted italic">No bundles found.</td></tr>
              ) : (
                filteredBundles.map((bundle) => (
                  <tr key={bundle.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
                          {bundle.image ? <img src={bundle.image} alt={bundle.name_en || 'Bundle'} className="w-full h-full object-cover" /> : <Gift size={20} />}
                        </div>
                        <div>
                          <p className="font-bold text-dark">{bundle.name_en || 'Unnamed Bundle'}</p>
                          <p className="text-[10px] text-muted tracking-widest uppercase mt-0.5">/{bundle.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        bundle.status === 'active' ? 'bg-green-100 text-green-700' :
                        bundle.status === 'draft' ? 'bg-gray-100 text-gray-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {bundle.status || 'Active'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm font-bold text-muted">
                       {bundle.bundle_items?.length || 0} items
                    </td>
                    <td className="px-8 py-5 font-bold text-dark">
                       {bundle.price} MAD 
                       {bundle.compare_price > bundle.price && <span className="text-muted line-through text-xs ml-2">{bundle.compare_price}</span>}
                       {bundle.discount_badge && <span className="ml-2 bg-accent/10 text-accent px-2 py-0.5 rounded text-[9px] uppercase tracking-widest">{bundle.discount_badge}</span>}
                    </td>
                    <td className="px-8 py-5 text-right rtl:text-left">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleEdit(bundle)} className="p-2 hover:bg-blue-50 text-blue-500 rounded-xl transition-all">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(bundle.id)} className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-all">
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
        title={editingBundle ? 'Edit Ritual Bundle' : 'Create Ritual Bundle'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="flex border-b border-gray-100 mb-6 gap-6 px-1">
             {[
               { id: 'basic', label: 'Basic Info' },
               { id: 'products', label: 'Products' },
               { id: 'en', label: 'English' },
               { id: 'fr', label: 'FranÃ§ais' },
               { id: 'ar', label: 'Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©' }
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
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Bundle Name (EN - Main)</label>
                  <Input value={formData.name_en} onChange={e => setFormData({...formData, name_en: e.target.value})} className="h-12 rounded-xl" required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">URL Slug</label>
                  <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="h-12 rounded-xl" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Bundle Price (MAD)</label>
                  <Input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="h-12 rounded-xl" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Compare Price (MAD)</label>
                  <Input type="number" value={formData.compare_price} onChange={e => setFormData({...formData, compare_price: Number(e.target.value)})} className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Discount Badge</label>
                  <Input value={formData.discount_badge} onChange={e => setFormData({...formData, discount_badge: e.target.value})} className="h-12 rounded-xl" placeholder="e.g. Save 20%" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full h-12 rounded-xl border border-gray-200 px-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                     <option value="active">Active</option>
                     <option value="draft">Draft</option>
                     <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-dark uppercase tracking-widest">Image URL</label>
                  <Input value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="h-12 rounded-xl" placeholder="/images/bundle.jpg" />
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div className="space-y-4">
                 <p className="text-xs font-bold text-muted uppercase tracking-widest">Select products to include in this bundle</p>
                 <div className="space-y-2">
                    {products.map(product => {
                       const isSelected = selectedProducts.find(p => p.product_id === product.id);
                       return (
                         <div key={product.id} className={`flex items-center justify-between p-4 border rounded-2xl transition-all ${isSelected ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-gray-200'}`}>
                            <div className="flex items-center gap-4">
                               <input 
                                 type="checkbox" 
                                 checked={!!isSelected}
                                 onChange={() => handleProductToggle(product.id)}
                                 className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                               />
                               <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                                     {product.image ? <img src={product.image} alt={product.name_en || 'Product'} className="w-full h-full object-cover rounded-lg" /> : <Package size={16} className="text-muted" />}
                                  </div>
                                  <div>
                                     <p className="font-bold text-dark text-sm">{product.name_en}</p>
                                     <p className="text-[10px] font-bold text-muted uppercase tracking-widest">{product.price} MAD</p>
                                  </div>
                               </div>
                            </div>
                            {isSelected && (
                               <div className="flex items-center gap-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Qty</label>
                                  <Input 
                                    type="number" 
                                    min="1" 
                                    value={isSelected.quantity} 
                                    onChange={(e) => handleQuantityChange(product.id, Number(e.target.value))}
                                    className="w-20 h-10 text-center rounded-xl"
                                  />
                               </div>
                            )}
                         </div>
                       );
                    })}
                 </div>
              </div>
            )}

            {activeTab === 'en' && (
              <div className="space-y-6">
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Bundle Description (EN)</label><textarea value={formData.description_en} onChange={e => setFormData({...formData, description_en: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[150px]" /></div>
              </div>
            )}

            {activeTab === 'fr' && (
              <div className="space-y-6">
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Bundle Name (FR)</label><Input value={formData.name_fr} onChange={e => setFormData({...formData, name_fr: e.target.value})} className="h-12 rounded-xl" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest">Bundle Description (FR)</label><textarea value={formData.description_fr} onChange={e => setFormData({...formData, description_fr: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[150px]" /></div>
              </div>
            )}

            {activeTab === 'ar' && (
              <div className="space-y-6" dir="rtl">
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">Bundle Name (AR)</label><Input value={formData.name_ar} onChange={e => setFormData({...formData, name_ar: e.target.value})} className="h-12 rounded-xl text-right" /></div>
                <div className="space-y-2"><label className="text-xs font-bold text-dark uppercase tracking-widest block text-right">Bundle Description (AR)</label><textarea value={formData.description_ar} onChange={e => setFormData({...formData, description_ar: e.target.value})} className="w-full rounded-xl border border-gray-200 p-4 text-sm min-h-[150px]" /></div>
              </div>
            )}
            
          </div>
          
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 mt-auto bg-white sticky bottom-0">
             <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)} className="rounded-xl px-6">Cancel</Button>
             <Button type="submit" className="rounded-xl px-8 shadow-xl shadow-primary/20 hover:scale-105 transition-transform">{editingBundle ? 'Update Bundle' : 'Save New Bundle'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
