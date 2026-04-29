'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { ChevronLeft, ShoppingBag, Play } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

const isVideoUrl = (url: string) => {
  if (!url) return false;
  return url.toLowerCase().match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i) || 
         url.toLowerCase().includes('video') || 
         url.toLowerCase().includes('/v/');
};

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [product, setProduct] = useState<any>(null);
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
        
        // Find first available size
        const firstAvailable = data.product_stock?.find((s: any) => s.quantity > 0);
        if (firstAvailable) setSelectedSize(firstAvailable.size);
        else if (data.product_stock?.length > 0) setSelectedSize(data.product_stock[0].size);
      }
      setLoading(false);
    }
    fetchProduct();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando producto...</div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center text-xs font-black uppercase tracking-widest">Producto no encontrado.</div>;

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Por favor selecciona un talle');
      return;
    }
    const stockInfo = product.product_stock?.find((s: any) => s.size === selectedSize);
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
  };

  const allMedia = [
    { url: product.main_image_url, type: isVideoUrl(product.main_image_url) ? 'video' : 'image' },
    ...(product.product_images?.filter((i: any) => i.url !== product.main_image_url).map((i: any) => ({ 
      url: i.url, 
      type: isVideoUrl(i.url) ? 'video' : 'image' 
    })) || [])
  ].filter(m => m.url);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-20">
      <Link href="/catalog" className="inline-flex items-center gap-2 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-8 md:mb-12 hover:text-black transition-colors">
        <ChevronLeft size={14} /> Volver al catálogo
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
              />
            ) : (
              <img src={mainMedia?.url} alt={product.name} className="w-full h-full object-contain p-2" />
            )}
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {allMedia.map((m, i) => (
              <button 
                key={i}
                onClick={() => setMainMedia(m as any)}
                className={`aspect-square w-20 md:w-24 shrink-0 rounded-xl md:rounded-2xl overflow-hidden bg-white border-2 transition-all relative ${mainMedia?.url === m.url ? 'border-black shadow-lg' : 'border-neutral-100 opacity-60 hover:opacity-100'}`}
              >
                {m.type === 'video' ? (
                  <div className="relative w-full h-full">
                    <video src={m.url} className="w-full h-full object-contain p-2" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/5">
                      <Play size={16} className="text-black fill-black opacity-50" />
                    </div>
                  </div>
                ) : (
                  <img src={m.url} className="w-full h-full object-contain p-4" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center w-full max-w-md mx-auto lg:mx-0 py-4">
          <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-400 font-black mb-2 md:mb-4">{product.brands?.name}</p>
          <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase mb-4 md:mb-6 leading-none">{product.name}</h1>
          <p className="text-2xl md:text-3xl font-bold mb-8 md:mb-12">{formatPrice(product.price)}</p>

          <div className="space-y-8">
            <div>
              <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-neutral-400">Talles Disponibles</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {product.product_stock?.map((stock: any) => {
                  const isAvailable = stock.quantity > 0;
                  return (
                    <button
                      key={stock.id}
                      disabled={!isAvailable}
                      onClick={() => setSelectedSize(stock.size)}
                      className={`h-12 md:h-14 px-4 rounded-xl md:rounded-2xl border-2 font-black text-[10px] md:text-xs transition-all ${
                        selectedSize === stock.size 
                          ? 'border-black bg-black text-white shadow-lg' 
                          : isAvailable 
                            ? 'border-neutral-100 hover:border-black' 
                            : 'border-neutral-100 text-neutral-200 cursor-not-allowed opacity-40'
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
              <ShoppingBag size={20} />
              Añadir al Carrito
            </button>
          </div>
        </div>
      </div>
      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
