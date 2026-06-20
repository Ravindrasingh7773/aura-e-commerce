import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import ProductDetailsClient from '@/components/luxury/ProductDetailsClient';
import { getCurrentUser } from '@/lib/auth';

interface IProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: IProductPageProps) {
  const { slug } = await params;

  // Retrieve product details
  const product = await db.product.findUnique({
    where: { slug },
    include: {
      images: {
        orderBy: { sortOrder: 'asc' },
      },
      variants: true,
      category: true,
      reviews: {
        where: { isModerated: true },
        include: {
          user: {
            select: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Fetch up to 4 related products in the same category
  const relatedProducts = await db.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      status: 'ACTIVE',
    },
    take: 4,
    include: {
      images: {
        orderBy: { sortOrder: 'asc' },
        take: 1,
      },
    },
  });

  const user = await getCurrentUser();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((img) => img.url),
    description: product.description,
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      url: `https://aura.com/product/${product.slug}`,
      priceCurrency: 'USD',
      price: product.discountPrice ?? product.price,
      availability: 'https://schema.org/InStock',
    },
    aggregateRating: product.ratingCount > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.ratingCount,
    } : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailsClient
        product={product}
        relatedProducts={relatedProducts}
        user={user}
      />
    </>
  );
}
