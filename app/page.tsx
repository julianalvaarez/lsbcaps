'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import StarsBackground from '@/components/StarsBackground';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="relative h-[100dvh] w-full flex flex-col items-center justify-center bg-black overflow-hidden">
      <StarsBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="relative z-10 text-center px-6"
      >
        <h1 className="text-7xl md:text-[12rem] font-black text-white tracking-tighter leading-[0.8] uppercase mb-8 md:mb-12">
          LSB<br className="md:hidden" />CAPS
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          <Link
            href="/catalog"
            className="group relative inline-flex items-center gap-3 px-8 md:px-12 py-4 md:py-5 bg-white text-black text-xs md:text-sm font-black uppercase tracking-[0.3em] rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_50px_rgba(255,255,255,0.2)]"
          >
            Explorar Catálogo
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        </motion.div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 2, duration: 2 }}
        className="absolute bottom-8 md:bottom-12 text-white text-[8px] md:text-[10px] uppercase tracking-[0.5em] font-light text-center px-4"
        aria-hidden="true"
      >
        Premium Streetwear Headwear
      </motion.p>
    </div>
  );
}
