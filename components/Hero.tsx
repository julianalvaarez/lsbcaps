'use client';

import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black z-10" />
        <motion.div 
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 10, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
          className="w-full h-full bg-[url('https://images.unsplash.com/photo-1575032617751-6ddec2089882?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center"
        />
      </div>

      <div className="relative z-20 text-center px-6 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6"
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-white/20 text-white/60 text-[10px] uppercase tracking-[0.4em] mb-4 backdrop-blur-md">
            New Streetwear Standard
          </span>
          
          <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter leading-[0.8] uppercase">
            Elevate <br />
            <span className="text-outline-white">Your Style</span>
          </h1>

          <p className="text-white/40 text-sm md:text-lg uppercase tracking-widest max-w-2xl mx-auto mt-8 font-light">
            Colecciones exclusivas de gorras premium seleccionadas para los que no se conforman con lo común.
          </p>

          <div className="flex flex-col items-center gap-12 mt-12">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
              className="group relative px-12 py-5 bg-white text-black font-black uppercase tracking-[0.2em] rounded-full shine-effect transition-all flex items-center gap-3 overflow-hidden shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)]"
            >
              Ver Catálogo
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </motion.button>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-white/20 cursor-pointer"
              onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <ChevronDown size={32} />
            </motion.div>
          </div>
        </motion.div>
      </div>

      <style jsx>{`
        .text-outline-white {
          -webkit-text-stroke: 1px white;
          color: transparent;
        }
      `}</style>
    </section>
  );
}
