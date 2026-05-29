'use client';

import { useState } from 'react';
import { ShoppingBag, Search, X } from 'lucide-react';
import { useCart } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import CartDrawer from './CartDrawer';
import Link from 'next/link';

export default function Navbar() {
  const { items, searchQuery, setSearchQuery } = useCart();
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full z-50 px-4 md:px-6 py-4 md:py-6 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto">
        {/* Logo - Hide on mobile if search is open to save space */}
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
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar gorra..."
                  className="w-full bg-white border border-neutral-200 text-black px-4 py-2 rounded-full text-xs outline-none focus:ring-2 focus:ring-black/10 transition-all placeholder:text-neutral-400 shadow-xl"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => {
              if (isSearchOpen) {
                setSearchQuery('');
              }
              setIsSearchOpen(!isSearchOpen);
            }}
            className="w-10 h-10 shrink-0 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform shadow-xl"
          >
            {isSearchOpen ? <X size={18} /> : <Search size={18} />}
          </button>

          {!isSearchOpen && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="w-10 h-10 shrink-0 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform relative shadow-xl"
            >
              <ShoppingBag size={18} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-black text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-black">
                  {itemCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </nav>
  );
}
