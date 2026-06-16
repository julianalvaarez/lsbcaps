import { Metadata } from 'next';
import CatalogPageClient from './client';

export const metadata: Metadata = {
  title: 'Catálogo',
  description: 'Explora nuestra colección exclusiva de gorras premium en Wilde, Avellaneda. Envíos inmediatos y por encargo.',
};

export default function CatalogPage() {
  return <CatalogPageClient />;
}
