'use client';

import React, { useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import { Heart, Plus, Minus, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';

interface IProductDetailsClientProps {
  product: any;
  relatedProducts: any[];
  user: any;
}

export default function ProductDetailsClient({
  product,
  relatedProducts,
  user,
}: IProductDetailsClientProps) {
  const { isLoggedIn } = useAuthStore();
  const { addItem, setDrawerOpen } = useCartStore();

  // 1. Gallery State
  const [selectedImage, setSelectedImage] = useState(
    product.images[0]?.url ?? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80'
  );

  // 2. Magnifier Zoom State
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZooming, setIsZooming] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  // 3. Variant State
  const hasVariants = product.variants && product.variants.length > 0;
  const [selectedVariant, setSelectedVariant] = useState<any>(
    hasVariants ? product.variants[0] : null
  );

  // 4. Quantity State
  const [quantity, setQuantity] = useState(1);

  // 5. Add to Bag State
  const [addingError, setAddingError] = useState<string | null>(null);
  const [addingSuccess, setAddingSuccess] = useState(false);

  // 6. Review Form State
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitMessage, setReviewSubmitMessage] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Computed Pricing
  const basePrice = selectedVariant?.price ?? product.price;
  const finalPrice = product.discountPrice ?? basePrice;

  const handleAddToCart = async () => {
    setAddingError(null);
    setAddingSuccess(false);

    const error = await addItem(isLoggedIn, {
      productId: product.id,
      variantId: selectedVariant?.id || null,
      quantity,
      product: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        discountPrice: product.discountPrice,
        sku: product.sku,
        images: product.images,
      },
      variant: selectedVariant,
    });

    if (error) {
      setAddingError(error);
    } else {
      setAddingSuccess(true);
      // Open the side-over cart drawer to give direct feedback to the user
      setTimeout(() => {
        setDrawerOpen(true);
        setAddingSuccess(false);
      }, 500);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setIsSubmittingReview(true);
    setReviewSubmitMessage(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setReviewSubmitMessage(data.message);
        setReviewComment('');
      } else {
        setReviewSubmitMessage(data.message || 'Failed to submit review');
      }
    } catch (err) {
      setReviewSubmitMessage('An error occurred. Please try again.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Left Side: Images & Interactive Zoom */}
        <div className="space-y-6">
          {/* Main Magnifier Container */}
          <div
            className="relative w-full h-[550px] overflow-hidden bg-heritage-ivory border border-border/40 cursor-zoom-in"
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
          >
            <img
              src={selectedImage}
              alt={product.name}
              style={{
                transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                transform: isZooming ? 'scale(1.8)' : 'scale(1)',
              }}
              className="w-full h-full object-cover transition-transform duration-100 ease-out"
            />
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex space-x-4 overflow-x-auto py-2">
              {product.images.map((img: any) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(img.url)}
                  className={`w-20 h-20 bg-muted shrink-0 border transition ${
                    selectedImage === img.url ? 'border-royal-maroon ring-1 ring-royal-maroon' : 'border-border/60'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Details & Variant Selectors */}
        <div className="space-y-8">
          <div className="space-y-3">
            <span className="text-[11px] text-antique-gold font-bold uppercase tracking-[0.2em] block">
              {product.category?.name || 'Luxury'}
            </span>
            <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-wide text-charcoal-black">
              {product.name}
            </h1>
            
            {/* Rating tally */}
            <div className="flex items-center space-x-2 text-sm text-antique-gold">
              <span>{'★'.repeat(Math.round(product.rating))}</span>
              <span className="text-charcoal-black font-semibold text-xs">
                {product.rating.toFixed(1)} ({product.ratingCount} Customer Reviews)
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="border-y border-border/60 py-4 flex items-center space-x-4">
            {product.discountPrice ? (
              <>
                <span className="font-serif text-2xl font-semibold text-royal-maroon">
                  ${product.discountPrice.toFixed(2)}
                </span>
                <span className="text-sm line-through text-muted-foreground">
                  ${basePrice.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="font-serif text-2xl font-semibold text-royal-maroon">
                ${basePrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* Short Description */}
          <p className="text-muted-foreground text-sm leading-relaxed tracking-wide">
            {product.description}
          </p>

          {/* Variants Selectors */}
          {hasVariants && (
            <div className="space-y-4">
              <h3 className="text-xs uppercase tracking-widest font-semibold text-charcoal-black">
                Select Option / Size
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v: any) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQuantity(1); // Reset quantity limits
                      setAddingError(null);
                    }}
                    className={`px-4 py-2 border text-xs tracking-wider font-semibold transition ${
                      selectedVariant?.id === v.id
                        ? 'border-royal-maroon bg-royal-maroon text-pure-white'
                        : 'border-border/80 text-charcoal-black hover:border-antique-gold bg-transparent'
                    }`}
                  >
                    {v.name} {v.inventoryCount <= 3 ? `(Only ${v.inventoryCount} left)` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity and Actions */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center space-x-6">
              {/* Quantity Select */}
              <div className="flex items-center border border-border bg-pure-white text-charcoal-black h-12">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 hover:bg-muted transition text-muted-foreground hover:text-charcoal-black"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 font-semibold text-sm">{quantity}</span>
                <button
                  onClick={() => {
                    const maxStock = selectedVariant ? selectedVariant.inventoryCount : 99;
                    setQuantity(Math.min(maxStock, quantity + 1));
                  }}
                  className="px-4 py-2 hover:bg-muted transition text-muted-foreground hover:text-charcoal-black"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                className="flex-1 h-12 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition flex items-center justify-center border border-royal-maroon hover:border-antique-gold"
              >
                {addingSuccess ? 'Added to Bag!' : 'Add to Shopping Bag'}
              </button>

              {/* Wishlist Icon */}
              <button className="w-12 h-12 border border-border flex items-center justify-center hover:border-royal-maroon text-charcoal-black hover:text-royal-maroon transition">
                <Heart className="w-5 h-5" />
              </button>
            </div>

            {addingError && (
              <p className="text-xs text-royal-maroon font-semibold">{addingError}</p>
            )}
          </div>

          {/* Trust indicators */}
          <div className="bg-heritage-ivory p-4 border border-border/40 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-charcoal-black/80 font-semibold">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-royal-maroon" />
              <span>Complimentary insured shipping</span>
            </div>
            <div className="flex items-center space-x-2">
              <HelpCircle className="w-4 h-4 text-royal-maroon" />
              <span>Private Stylist Chat Assistance</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews and Ratings Tabs */}
      <section className="mt-20 border-t border-border pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-8">
            <h2 className="font-serif text-2xl font-semibold tracking-wide text-charcoal-black mb-6">
              Customer Reviews ({product.reviews.length})
            </h2>

            {product.reviews.length === 0 ? (
              <p className="text-muted-foreground text-sm font-serif">
                No reviews yet for this product. Be the first to share your experience!
              </p>
            ) : (
              <div className="space-y-6">
                {product.reviews.map((rev: any) => (
                  <div key={rev.id} className="border-b border-border/40 pb-6 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-charcoal-black">
                        {rev.user.profile?.firstName || 'Valued'} {rev.user.profile?.lastName || 'Customer'}
                      </span>
                      <span className="text-muted-foreground">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-antique-gold">{'★'.repeat(rev.rating)}</span>
                      {rev.verifiedPurchase && (
                        <span className="bg-palace-emerald/5 text-palace-emerald border border-palace-emerald/15 px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-sm">
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    
                    <p className="text-muted-foreground text-sm leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Review Box */}
          <div className="bg-heritage-ivory p-8 border border-border/40 h-fit space-y-6">
            <h3 className="font-serif text-lg font-semibold tracking-wide text-charcoal-black">
              Share Your Thoughts
            </h3>

            {isLoggedIn ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Rating selection */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-black">
                    Your Rating
                  </label>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setReviewRating(val)}
                        className={`text-2xl transition duration-150 ${
                          reviewRating >= val ? 'text-antique-gold' : 'text-border'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment box */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-black">
                    Your Review
                  </label>
                  <textarea
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe the styling fit, material feel, or delivery service..."
                    className="w-full px-4 py-2.5 bg-pure-white border border-border/80 text-sm focus:outline-none focus:border-royal-maroon"
                    required
                  />
                </div>

                {reviewSubmitMessage && (
                  <p className="text-xs font-semibold text-royal-maroon">{reviewSubmitMessage}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="w-full py-3 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="text-center space-y-3.5 py-4">
                <p className="text-muted-foreground text-xs font-serif leading-relaxed">
                  Only authenticated customer purchases can leaves reviews.
                </p>
                <Link
                  href="/login"
                  className="px-4 py-2 bg-charcoal-black hover:bg-charcoal-black/90 text-pure-white text-[10px] uppercase tracking-widest font-semibold inline-block"
                >
                  Sign In to Review
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products recommendations */}
      {relatedProducts.length > 0 && (
        <section className="mt-24 border-t border-border pt-16">
          <h2 className="font-serif text-2xl font-bold tracking-widest text-center text-charcoal-black uppercase mb-12">
            Related Collections
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((p) => {
              const image = p.images?.[0]?.url ?? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format&fit=crop&q=80';
              return (
                <div key={p.id} className="group relative flex flex-col bg-pure-white border border-border/40 overflow-hidden">
                  <Link href={`/product/${p.slug}`} className="relative h-80 overflow-hidden bg-muted">
                    <img
                      src={image}
                      alt={p.name}
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-sm font-semibold tracking-wide text-charcoal-black mb-1 hover:text-royal-maroon">
                        <Link href={`/product/${p.slug}`}>{p.name}</Link>
                      </h3>
                      <div className="flex items-center space-x-1 text-xs text-antique-gold mb-2">
                        <span>★</span>
                        <span className="text-charcoal-black font-semibold text-[11px]">{p.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t border-border/40 mt-4">
                      <span className="font-serif text-sm font-semibold text-royal-maroon">
                        ${p.price.toFixed(2)}
                      </span>
                      <Link href={`/product/${p.slug}`} className="text-xs uppercase tracking-wider text-charcoal-black font-semibold hover:text-royal-maroon transition">
                        View Item <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
