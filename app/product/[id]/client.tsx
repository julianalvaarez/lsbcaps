'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/store';
import { formatPrice, isVideoUrl } from '@/lib/utils';
import { ChevronLeft, ShoppingBag, Play } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  main_image_url: string;
  brands?: { name: string };
  categories?: { name: string };
  product_images?: { url: string }[];
  product_stock?: { id: string; size: string; quantity: number }[];
}

export default function ProductPageClient({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [mainMedia, setMainMedia] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  const addItem = useCart((state) => state.addItem);

  useEffect(() => {
    async function fetchProduct() {
      const { data } = await supabase
        .from('products')
        .select(`*, brands(name), categories(name), product_images(*), product_stock(*)`)
        .eq('id', id)
        .single();

      if (data) {
        setProduct(data);
        const mainUrl = data.main_image_url || '';
        setMainMedia({ url: mainUrl, type: isVideoUrl(mainUrl) ? 'video' : 'image' });

        const firstAvailable = data.product_stock?.find((s: { size: string; quantity: number }) => s.quantity > 0);
        if (firstAvailable) setSelectedSize(firstAvailable.size);
        else if (data.product_stock?.length > 0) setSelectedSize(data.product_stock[0].size);
      }
      setLoading(false);
    }
    fetchProduct();
  }, [id]);

  const allMedia = useMemo(() => {
    if (!product) return [];
    return [
      { url: product.main_image_url, type: isVideoUrl(product.main_image_url) ? 'video' as const : 'image' as const },
      ...(product.product_images?.filter((i) => i.url !== product.main_image_url).map((i) => ({
        url: i.url,
        type: isVideoUrl(i.url) ? 'video' as const : 'image' as const
      })) || [])
    ].filter(m => m.url);
  }, [product]);

  const handleAddToCart = useCallback(() => {
    if (!product) return;
    if (!selectedSize) {
      toast.error('Por favor selecciona un talle');
      return;
    }
    const stockInfo = product.product_stock?.find((s) => s.size === selectedSize);
    const maxStock = stockInfo?.quantity || 0;

    if (maxStock <= 0) {
      toast.error('Sin stock de este talle');
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.main_image_url,
      size: selectedSize,
      quantity: 1,
      maxStock: maxStock
    });
    toast.success('¡Añadido al carrito!', {
      description: `${product.name} - Talle ${selectedSize}`,
      icon: <ShoppingBag size={16} />,
    });
  }, [product, selectedSize, addItem]);

  if (loading) return <div className="min-h-screen flex items-center justify-center" aria-live="polite">Cargando producto...</div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center text-xs font-black uppercase tracking-widest">Producto no encontrado.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-20">
      <Link href="/catalog" className="inline-flex items-center gap-2 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-8 md:mb-12 hover:text-black transition-colors">
        <ChevronLeft size={14} aria-hidden="true" /> Volver al catálogo
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20">
        <div className="space-y-4 md:space-y-6">
          <div className="aspect-square rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-white relative shadow-xl border border-neutral-50">
            {mainMedia?.type === 'video' ? (
              <video
                key={mainMedia.url}
                src={mainMedia.url}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain p-2"
                aria-label={`Video de ${product.name}`}
              />
            ) : (
              <img src={mainMedia?.url} alt={product.name} className="w-full h-full object-contain p-2" width={800} height={800} />
            )}
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2" role="group" aria-label="Galería de imágenes">
            {allMedia.map((m, i) => (
              <button
                key={i}
                onClick={() => setMainMedia(m)}
                className={`aspect-square w-20 md:w-24 shrink-0 rounded-xl md:rounded-2xl overflow-hidden bg-white border-2 transition-all relative ${mainMedia?.url === m.url ? 'border-black shadow-lg' : 'border-neutral-100 opacity-60 hover:opacity-100'}`}
                aria-label={`${m.type === 'video' ? 'Video' : 'Imagen'} ${i + 1}`}
                aria-pressed={mainMedia?.url === m.url}
              >
                {m.type === 'video' ? (
                  <div className="relative w-full h-full">
                    <video src={m.url} className="w-full h-full object-contain p-2" preload="none" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/5" aria-hidden="true">
                      <Play size={16} className="text-black fill-black opacity-50" />
                    </div>
                  </div>
                ) : (
                  <img src={m.url} alt={`${product.name} - imagen ${i + 1}`} className="w-full h-full object-contain p-4" loading="lazy" width={100} height={100} />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center w-full max-w-md mx-auto lg:mx-0 py-4">
          <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-500 font-black mb-2 md:mb-4">{product.brands?.name}</p>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase mb-4 md:mb-6 leading-none">{product.name}</h1>
          <p className="text-2xl md:text-3xl font-bold mb-8 md:mb-12">{formatPrice(product.price)}</p>

          <div className="space-y-8">
            <div>
              <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-neutral-500">Talles Disponibles</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Seleccionar talle">
                {product.product_stock?.map((stock) => {
                  const isAvailable = stock.quantity > 0;
                  return (
                    <button
                      key={stock.id}
                      disabled={!isAvailable}
                      onClick={() => setSelectedSize(stock.size)}
                      role="radio"
                      aria-checked={selectedSize === stock.size}
                      aria-disabled={!isAvailable}
                      className={`h-12 md:h-14 px-4 rounded-xl md:rounded-2xl border-2 font-black text-[10px] md:text-xs transition-all ${
                        selectedSize === stock.size
                          ? 'border-black bg-black text-white shadow-lg'
                          : isAvailable
                            ? 'border-neutral-100 hover:border-black'
                            : 'border-neutral-100 text-neutral-400 cursor-not-allowed opacity-40'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span>{stock.size}</span>
                        {!isAvailable && <span className="text-[7px] opacity-50">AGOTADO</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className="w-full py-5 md:py-6 bg-black text-white font-black uppercase tracking-[0.3em] rounded-[1.5rem] md:rounded-[2rem] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 text-xs md:text-sm shadow-2xl"
            >
              <ShoppingBag size={20} aria-hidden="true" />
              Añadir al Carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
