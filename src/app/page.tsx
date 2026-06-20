import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Award, ShieldCheck, Heart, Sparkles, ArrowRight } from 'lucide-react';

export const revalidate = 3600; // Revalidate cache hourly (ISR)

export default async function Home() {
  // Fetch featured products from the database
  let featuredProducts: any[] = [];
  try {
    featuredProducts = await db.product.findMany({
      where: { isFeatured: true },
      take: 4,
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
          take: 1,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching home page products:', error);
  }

  // Fallback data if database is not seeded/initialized yet
  if (featuredProducts.length === 0) {
    featuredProducts = [
      {
        id: '1',
        name: 'Royal Diamond Emerald Ring',
        slug: 'royal-diamond-emerald-ring',
        price: 2499.00,
        rating: 4.9,
        images: [{ url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80' }],
      },
      {
        id: '2',
        name: 'Palace Silk Maroon Evening Gown',
        slug: 'palace-silk-maroon-evening-gown',
        price: 890.00,
        rating: 5.0,
        images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80' }],
      },
      {
        id: '3',
        name: 'Antique Gold Filigree Necklace',
        slug: 'antique-gold-filigree-necklace',
        price: 4200.00,
        rating: 4.8,
        images: [{ url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80' }],
      },
      {
        id: '4',
        name: 'Antique Matte Gold Clasp Bag',
        slug: 'antique-matte-gold-clasp-bag',
        price: 340.00,
        rating: 4.5,
        images: [{ url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80' }],
      },
    ];
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans">
      {/* 1. Hero Section */}
      <section className="relative h-[85vh] bg-charcoal-black flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1600&auto=format&fit=crop&q=80')] bg-cover bg-center opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-black via-transparent to-transparent" />
        
        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-6">
          <span className="text-antique-gold font-serif text-xs md:text-sm tracking-[0.3em] uppercase block animate-pulse">
            Elegance Defined
          </span>
          <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-widest text-heritage-ivory leading-tight uppercase">
            Aura Of Majesty
          </h1>
          <p className="text-heritage-ivory/80 text-sm md:text-lg max-w-xl mx-auto font-light leading-relaxed tracking-wider">
            Discover exquisite fine jewelry, designer evening gowns, and structural fashion accessories crafted for premium luxury.
          </p>
          <div className="pt-6">
            <Link
              href="/shop"
              className="px-8 py-3.5 bg-royal-maroon hover:bg-royal-maroon/90 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition border border-royal-maroon hover:border-antique-gold"
            >
              Explore Collections
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Collections Category Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl md:text-4xl tracking-widest uppercase font-bold text-charcoal-black">
            The Collections
          </h2>
          <div className="h-[1px] w-20 bg-antique-gold mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Fine Jewelry */}
          <div className="group relative h-96 overflow-hidden bg-charcoal-black border border-antique-gold/10">
            <img
              src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80"
              alt="Fine Jewelry"
              className="w-full h-full object-cover transition duration-700 group-hover:scale-105 opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-black/80 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8 space-y-3">
              <h3 className="font-serif text-2xl text-heritage-ivory tracking-wide uppercase">Fine Jewelry</h3>
              <p className="text-heritage-ivory/70 text-xs font-light tracking-wide max-w-xs">
                Handcrafted zambian emerald rings, micro-pave diamonds, and filigree chains.
              </p>
              <Link href="/shop?category=jewelry" className="inline-flex items-center text-xs text-antique-gold uppercase tracking-wider font-semibold group-hover:underline">
                View Gallery <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          </div>

          {/* Card 2: Designer Dresses */}
          <div className="group relative h-96 overflow-hidden bg-charcoal-black border border-antique-gold/10">
            <img
              src="https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80"
              alt="Designer Dresses"
              className="w-full h-full object-cover transition duration-700 group-hover:scale-105 opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-black/80 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8 space-y-3">
              <h3 className="font-serif text-2xl text-heritage-ivory tracking-wide uppercase">Designer Dresses</h3>
              <p className="text-heritage-ivory/70 text-xs font-light tracking-wide max-w-xs">
                Structured evening gowns in maroon mulberry silk and kaftans in premium velvet.
              </p>
              <Link href="/shop?category=dresses" className="inline-flex items-center text-xs text-antique-gold uppercase tracking-wider font-semibold group-hover:underline">
                View Gallery <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          </div>

          {/* Card 3: Fashion Accessories */}
          <div className="group relative h-96 overflow-hidden bg-charcoal-black border border-antique-gold/10">
            <img
              src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80"
              alt="Fashion Accessories"
              className="w-full h-full object-cover transition duration-700 group-hover:scale-105 opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal-black/80 to-transparent" />
            <div className="absolute bottom-0 left-0 p-8 space-y-3">
              <h3 className="font-serif text-2xl text-heritage-ivory tracking-wide uppercase">Accessories</h3>
              <p className="text-heritage-ivory/70 text-xs font-light tracking-wide max-w-xs">
                Matte gold brass clasp clutch bags and velvet belts with filigreed accents.
              </p>
              <Link href="/shop?category=accessories" className="inline-flex items-center text-xs text-antique-gold uppercase tracking-wider font-semibold group-hover:underline">
                View Gallery <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured / Best Sellers Showcase */}
      <section className="py-20 bg-pure-white border-y border-antique-gold/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl tracking-widest uppercase font-bold text-charcoal-black">
              Featured Editorial
            </h2>
            <p className="text-muted-foreground text-xs uppercase tracking-[0.25em] mt-2">
              Curated highlights for the discerning eye
            </p>
            <div className="h-[1px] w-20 bg-antique-gold mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => {
              const image = product.images?.[0]?.url ?? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80';
              return (
                <div key={product.id} className="group relative flex flex-col bg-background border border-border/40 overflow-hidden">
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
                      <h3 className="font-serif text-base font-semibold tracking-wide text-charcoal-black mb-1 hover:text-royal-maroon">
                        <Link href={`/product/${product.slug}`}>{product.name}</Link>
                      </h3>
                      <div className="flex items-center space-x-1 text-xs text-antique-gold mb-2">
                        <span>★</span>
                        <span className="text-charcoal-black font-semibold text-[11px]">{product.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-border/40 mt-4">
                      <span className="font-serif text-sm font-semibold text-royal-maroon">
                        ${product.price.toFixed(2)}
                      </span>
                      <Link href={`/product/${product.slug}`} className="text-xs uppercase tracking-wider text-charcoal-black font-semibold hover:text-royal-maroon transition">
                        Detail View
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Brand Story Section */}
      <section className="py-24 bg-palace-emerald text-heritage-ivory overflow-hidden relative">
        <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 bg-[url('https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format&fit=crop&q=80')] bg-cover bg-center" />
        <div className="max-w-4xl mx-auto px-4 text-center space-y-8 relative z-10">
          <span className="text-antique-gold text-xs uppercase tracking-[0.3em] block">Our Heritage</span>
          <h2 className="font-serif text-3xl md:text-5xl font-bold tracking-widest uppercase text-heritage-ivory">
            The Philosophy of Craft
          </h2>
          <p className="text-sm md:text-lg font-light leading-loose tracking-wider text-heritage-ivory/80 max-w-2xl mx-auto">
            At AURA, we believe luxury is not merely an aesthetic; it is a structural statement of time and touch. We work exclusively with certified independent workshops, handpicking natural stones and premium silks to construct garments and accessories that reflect classic, enduring geometry.
          </p>
          <div className="h-[1px] w-20 bg-antique-gold mx-auto" />
          <div>
            <Link href="/about" className="inline-flex items-center text-xs uppercase tracking-widest font-semibold text-antique-gold hover:underline">
              Read Our Full Story <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Trust Badges Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Badge 1 */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 bg-royal-maroon/5 flex items-center justify-center rounded-full text-royal-maroon border border-royal-maroon/15">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-charcoal-black">
              Exquisite Packaging
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed max-w-[200px]">
              Every order arrives enclosed in our custom wood-accented luxury boxes.
            </p>
          </div>

          {/* Badge 2 */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 bg-royal-maroon/5 flex items-center justify-center rounded-full text-royal-maroon border border-royal-maroon/15">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-charcoal-black">
              Certified Integrity
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed max-w-[200px]">
              Our gemstones and diamonds are GIA certified and ethically sourced.
            </p>
          </div>

          {/* Badge 3 */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 bg-royal-maroon/5 flex items-center justify-center rounded-full text-royal-maroon border border-royal-maroon/15">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-charcoal-black">
              Insured Transport
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed max-w-[200px]">
              We offer complimentary secure and fully-insured global courier service.
            </p>
          </div>

          {/* Badge 4 */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 bg-royal-maroon/5 flex items-center justify-center rounded-full text-royal-maroon border border-royal-maroon/15">
              <Heart className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-base font-semibold tracking-wide text-charcoal-black">
              Private Concierge
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed max-w-[200px]">
              Enjoy direct chat and support from our expert stylists 24/7.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
