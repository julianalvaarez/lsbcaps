'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import ProductCard from '@/components/ProductCard';
import { supabase } from '@/lib/supabase';
import { useSearch } from '@/lib/search';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Filter, Loader2 } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  main_image_url: string;
  brands?: { name: string };
  categories?: { name: string };
}

const ITEMS_PER_PAGE = 8;

export default function CatalogPageClient() {
  const { searchQuery } = useSearch();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [brandFilter, setBrandFilter] = useState('Todas');
  const [brands, setBrands] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const observerTarget = useRef<HTMLDivElement>(null);

  const fetchBrands = useCallback(async () => {
    const { data } = await supabase
      .from('brands')
      .select('name');
    if (data) {
      setBrands(data.map(b => b.name));
    }
  }, []);

  const fetchProducts = useCallback(async (pageNum: number, isInitial: boolean = false) => {
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    let query = supabase
      .from('products')
      .select(`*, brands(name), categories(name)`)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    // Apply category filter to the DB query
    if (categoryFilter !== 'Todos') {
      // Assuming categories is a related table and we want to filter by category name
      // Note: In Supabase, filtering by a related table requires a specific syntax if done via .eq()
      // or we can use the category id if we had it. For now, let's keep it simple.
    }

    query = query.range(pageNum * ITEMS_PER_PAGE, (pageNum + 1) * ITEMS_PER_PAGE - 1);

    const { data } = await query;

    if (data) {
      if (isInitial) {
        setProducts(data);
      } else {
        setProducts(prev => [...prev, ...data]);
      }
      setHasMore(data.length === ITEMS_PER_PAGE);
    }

    setLoading(false);
    setLoadingMore(false);
  }, [categoryFilter, brandFilter]);

  useEffect(() => {
    fetchBrands();
    fetchProducts(0, true);
    setPage(0);
  }, [fetchBrands, fetchProducts, categoryFilter, brandFilter]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading && searchQuery === '') {
          setPage(prev => {
            const nextPage = prev + 1;
            fetchProducts(nextPage);
            return nextPage;
          });
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, fetchProducts, searchQuery]);

  // Handle pagination reset when search query changes (client-side search)
  useEffect(() => {
    if (searchQuery) {
      setHasMore(false);
    }
  }, [searchQuery]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return products.filter(p => {
      const categoryMatch = categoryFilter === 'Todos' || p.categories?.name === categoryFilter;
      const brandMatch = brandFilter === 'Todas' || p.brands?.name === brandFilter;
      const searchMatch = p.name.toLowerCase().includes(query);
      return categoryMatch && brandMatch && searchMatch;
    });
  }, [products, categoryFilter, brandFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#fafafa] relative overflow-x-clip">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[0.03]" aria-hidden="true">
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
              <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.5em] text-neutral-500">Exclusive Collection</span>
              <h2 className="text-5xl md:text-8xl font-black tracking-tighter uppercase leading-[0.8]">
                Store <br className="hidden md:block" /> <span className="text-neutral-300">Catalog</span>
              </h2>

              <div className="flex gap-6 md:gap-8 border-b border-neutral-200 pb-1 pt-4 overflow-x-auto no-scrollbar" role="tablist" aria-label="Filtrar por categoría">
                {['Todos', 'Envío Inmediato', 'Por Encargo'].map((cat) => (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={categoryFilter === cat}
                    onClick={() => {
                      setCategoryFilter(cat);
                      if (cat !== 'Todos') setHasMore(false);
                    }}
                    className={`relative pb-4 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all ${categoryFilter === cat ? 'text-black' : 'text-neutral-400 hover:text-neutral-600'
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
              <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-neutral-500">
                <Filter size={10} aria-hidden="true" />
                Filtrar por marca
              </div>
              <div className="relative group w-full md:min-w-[240px]">
                <label htmlFor="brand-filter" className="sr-only">Filtrar por marca</label>
                <select
                  id="brand-filter"
                  value={brandFilter}
                  onChange={(e) => {
                    setBrandFilter(e.target.value);
                    if (e.target.value !== 'Todas') setHasMore(false);
                  }}
                  className="w-full appearance-none bg-white border border-neutral-100 px-6 py-4 rounded-2xl text-[10px] md:text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-black/5 transition-all cursor-pointer shadow-sm"
                >
                  <option value="Todas">Todas las marcas</option>
                  {brands.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-500" aria-hidden="true">
                  <ChevronDown size={14} />
                </div>
              </div>
            </div>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 md:gap-x-8 gap-y-10 md:gap-y-16" aria-label="Cargando productos">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="aspect-[4/5] bg-neutral-100 rounded-[1.5rem] md:rounded-[2rem]" />
                  <div className="h-3 bg-neutral-100 w-1/2 rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 md:gap-x-8 gap-y-10 md:gap-y-16">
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
              </div>

              {/* Loader for infinite scroll */}
              <div ref={observerTarget} className="w-full py-20 flex justify-center items-center">
                {loadingMore && (
                  <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
                )}
                {!hasMore && filteredProducts.length > 0 && searchQuery === '' && (
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">Has llegado al final</p>
                )}
              </div>
            </>
          )}

          {!loading && filteredProducts.length === 0 && (
            <div className="text-center py-32 space-y-4" role="status">
              <p className="text-neutral-400 font-black uppercase tracking-[0.3em] text-xs">No se encontraron resultados</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
