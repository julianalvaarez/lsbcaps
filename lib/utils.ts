import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
  }).format(price);
}

export function isVideoUrl(url: string): boolean {
  if (!url) return false;
  return (
    url.toLowerCase().match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i) !== null ||
    url.toLowerCase().includes('video') ||
    url.toLowerCase().includes('/v/')
  );
}
