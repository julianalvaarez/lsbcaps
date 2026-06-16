import { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import ProductPageClient from './client';
import JsonLd from '@/components/JsonLd';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: product } = await supabase
    .from('products')
    .select('name, description, price, main_image_url, brands(name)')
    .eq('id', id)
    .single();

  if (!product) {
    return { title: 'Producto no encontrado' };
  }

  const brandName = Array.isArray(product.brands)
    ? product.brands[0]?.name
    : (product.brands as { name: string } | null)?.name;

  const title = `${product.name} | LSB CAPS`;
  const description = product.description || `Compra ${product.name} de ${brandName || 'LSB'} en LSB CAPS. Envíos a todo el país.`;

  return {
    title,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.main_image_url ? [{ url: product.main_image_url, width: 800, height: 800, alt: product.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: product.main_image_url ? [product.main_image_url] : [],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <>
      <JsonLd productId={id} />
      <ProductPageClient id={id} />
    </>
  );
}
