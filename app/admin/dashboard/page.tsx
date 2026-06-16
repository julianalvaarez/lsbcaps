'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Search, Edit2, Trash2, LogOut } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  price: number;
  main_image_url: string;
  is_active: boolean;
  created_at: string;
  brands?: { name: string };
  categories?: { name: string };
  product_stock?: { id: string; size: string; quantity: number }[];
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const fetchProducts = useCallback(async () => {
    const { data } = await supabase
      .from('products')
      .select(`*, brands(name), categories(name), product_stock(*)`)
      .order('created_at', { ascending: false });

    if (data) setProducts(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      await fetchProducts();
      if (cancelled) return;
    }
    load();
    return () => { cancelled = true; };
  }, [fetchProducts]);

  const handleDelete = useCallback(async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;

    const deleteProduct = async () => {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      setProducts(prev => prev.filter(p => p.id !== id));
      return true;
    };

    toast.promise(deleteProduct(), {
      loading: 'Eliminando producto...',
      success: 'Producto eliminado correctamente',
      error: 'Error al eliminar el producto'
    });
  }, []);

  const filteredProducts = products.filter(p => {
    const term = searchTerm.toLowerCase();
    return p.name.toLowerCase().includes(term) ||
      p.brands?.name.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-8 md:space-y-12 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-none">Gestión de Stock</h2>
          <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">Inventario Real-Time</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <button
            onClick={handleLogout}
            className="w-full md:w-auto bg-white text-black border border-neutral-200 px-6 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-3 hover:bg-neutral-50 transition-all"
          >
            <LogOut size={14} aria-hidden="true" /> Salir
          </button>
          <Link
            href="/admin/dashboard/products/new"
            className="w-full md:w-auto bg-black text-white px-8 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-3 shadow-xl hover:scale-105 transition-all"
          >
            <Plus size={16} aria-hidden="true" /> Nueva Gorra
          </Link>
        </div>
      </div>

      <div className="space-y-6">
        <div className="relative group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black transition-colors" size={18} aria-hidden="true" />
          <label htmlFor="admin-search" className="sr-only">Buscar por modelo o marca</label>
          <input
            id="admin-search"
            type="text"
            placeholder="Buscar por modelo o marca..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-6 py-5 bg-white rounded-2xl border border-neutral-100 focus:border-black outline-none text-sm transition-all font-bold shadow-sm"
          />
        </div>

        <div className="hidden md:block bg-white rounded-[2rem] border border-neutral-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-neutral-50/50 text-[10px] uppercase tracking-[0.2em] font-black text-neutral-500">
                <tr>
                  <th scope="col" className="px-8 py-6">Producto</th>
                  <th scope="col" className="px-8 py-6">Marca</th>
                  <th scope="col" className="px-8 py-6">Stock</th>
                  <th scope="col" className="px-8 py-6">Precio</th>
                  <th scope="col" className="px-8 py-6 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {loading ? (
                  <tr><td colSpan={5} className="px-8 py-20 text-center text-[10px] uppercase tracking-widest font-bold text-neutral-400 animate-pulse">Cargando catálogo...</td></tr>
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan={5} className="px-8 py-20 text-center text-[10px] uppercase tracking-widest font-bold text-neutral-400">Sin coincidencias</td></tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr key={p.id} className="group hover:bg-neutral-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-white overflow-hidden border border-neutral-100 shrink-0">
                            <img src={p.main_image_url} alt={p.name} className="w-full h-full object-contain p-1" loading="lazy" />
                          </div>
                          <span className="font-black text-sm uppercase tracking-tight">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-neutral-100 rounded-full text-neutral-600">
                          {p.brands?.name}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-wrap gap-3 max-w-[200px]">
                          {p.product_stock?.map((stock) => (
                            <div key={stock.id} className="flex flex-col items-center">
                              <span className="text-[8px] font-black text-neutral-500 uppercase">{stock.size}</span>
                              <span className={`text-xs font-black ${stock.quantity > 0 ? 'text-black' : 'text-red-400'}`}>
                                {stock.quantity}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-8 py-6 font-black text-sm">{formatPrice(p.price)}</td>
                      <td className="px-8 py-6">
                        <div className="flex items-center justify-end gap-3">
                          <Link href={`/admin/dashboard/products/${p.id}`} className="w-10 h-10 flex items-center justify-center bg-neutral-50 text-black rounded-xl hover:bg-black hover:text-white transition-all shadow-sm" aria-label={`Editar ${p.name}`}>
                            <Edit2 size={16} aria-hidden="true" />
                          </Link>
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                            aria-label={`Eliminar ${p.name}`}
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="md:hidden space-y-4">
          {loading ? (
            <div className="p-10 text-center text-[10px] font-black uppercase tracking-widest text-neutral-400 animate-pulse">Cargando...</div>
          ) : filteredProducts.map((p) => (
            <div key={p.id} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-white border border-neutral-100 overflow-hidden shrink-0">
                  <img src={p.main_image_url} alt={p.name} className="w-full h-full object-contain p-1" loading="lazy" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[8px] font-black uppercase tracking-[0.2em] text-neutral-500">{p.brands?.name}</p>
                  <h3 className="font-black text-sm uppercase truncate">{p.name}</h3>
                  <p className="font-black text-xs mt-1">{formatPrice(p.price)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-neutral-50 pt-4">
                <div className="flex flex-wrap gap-4 flex-1">
                  {p.product_stock?.map((stock) => (
                    <div key={stock.id} className="text-center">
                      <p className="text-[8px] font-black text-neutral-500 uppercase">{stock.size}</p>
                      <p className={`text-xs font-black ${stock.quantity > 0 ? 'text-black' : 'text-red-400'}`}>{stock.quantity}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 ml-4">
                  <Link href={`/admin/dashboard/products/${p.id}`} className="w-10 h-10 flex items-center justify-center bg-neutral-50 rounded-xl" aria-label={`Editar ${p.name}`}>
                    <Edit2 size={16} aria-hidden="true" />
                  </Link>
                  <button onClick={() => handleDelete(p.id)} className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-xl" aria-label={`Eliminar ${p.name}`}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
