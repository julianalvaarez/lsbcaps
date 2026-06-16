'use client';

import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

interface ProductSchema {
  name: string;
  description: string;
  price: number;
  main_image_url: string;
  brands?: { name: string }[] | { name: string };
}

export default function JsonLd({ productId }: { productId: string }) {
  const [product, setProduct] = useState<ProductSchema | null>(null);

  useEffect(() => {
    async function fetchProduct() {
      const { data } = await supabase
        .from('products')
        .select('name, description, price, main_image_url, brands(name)')
        .eq('id', productId)
        .single();
      if (data) setProduct(data);
    }
    fetchProduct();
  }, [productId]);

  if (!product) return null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.main_image_url,
    brand: {
      '@type': 'Brand',
      name: Array.isArray(product.brands) ? product.brands[0]?.name || 'LSB CAPS' : product.brands?.name || 'LSB CAPS',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'ARS',
      price: product.price,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'LSB CAPS',
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
