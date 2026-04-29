'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Filter } from 'lucide-react';

export default function CatalogPage() {
  const { searchQuery } = useCart();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [brandFilter, setBrandFilter] = useState('Todas');
  const [brands, setBrands] = useState<string[]>([]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const { data: productsData } = await supabase
        .from('products')
        .select(`*, brands(name), categories(name)`)
        .eq('is_active', true);

      if (productsData) {
        setProducts(productsData);
        const uniqueBrands = Array.from(new Set(productsData.map(p => p.brands?.name).filter(Boolean)));
        setBrands(uniqueBrands as string[]);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  const filteredProducts = products.filter(p => {
    const categoryMatch = categoryFilter === 'Todos' || p.categories?.name === categoryFilter;
    const brandMatch = brandFilter === 'Todas' || p.brands?.name === brandFilter;
    const searchMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && brandMatch && searchMatch;
  });

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.03]">
        <div className="absolute top-[-10%] left-[-10%] w-[80%] md:w-[40%] h-[40%] bg-black rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[80%] md:w-[40%] h-[40%] bg-black rounded-full blur-[120px]" />
      </div>

      <div className="pt-24 md:pt-32 pb-20 relative z-10">
        <section className="max-w-7xl mx-auto px-4 md:px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 mb-12 md:mb-20"
          >
            <div className="space-y-4 md:space-y-6 w-full">
              <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.5em] text-neutral-400">Exclusive Collection</span>
              <h2 className="text-5xl md:text-8xl font-black tracking-tighter uppercase leading-[0.8]">
                Store <br className="hidden md:block" /> <span className="text-neutral-200">Catalog</span>
              </h2>
              
              <div className="flex gap-6 md:gap-8 border-b border-neutral-200 pb-1 pt-4 overflow-x-auto no-scrollbar">
                {['Todos', 'Envío Inmediato', 'Por Encargo'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`relative pb-4 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all ${
                      categoryFilter === cat ? 'text-black' : 'text-neutral-300 hover:text-neutral-500'
                    }`}
                  >
                    {cat}
                    {categoryFilter === cat && (
                      <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-black" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-start md:items-end gap-3 w-full md:w-auto">
              <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-neutral-400">
                <Filter size={10} />
                Filtrar por marca
              </div>
              <div className="relative group w-full md:min-w-[240px]">
                <select 
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="w-full appearance-none bg-white border border-neutral-100 px-6 py-4 rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-black/5 transition-all cursor-pointer shadow-sm"
                >
                  <option value="Todas">Todas las marcas</option>
                  {brands.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400">
                  <ChevronDown size={14} />
                </div>
              </div>
            </div>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 md:gap-x-8 gap-y-10 md:gap-y-16">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="aspect-[4/5] bg-neutral-100 rounded-[1.5rem] md:rounded-[2rem]" />
                  <div className="h-3 bg-neutral-100 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-2 md:grid-cols-4 gap-x-4 md:gap-x-8 gap-y-10 md:gap-y-16"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    brand={product.brands?.name || 'LSB'}
                    price={product.price}
                    image={product.main_image_url}
                    category={product.categories?.name}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="text-center py-32 space-y-4">
              <p className="text-neutral-300 font-black uppercase tracking-[0.3em] text-xs">No match found</p>
            </div>
          )}
        </section>
      </div>
      
      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
