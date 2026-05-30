'use client';

import { motion } from 'framer-motion';
import { formatPrice } from '@/lib/utils';
import Link from 'next/link';

interface ProductCardProps {
  id: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  category?: string;
}

const isVideoUrl = (url: string) => {
  if (!url) return false;
  return url.toLowerCase().match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i) ||
    url.toLowerCase().includes('video') ||
    url.toLowerCase().includes('/v/');
};

export default function ProductCard({ id, name, brand, price, image, category }: ProductCardProps) {
  const isVideo = isVideoUrl(image);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group bg-white p-3 md:p-4 rounded-[1.5rem] md:rounded-[2rem] border border-neutral-50 shadow-sm transition-all hover:shadow-md hover:-translate-y-1"
    >
      <Link href={`/product/${id}`}>
        <div className="relative aspect-square rounded-[1rem] md:rounded-[1.5rem] overflow-hidden bg-neutral-50 border border-neutral-100 mb-4 md:mb-6">
          {isVideo ? (
            <video
              src={image}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-contain p-2"
            />
          ) : (
            <img
              src={image}
              alt={name}
              className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
          )}

          {category && (
            <div className="absolute top-2 left-2 md:top-3 md:left-3 px-3 py-1 md:px-4 md:py-1.5 bg-white/90 backdrop-blur-md rounded-full text-[8px] md:text-[10px] font-black opacity-80 uppercase tracking-widest text-black shadow-sm">
              {category}
            </div>
          )}
        </div>

        <div className="space-y-1 md:space-y-2 px-1">
          <div className="flex justify-between items-start">
            <div className="min-w-0 flex-1">
              <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-0.5 md:mb-1 truncate">{brand}</p>
              <h3 className="text-[10px] md:text-sm font-black uppercase tracking-tight leading-tight group-hover:translate-x-1 transition-transform truncate">{name}</h3>
            </div>
            <p className="text-[10px] md:text-sm font-bold tracking-tighter whitespace-nowrap ml-2">{formatPrice(price)}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
