'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, Plus, X, Image as ImageIcon, Tag } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { isVideoUrl } from '@/lib/utils';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 20 * 1024 * 1024;

interface FormData {
  name: string;
  description: string;
  price: string;
  brand_id: string;
  category_id: string;
  main_image_url: string;
  is_active: boolean;
}

interface StockItem {
  size: string;
  quantity: number;
}

interface MediaItem {
  url: string;
  type: 'image' | 'video';
}

export default function ProductForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isNew = id === 'new';
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    price: '',
    brand_id: '',
    category_id: '',
    main_image_url: '',
    is_active: true
  });

  const [stock, setStock] = useState<StockItem[]>([
    { size: 'Talle Único', quantity: 0 }
  ]);
  const [newSizeName, setNewSizeName] = useState('');

  const [media, setMedia] = useState<MediaItem[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    async function fetchData() {
      const [bResult, cResult] = await Promise.all([
        supabase.from('brands').select('*'),
        supabase.from('categories').select('*'),
      ]);

      if (bResult.data) setBrands(bResult.data);
      if (cResult.data) setCategories(cResult.data);

      if (!isNew) {
        const { data: pData } = await supabase
          .from('products')
          .select('*, product_stock(*), product_images(*)')
          .eq('id', id)
          .single();

        if (pData) {
          setFormData({
            name: pData.name,
            description: pData.description || '',
            price: pData.price.toString(),
            brand_id: pData.brand_id || '',
            category_id: pData.category_id || '',
            main_image_url: pData.main_image_url || '',
            is_active: pData.is_active
          });

          if (pData.product_stock && pData.product_stock.length > 0) {
            setStock(pData.product_stock.map((s: { size: string; quantity: number }) => ({ size: s.size, quantity: s.quantity })));
          }

          setMedia(pData.product_images?.map((img: { url: string }) => ({
            url: img.url,
            type: isVideoUrl(img.url) ? 'video' as const : 'image' as const
          })) || []);
        }
      }
    }
    fetchData();
  }, [id, isNew]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;

    if (file.size > maxSize) {
      toast.error('Archivo demasiado pesado', {
        description: `El máximo permitido para ${isVideo ? 'videos' : 'imágenes'} es de ${maxSize / (1024 * 1024)}MB.`
      });
      return;
    }

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.floor(Math.random() * 10000)}.${fileExt}`;
      const filePath = `product-media/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      const newMediaItem = { url: publicUrl, type: isVideo ? 'video' as const : 'image' as const };
      setMedia(prev => [...prev, newMediaItem]);

      if (!formData.main_image_url && !isVideo) {
        setFormData(prev => ({ ...prev, main_image_url: publicUrl }));
      }

      toast.success('Archivo subido correctamente');
    } catch (error: unknown) {
      toast.error('Error al subir archivo', { description: error instanceof Error ? error.message : 'Error desconocido' });
    } finally {
      setUploading(false);
    }
  };

  const addSizeTag = () => {
    if (!newSizeName.trim()) return;
    if (stock.some(s => s.size.toLowerCase() === newSizeName.trim().toLowerCase())) {
      toast.error('Ese talle ya existe');
      return;
    }
    setStock([...stock, { size: newSizeName.trim(), quantity: 0 }]);
    setNewSizeName('');
  };

  const removeSizeTag = (size: string) => {
    setStock(stock.filter(s => s.size !== size));
  };

  const updateStockQuantity = (size: string, quantity: number) => {
    setStock(stock.map(s => s.size === size ? { ...s, quantity } : s));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const productData = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      brand_id: formData.brand_id || null,
      category_id: formData.category_id || null,
      main_image_url: formData.main_image_url,
      is_active: formData.is_active
    };

    let productId = id;

    if (isNew) {
      const { data, error } = await supabase.from('products').insert([productData]).select().single();
      if (error) {
        setLoading(false);
        return toast.error('Error al crear producto', { description: error.message });
      }
      productId = data.id;
    } else {
      const { error } = await supabase.from('products').update(productData).eq('id', id);
      if (error) {
        setLoading(false);
        return toast.error('Error al actualizar producto', { description: error.message });
      }
    }

    await Promise.all([
      supabase.from('product_stock').delete().eq('product_id', productId),
      supabase.from('product_images').delete().eq('product_id', productId),
    ]);

    const insertPromises = [];
    if (stock.length > 0) {
      insertPromises.push(
        supabase.from('product_stock').insert(
          stock.map(s => ({ product_id: productId, size: s.size, quantity: s.quantity }))
        )
      );
    }
    if (media.length > 0) {
      insertPromises.push(
        supabase.from('product_images').insert(
          media.map((m, i) => ({ product_id: productId, url: m.url, order: i }))
        )
      );
    }
    await Promise.all(insertPromises);

    setLoading(false);
    toast.success(isNew ? 'Producto creado' : 'Cambios guardados');
    router.push('/admin/dashboard');
  };

  return (
    <div className="space-y-8 md:space-y-12 pb-20">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <Link href="/admin/dashboard" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-neutral-500 hover:text-black transition-colors">
          <ArrowLeft size={14} aria-hidden="true" /> Volver
        </Link>
        <div className="flex w-full md:w-auto gap-3">
          {!isNew && (
            <button
              type="button"
              onClick={async () => {
                if (confirm('¿Eliminar producto?')) {
                  await supabase.from('products').delete().eq('id', id);
                  toast.success('Producto eliminado');
                  router.push('/admin/dashboard');
                }
              }}
              className="flex-1 md:flex-none px-6 py-4 bg-red-50 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-widest"
            >
              Eliminar
            </button>
          )}
          <button
            form="product-form"
            type="submit"
            disabled={loading || uploading}
            className="flex-1 md:flex-none px-8 py-4 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>

      <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
        <div className="lg:col-span-2 space-y-8 md:space-y-12">
          <section className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] border-b pb-4 text-neutral-500">Info General</h3>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label htmlFor="product-name" className="text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-2 block">Nombre</label>
                <input
                  id="product-name"
                  type="text" required value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full p-4 bg-white rounded-xl border border-neutral-100 focus:border-black outline-none font-bold text-sm"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="product-brand" className="text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-2 block">Marca</label>
                  <select
                    id="product-brand"
                    value={formData.brand_id}
                    onChange={(e) => setFormData({...formData, brand_id: e.target.value})}
                    className="w-full p-4 bg-white rounded-xl border border-neutral-100 focus:border-black outline-none font-bold text-sm"
                  >
                    <option value="">Seleccionar...</option>
                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="product-category" className="text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-2 block">Categoría</label>
                  <select
                    id="product-category"
                    value={formData.category_id}
                    onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                    className="w-full p-4 bg-white rounded-xl border border-neutral-100 focus:border-black outline-none font-bold text-sm"
                  >
                    <option value="">Seleccionar...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">Multimedia</h3>
              <label className="cursor-pointer px-4 py-2 bg-neutral-100 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all flex items-center gap-2">
                {uploading ? <div className="w-3 h-3 border-2 border-current border-t-transparent animate-spin rounded-full" /> : <Plus size={14} aria-hidden="true" />}
                {uploading ? 'Subiendo...' : 'Subir'}
                <input type="file" hidden accept="image/*,video/*" onChange={handleFileUpload} disabled={uploading} />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {media.map((m, i) => (
                <div key={i} className="group relative aspect-square rounded-xl bg-white overflow-hidden border border-neutral-100">
                  {m.type === 'video' ? (
                    <video src={m.url} className="w-full h-full object-contain p-2" preload="none" />
                  ) : (
                    <img src={m.url} alt={`Multimedia ${i + 1}`} className="w-full h-full object-contain p-4" loading="lazy" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const removedUrl = m.url;
                        const newMedia = media.filter((_, idx) => idx !== i);
                        setMedia(newMedia);
                        if (formData.main_image_url === removedUrl) {
                          const nextImage = newMedia.find(item => item.type === 'image');
                          setFormData({ ...formData, main_image_url: nextImage ? nextImage.url : '' });
                        }
                      }}
                      className="p-2 bg-red-500 text-white rounded-full hover:scale-110 transition-transform"
                      aria-label="Eliminar multimedia"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                    {m.type === 'image' && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, main_image_url: m.url });
                          toast.success('Imagen principal actualizada');
                        }}
                        className={`p-2 rounded-full ${formData.main_image_url === m.url ? 'bg-green-500 text-white' : 'bg-white text-black'}`}
                        aria-label="Establecer como imagen principal"
                      >
                        <ImageIcon size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8 md:space-y-12">
          <section className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] border-b pb-4 text-neutral-500">Precio</h3>
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
              <label htmlFor="product-price" className="text-[9px] font-black uppercase tracking-widest text-neutral-500 mb-2 block">Precio ARS</label>
              <input
                id="product-price"
                type="number" step="0.01" required value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                className="w-full p-4 bg-neutral-50 rounded-xl border-none outline-none font-black text-xl"
              />
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">Talles y Stock</h3>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
              <div className="flex gap-2">
                <label htmlFor="new-size" className="sr-only">Nuevo talle</label>
                <input
                  id="new-size"
                  type="text"
                  placeholder="Ej: 7 1/4, 7 3/8..."
                  value={newSizeName}
                  onChange={(e) => setNewSizeName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSizeTag())}
                  className="flex-1 p-3 bg-neutral-50 rounded-xl outline-none text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={addSizeTag}
                  className="p-3 bg-black text-white rounded-xl"
                  aria-label="Agregar talle"
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-3">
                {stock.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-neutral-50 p-3 rounded-xl">
                    <div className="flex items-center gap-2">
                      <Tag size={12} className="text-neutral-500" aria-hidden="true" />
                      <span className="text-[10px] font-black uppercase tracking-widest">{s.size}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <label htmlFor={`stock-${idx}`} className="sr-only">Cantidad para {s.size}</label>
                      <input
                        id={`stock-${idx}`}
                        type="number"
                        min="0"
                        value={s.quantity}
                        onChange={(e) => updateStockQuantity(s.size, parseInt(e.target.value) || 0)}
                        className="w-16 p-2 bg-white rounded-lg text-center font-bold text-xs outline-none border border-neutral-100"
                      />
                      <button
                        type="button"
                        onClick={() => removeSizeTag(s.size)}
                        className="text-red-400 hover:text-red-500 transition-colors"
                        aria-label={`Eliminar talle ${s.size}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
