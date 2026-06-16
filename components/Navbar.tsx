'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { ShoppingBag, Search, X } from 'lucide-react';
import { useCartItemCount } from '@/lib/store';
import { useSearch } from '@/lib/search';
import { motion, AnimatePresence } from 'framer-motion';
import CartDrawer from './CartDrawer';
import Link from 'next/link';

export default function Navbar() {
  const itemCount = useCartItemCount();
  const { searchQuery, setSearchQuery } = useSearch();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cartButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchToggle = useCallback(() => {
    if (isSearchOpen) {
      setSearchQuery('');
    }
    setIsSearchOpen(!isSearchOpen);
  }, [isSearchOpen, setSearchQuery]);

  const handleCartOpen = useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const handleCartClose = useCallback(() => {
    setIsCartOpen(false);
    cartButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) {
        handleCartClose();
      }
    };
    if (isCartOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isCartOpen, handleCartClose]);

  return (
    <nav className={`fixed top-0 w-full z-50 px-4 md:px-6 py-4 md:py-6 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-lg border-b border-neutral-100 py-3 md:py-4 shadow-sm' : 'bg-transparent pointer-events-none'
      }`} role="navigation" aria-label="Navegación principal">
      <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto">
        <AnimatePresence>
          {!isSearchOpen && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Link href="/" className="text-xl font-black tracking-tighter bg-black text-white px-4 py-1">
                LSB
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 md:gap-4 flex-1 justify-end">
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: '100%', maxWidth: 300, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="relative overflow-hidden ml-2"
              >
                <label htmlFor="search-input" className="sr-only">Buscar gorra</label>
                <input
                  id="search-input"
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar gorra..."
                  className="w-full bg-white border border-neutral-200 text-black px-4 py-2 rounded-full text-xs outline-none focus:ring-2 focus:ring-black/10 transition-all placeholder:text-neutral-500 shadow-xl"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={handleSearchToggle}
            className="w-10 h-10 shrink-0 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform shadow-xl"
            aria-label={isSearchOpen ? 'Cerrar búsqueda' : 'Abrir búsqueda'}
            aria-expanded={isSearchOpen}
          >
            {isSearchOpen ? <X size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
          </button>

          {!isSearchOpen && (
            <button
              ref={cartButtonRef}
              onClick={handleCartOpen}
              className="w-10 h-10 shrink-0 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform relative shadow-xl"
              aria-label={`Abrir carrito de compras${itemCount > 0 ? `, ${itemCount} artículos` : ''}`}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-black text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-black" aria-hidden="true">
                  {itemCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      <CartDrawer isOpen={isCartOpen} onClose={handleCartClose} />
    </nav>
  );
}
