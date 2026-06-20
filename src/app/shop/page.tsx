import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Heart } from 'lucide-react';

interface IShopPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    minPrice?: string;
    maxPrice?: string;
    rating?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ShopPage({ searchParams }: IShopPageProps) {
  // Await searchParams in Next.js 15
  const params = await searchParams;
  const categorySlug = params.category || '';
  const search = params.search || '';
  const minPrice = parseFloat(params.minPrice || '0');
  const maxPrice = parseFloat(params.maxPrice || '999999');
  const minRating = parseFloat(params.rating || '0');
  const sort = params.sort || 'newest';

  // Build DB queries
  const where: any = {
    status: 'ACTIVE',
    price: {
      gte: minPrice,
      lte: maxPrice,
    },
    rating: {
      gte: minRating,
    },
  };

  if (categorySlug) {
    where.category = {
      slug: categorySlug,
    };
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { sku: { contains: search } },
    ];
  }

  // Sorting
  let orderBy: any = { createdAt: 'desc' };
  if (sort === 'price_asc') {
    orderBy = { price: 'asc' };
  } else if (sort === 'price_desc') {
    orderBy = { price: 'desc' };
  } else if (sort === 'rating') {
    orderBy = { rating: 'desc' };
  }

  // Query database in parallel
  let products: any[] = [];
  let categories: any[] = [];
  try {
    [products, categories] = await Promise.all([
      db.product.findMany({
        where,
        orderBy,
        include: {
          images: {
            orderBy: { sortOrder: 'asc' },
            take: 1,
          },
          category: true,
        },
      }),
      db.category.findMany({
        select: { id: true, name: true, slug: true },
      }),
    ]);
  } catch (err) {
    console.error('Error loading shop data:', err);
  }

  // Fallbacks if db empty
  if (categories.length === 0) {
    categories = [
      { id: '1', name: 'Fine Jewelry', slug: 'jewelry' },
      { id: '2', name: 'Designer Dresses', slug: 'dresses' },
      { id: '3', name: 'Fashion Accessories', slug: 'accessories' },
    ];
  }

  if (products.length === 0 && !search && !categorySlug && minPrice === 0) {
    products = [
      {
        id: '1',
        name: 'Royal Diamond Emerald Ring',
        slug: 'royal-diamond-emerald-ring',
        price: 2499.00,
        rating: 4.9,
        category: { name: 'Fine Jewelry', slug: 'jewelry' },
        images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80' }],
      },
      {
        id: '2',
        name: 'Palace Silk Maroon Evening Gown',
        slug: 'palace-silk-maroon-evening-gown',
        price: 890.00,
        rating: 5.0,
        category: { name: 'Designer Dresses', slug: 'dresses' },
        images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80' }],
      },
      {
        id: '3',
        name: 'Antique Gold Filigree Necklace',
        slug: 'antique-gold-filigree-necklace',
        price: 4200.00,
        rating: 4.8,
        category: { name: 'Fine Jewelry', slug: 'jewelry' },
        images: [{ url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80' }],
      },
    ];
  }

  // Create helper to build query links
  const getFilterUrl = (newParams: Record<string, string | null>) => {
    const updated = {
      category: categorySlug,
      search: search,
      minPrice: minPrice > 0 ? minPrice.toString() : null,
      maxPrice: maxPrice < 999999 ? maxPrice.toString() : null,
      rating: minRating > 0 ? minRating.toString() : null,
      sort: sort !== 'newest' ? sort : null,
      ...newParams,
    };

    const queryParts = [];
    for (const [key, value] of Object.entries(updated)) {
      if (value !== null && value !== '') {
        queryParts.push(`${key}=${encodeURIComponent(value)}`);
      }
    }

    return `/shop${queryParts.length > 0 ? `?${queryParts.join('&')}` : ''}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans min-h-screen">
      {/* Title Header */}
      <div className="mb-10 text-center md:text-left">
        <h1 className="font-serif text-3xl md:text-4xl tracking-widest text-charcoal-black uppercase font-bold">
          {categorySlug ? categories.find((c) => c.slug === categorySlug)?.name : 'Shop All'}
        </h1>
        <p className="text-muted-foreground text-xs uppercase tracking-widest mt-1">
          {products.length} Exquisite items listed
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 shrink-0 space-y-8">
          {/* Categories Filter */}
          <div className="border-b border-border pb-6 space-y-4">
            <h3 className="font-serif text-sm font-semibold tracking-wider text-charcoal-black uppercase">
              Collections
            </h3>
            <div className="flex flex-wrap lg:flex-col gap-2">
              <Link
                href={getFilterUrl({ category: null })}
                className={`px-3 py-1.5 text-xs tracking-wider uppercase border text-center font-semibold transition ${
                  !categorySlug
                    ? 'bg-royal-maroon text-pure-white border-royal-maroon'
                    : 'bg-transparent text-charcoal-black hover:border-antique-gold border-border/80'
                }`}
              >
                All Collections
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={getFilterUrl({ category: cat.slug })}
                  className={`px-3 py-1.5 text-xs tracking-wider uppercase border text-center font-semibold transition ${
                    categorySlug === cat.slug
                      ? 'bg-royal-maroon text-pure-white border-royal-maroon'
                      : 'bg-transparent text-charcoal-black hover:border-antique-gold border-border/80'
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="border-b border-border pb-6 space-y-4">
            <h3 className="font-serif text-sm font-semibold tracking-wider text-charcoal-black uppercase">
              Price Range
            </h3>
            <div className="flex flex-col space-y-2.5 text-xs font-semibold uppercase tracking-wider text-charcoal-black/80">
              <Link
                href={getFilterUrl({ minPrice: null, maxPrice: '250' })}
                className={`hover:text-royal-maroon transition ${
                  maxPrice === 250 ? 'text-royal-maroon font-bold' : ''
                }`}
              >
                Under $250
              </Link>
              <Link
                href={getFilterUrl({ minPrice: '250', maxPrice: '1000' })}
                className={`hover:text-royal-maroon transition ${
                  minPrice === 250 && maxPrice === 1000 ? 'text-royal-maroon font-bold' : ''
                }`}
              >
                $250 - $1,000
              </Link>
              <Link
                href={getFilterUrl({ minPrice: '1000', maxPrice: '2500' })}
                className={`hover:text-royal-maroon transition ${
                  minPrice === 1000 && maxPrice === 2500 ? 'text-royal-maroon font-bold' : ''
                }`}
              >
                $1,000 - $2,550
              </Link>
              <Link
                href={getFilterUrl({ minPrice: '2500', maxPrice: null })}
                className={`hover:text-royal-maroon transition ${
                  minPrice === 2500 ? 'text-royal-maroon font-bold' : ''
                }`}
              >
                Over $2,500
              </Link>
            </div>
          </div>

          {/* Ratings Filter */}
          <div className="border-b border-border pb-6 space-y-4">
            <h3 className="font-serif text-sm font-semibold tracking-wider text-charcoal-black uppercase">
              Customer Rating
            </h3>
            <div className="flex flex-col space-y-2 text-xs font-semibold uppercase tracking-wider text-charcoal-black/80">
              <Link
                href={getFilterUrl({ rating: '4.5' })}
                className={`hover:text-royal-maroon transition ${
                  minRating === 4.5 ? 'text-royal-maroon font-bold' : ''
                }`}
              >
                ★ 4.5 & Above
              </Link>
              <Link
                href={getFilterUrl({ rating: '4.0' })}
                className={`hover:text-royal-maroon transition ${
                  minRating === 4.0 ? 'text-royal-maroon font-bold' : ''
                }`}
              >
                ★ 4.0 & Above
              </Link>
            </div>
          </div>

          {/* Reset Filters */}
          <Link
            href="/shop"
            className="w-full block text-center py-2.5 bg-charcoal-black hover:bg-charcoal-black/90 text-pure-white text-xs uppercase tracking-widest font-semibold"
          >
            Reset All Filters
          </Link>
        </aside>

        {/* Product Grid & Sorting */}
        <main className="flex-1">
          {/* Sorting Header */}
          <div className="flex flex-col sm:flex-row justify-between items-center bg-heritage-ivory border border-border/60 p-4 mb-8 text-xs font-semibold uppercase tracking-wider text-charcoal-black">
            <span>
              Showing {products.length} {products.length === 1 ? 'result' : 'results'}
            </span>
            <div className="flex items-center space-x-3 mt-3 sm:mt-0">
              <span>Sort By:</span>
              <div className="flex space-x-2.5">
                <Link
                  href={getFilterUrl({ sort: 'newest' })}
                  className={`hover:text-royal-maroon ${
                    sort === 'newest' ? 'text-royal-maroon font-bold underline' : ''
                  }`}
                >
                  Newest
                </Link>
                <Link
                  href={getFilterUrl({ sort: 'price_asc' })}
                  className={`hover:text-royal-maroon ${
                    sort === 'price_asc' ? 'text-royal-maroon font-bold underline' : ''
                  }`}
                >
                  Price Low-High
                </Link>
                <Link
                  href={getFilterUrl({ sort: 'price_desc' })}
                  className={`hover:text-royal-maroon ${
                    sort === 'price_desc' ? 'text-royal-maroon font-bold underline' : ''
                  }`}
                >
                  Price High-Low
                </Link>
                <Link
                  href={getFilterUrl({ sort: 'rating' })}
                  className={`hover:text-royal-maroon ${
                    sort === 'rating' ? 'text-royal-maroon font-bold underline' : ''
                  }`}
                >
                  Best Rating
                </Link>
              </div>
            </div>
          </div>

          {/* Grid list */}
          {products.length === 0 ? (
            <div className="text-center py-24 bg-pure-white border border-border/40">
              <p className="text-muted-foreground text-sm font-serif mb-4">
                No items matched your specific filter criteria.
              </p>
              <Link
                href="/shop"
                className="px-6 py-2 bg-royal-maroon text-pure-white text-xs uppercase tracking-widest font-semibold"
              >
                Clear Filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => {
                const image = product.images?.[0]?.url ?? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80';
                return (
                  <div key={product.id} className="group relative flex flex-col bg-pure-white border border-border/40 overflow-hidden">
                    <Link href={`/product/${product.slug}`} className="relative h-80 overflow-hidden bg-muted">
                      <img
                        src={image}
                        alt={product.name}
                        className="w-full h-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-3 right-3 bg-pure-white p-1.5 rounded-full shadow hover:text-royal-maroon transition">
                        <Heart className="w-4 h-4" />
                      </div>
                    </Link>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] text-antique-gold font-bold uppercase tracking-wider block mb-1">
                          {product.category?.name || 'Luxury'}
                        </span>
                        <h3 className="font-serif text-sm font-semibold tracking-wide text-charcoal-black mb-1 hover:text-royal-maroon">
                          <Link href={`/product/${product.slug}`}>{product.name}</Link>
                        </h3>
                        <div className="flex items-center space-x-1 text-xs text-antique-gold mb-2">
                          <span>★</span>
                          <span className="text-charcoal-black font-semibold text-[11px]">{product.rating.toFixed(1)}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-border/40 mt-4">
                        <div className="flex flex-col">
                          {product.discountPrice ? (
                            <>
                              <span className="text-xs line-through text-muted-foreground">${product.price.toFixed(2)}</span>
                              <span className="font-serif text-sm font-semibold text-royal-maroon">${product.discountPrice.toFixed(2)}</span>
                            </>
                          ) : (
                            <span className="font-serif text-sm font-semibold text-royal-maroon">${product.price.toFixed(2)}</span>
                          )}
                        </div>
                        <Link href={`/product/${product.slug}`} className="text-[11px] uppercase tracking-wider text-charcoal-black font-semibold hover:text-royal-maroon transition">
                          View details
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
