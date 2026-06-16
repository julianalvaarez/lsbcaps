'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useCart, useCartTotal, useCartItemCount } from '@/lib/store';
import { formatPrice } from '@/lib/utils';
import { X, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const items = useCart((s) => s.items);
  const removeItem = useCart((s) => s.removeItem);
  const updateQuantity = useCart((s) => s.updateQuantity);
  const total = useCartTotal();
  const itemCount = useCartItemCount();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [isOpen]);

  const handleCheckout = useCallback(() => {
    const message = items
      .map((i) => `* ${i.name} (${i.size}) x${i.quantity} - ${formatPrice(i.price * i.quantity)}`)
      .join('\n');
    const text = `Hola! Quiero realizar el siguiente pedido:\n${message}\n\nTotal: ${formatPrice(total)}`;
    const url = `https://wa.me/5491173604311?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }, [items, total]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          ref={drawerRef}
          className="fixed inset-0 z-[100] pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Carrito de compras"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
            aria-hidden="true"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="absolute right-0 top-0 h-full w-full max-w-md bg-white flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.5)]"
          >
            <div className="p-5 md:p-8 flex items-center justify-between border-b border-neutral-100 bg-white">
              <div className="flex items-center gap-3">
                <ShoppingBag size={20} className="text-black" aria-hidden="true" />
                <h2 className="font-black uppercase tracking-[0.2em] text-sm md:text-lg">Mi Carrito</h2>
                <span className="bg-black text-white text-[10px] px-2 py-0.5 rounded-full font-bold" aria-label={`${itemCount} artículos`}>
                  {itemCount}
                </span>
              </div>
              <button
                ref={closeButtonRef}
                onClick={onClose}
                className="w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors pointer-events-auto"
                aria-label="Cerrar carrito"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6 md:space-y-8 no-scrollbar">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-neutral-50 flex items-center justify-center">
                    <ShoppingBag size={32} className="text-neutral-300" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-black uppercase tracking-widest text-xs md:text-sm">Tu carrito está vacío</p>
                    <p className="text-[10px] md:text-xs text-neutral-500">Descubre nuestra colección y agrega tus favoritas.</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="px-8 py-3 bg-black text-white rounded-full text-[10px] md:text-xs font-black uppercase tracking-widest shadow-lg"
                  >
                    Ir a comprar
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex gap-4 md:gap-6 group">
                    <div className="w-20 h-24 md:w-24 md:h-28 bg-neutral-50 rounded-2xl overflow-hidden shrink-0 border border-neutral-100">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain p-2 transition-transform group-hover:scale-110" loading="lazy" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-black text-[10px] md:text-xs uppercase tracking-tight leading-tight max-w-[150px] md:max-w-none">{item.name}</h3>
                          <button
                            onClick={() => removeItem(item.id, item.size)}
                            className="text-neutral-400 hover:text-black transition-colors p-1"
                            aria-label={`Eliminar ${item.name} del carrito`}
                          >
                            <X size={14} aria-hidden="true" />
                          </button>
                        </div>
                        <p className="text-[9px] md:text-[10px] text-neutral-500 font-bold uppercase tracking-widest">Talle: {item.size}</p>
                      </div>

                      <div className="flex justify-between items-end">
                        <div className="flex items-center bg-neutral-50 rounded-full p-0.5 md:p-1 gap-2 md:gap-4 border border-neutral-100">
                          <button
                            disabled={item.quantity <= 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateQuantity(item.id, item.size, item.quantity - 1);
                            }}
                            className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center hover:bg-white rounded-full transition-colors disabled:opacity-20 pointer-events-auto"
                            aria-label={`Disminuir cantidad de ${item.name}`}
                          >
                            <Minus size={12} aria-hidden="true" />
                          </button>
                          <span className="text-[10px] md:text-xs font-black w-4 text-center" aria-label={`Cantidad: ${item.quantity}`}>{item.quantity}</span>
                          <button
                            disabled={item.quantity >= item.maxStock}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateQuantity(item.id, item.size, item.quantity + 1);
                            }}
                            className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center hover:bg-white rounded-full transition-colors disabled:opacity-20 disabled:cursor-not-allowed pointer-events-auto"
                            aria-label={`Aumentar cantidad de ${item.name}`}
                          >
                            <Plus size={12} aria-hidden="true" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-xs md:text-sm tracking-tighter">{formatPrice(item.price * item.quantity)}</p>
                          {item.quantity >= item.maxStock && (
                            <p className="text-[7px] md:text-[8px] text-red-500 font-bold uppercase">Sin más stock</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 md:p-8 border-t border-neutral-100 bg-neutral-50 space-y-4 md:space-y-6">
                <div className="space-y-1 md:space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">Subtotal</span>
                    <span className="font-bold text-xs md:text-sm tracking-tighter">{formatPrice(total)}</span>
                  </div>
                  <div className="flex justify-between items-end pt-2 md:pt-4">
                    <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em]">Total</span>
                    <span className="text-2xl md:text-3xl font-black tracking-tighter">{formatPrice(total)}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full py-5 md:py-6 bg-black text-white font-black uppercase tracking-[0.3em] rounded-[1.5rem] md:rounded-[2rem] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 text-[10px] md:text-xs shadow-2xl pointer-events-auto"
                >
                  Confirmar Pedido
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
