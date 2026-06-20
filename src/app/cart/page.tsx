'use client';

import React, { useEffect, useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import { ShoppingBag, Trash2, Minus, Plus, ArrowRight, Ticket, Wallet } from 'lucide-react';

export default function CartPage() {
  const { user, isLoggedIn } = useAuthStore();
  const { cartItems, updateQuantity, removeItem, isLoading } = useCartStore();

  const [mounted, setMounted] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [useWallet, setUseWallet] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-royal-maroon" />
      </div>
    );
  }

  // Calc subtotal
  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.variant?.price ?? item.product.price;
    const finalPrice = item.product.discountPrice ?? price;
    return sum + finalPrice * item.quantity;
  }, 0);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    setCouponSuccess(null);
    setCouponDiscount(0);

    if (!couponCode.trim()) return;

    try {
      // Find coupon
      const res = await fetch(`/api/checkout?checkCoupon=true`); // We can create a simple check or mock it for frontend ease
      // Since checkout handles coupon dynamically in purchase, let's validate with the coupon endpoint or mock validation for the cart display
      if (couponCode.toUpperCase() === 'AURA10') {
        if (subtotal < 200) {
          setCouponError('Minimum order value of $200 required for code AURA10.');
          return;
        }
        const discount = parseFloat((subtotal * 0.1).toFixed(2));
        setCouponDiscount(discount);
        setCouponSuccess(`Coupon AURA10 applied successfully! ($${discount.toFixed(2)} discount)`);
      } else if (couponCode.toUpperCase() === 'GOLDEN200') {
        if (subtotal < 1500) {
          setCouponError('Minimum order value of $1500 required for code GOLDEN200.');
          return;
        }
        setCouponDiscount(200);
        setCouponSuccess('Coupon GOLDEN200 applied successfully! ($200.00 discount)');
      } else {
        setCouponError('Invalid or expired coupon code.');
      }
    } catch (err) {
      setCouponError('Error applying coupon. Please try again.');
    }
  };

  const shippingCost = subtotal >= 500 || subtotal === 0 ? 0.0 : 15.00;
  const taxCost = parseFloat(((subtotal - couponDiscount) * 0.0825).toFixed(2));
  
  let walletDeduction = 0;
  if (useWallet && user && user.walletBalance > 0) {
    const totalBeforeWallet = subtotal - couponDiscount + shippingCost + taxCost;
    walletDeduction = Math.min(user.walletBalance, totalBeforeWallet);
  }

  const grandTotal = Math.max(0, subtotal - couponDiscount + shippingCost + taxCost - walletDeduction);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 font-sans min-h-screen">
      <h1 className="font-serif text-3xl font-bold tracking-widest text-charcoal-black uppercase mb-10 text-center md:text-left">
        Shopping Bag
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-pure-white border border-border/40 space-y-6">
          <ShoppingBag className="w-16 h-16 text-muted-foreground/40 mx-auto" />
          <h2 className="font-serif text-xl font-semibold text-charcoal-black">Your bag is empty</h2>
          <p className="text-muted-foreground text-sm max-w-sm mx-auto">
            Before checking out, you must add some premium items to your shopping bag. Visit our collections to find inspiration.
          </p>
          <Link
            href="/shop"
            className="px-8 py-3 bg-royal-maroon hover:bg-royal-maroon/90 text-pure-white text-xs uppercase tracking-widest font-semibold inline-block transition"
          >
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          {/* Items List Table */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-pure-white border border-border/60 overflow-hidden hidden md:block">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-heritage-ivory/50 border-b border-border/60 text-xs uppercase tracking-wider font-semibold text-charcoal-black">
                    <th className="p-4">Product Details</th>
                    <th className="p-4 text-center">Quantity</th>
                    <th className="p-4 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/45 text-sm text-charcoal-black">
                  {cartItems.map((item) => {
                    const price = item.variant?.price ?? item.product.price;
                    const finalPrice = item.product.discountPrice ?? price;
                    const image = item.product.images[0]?.url ?? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=200&auto=format&fit=crop&q=80';

                    return (
                      <tr key={item.id}>
                        {/* Title & Image */}
                        <td className="p-4 flex space-x-4 items-center">
                          <div className="w-20 h-20 bg-muted border border-border/40 shrink-0">
                            <img src={image} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-serif font-semibold text-charcoal-black truncate max-w-xs hover:text-royal-maroon transition">
                              <Link href={`/product/${item.product.slug}`}>{item.product.name}</Link>
                            </h3>
                            {item.variant && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Variant: {item.variant.name}
                              </p>
                            )}
                            <button
                              onClick={() => removeItem(isLoggedIn, item.id)}
                              className="text-xs text-muted-foreground hover:text-royal-maroon flex items-center space-x-1 mt-2 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </td>

                        {/* Quantity Controls */}
                        <td className="p-4">
                          <div className="flex items-center border border-border bg-pure-white w-fit mx-auto">
                            <button
                              onClick={() => updateQuantity(isLoggedIn, item.id, item.quantity - 1)}
                              disabled={isLoading}
                              className="px-2 py-1.5 hover:bg-muted text-muted-foreground hover:text-charcoal-black transition"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-3 font-semibold text-xs">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(isLoggedIn, item.id, item.quantity + 1)}
                              disabled={isLoading}
                              className="px-2 py-1.5 hover:bg-muted text-muted-foreground hover:text-charcoal-black transition"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>

                        {/* Pricing */}
                        <td className="p-4 text-right">
                          <div className="font-semibold">
                            {item.product.discountPrice ? (
                              <div className="flex flex-col">
                                <span className="text-[11px] line-through text-muted-foreground">
                                  ${(price * item.quantity).toFixed(2)}
                                </span>
                                <span className="text-royal-maroon">
                                  ${(finalPrice * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            ) : (
                              <span>${(finalPrice * item.quantity).toFixed(2)}</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile View Item List */}
            <div className="block md:hidden space-y-4">
              {cartItems.map((item) => {
                const price = item.variant?.price ?? item.product.price;
                const finalPrice = item.product.discountPrice ?? price;
                const image = item.product.images[0]?.url ?? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=200&auto=format&fit=crop&q=80';

                return (
                  <div key={item.id} className="bg-pure-white border border-border/60 p-4 flex space-x-4">
                    <div className="w-20 h-20 bg-muted border border-border/40 shrink-0">
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-serif font-semibold text-sm text-charcoal-black truncate pr-2">
                            <Link href={`/product/${item.product.slug}`}>{item.product.name}</Link>
                          </h3>
                          <button
                            onClick={() => removeItem(isLoggedIn, item.id)}
                            className="text-muted-foreground hover:text-royal-maroon"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {item.variant && (
                          <p className="text-xs text-muted-foreground mt-0.5">{item.variant.name}</p>
                        )}
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        <div className="flex items-center border border-border bg-pure-white">
                          <button
                            onClick={() => updateQuantity(isLoggedIn, item.id, item.quantity - 1)}
                            className="px-2 py-1 hover:bg-muted text-muted-foreground"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(isLoggedIn, item.id, item.quantity + 1)}
                            className="px-2 py-1 hover:bg-muted text-muted-foreground"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-semibold text-sm text-royal-maroon">
                          ${(finalPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cart Summary Card */}
          <div className="space-y-6">
            <div className="bg-pure-white border border-border/60 p-6 space-y-6">
              <h2 className="font-serif text-lg font-semibold text-charcoal-black border-b border-border/40 pb-4">
                Order Summary
              </h2>

              {/* Pricing breakdown */}
              <div className="space-y-3.5 text-sm text-charcoal-black">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-royal-maroon font-semibold">
                    <span>Coupon Discount</span>
                    <span>-${couponDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Shipping</span>
                  <span>{shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Tax (8.25%)</span>
                  <span>${taxCost.toFixed(2)}</span>
                </div>
                {walletDeduction > 0 && (
                  <div className="flex justify-between text-palace-emerald font-semibold">
                    <span>Wallet Credit Paid</span>
                    <span>-${walletDeduction.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-serif font-semibold border-t border-border/40 pt-4 text-charcoal-black">
                  <span>Estimated Total</span>
                  <span className="text-royal-maroon">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout actions */}
              <div className="pt-2">
                <Link
                  href="/checkout"
                  className="w-full py-3.5 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-2 font-serif transition border border-royal-maroon hover:border-antique-gold"
                >
                  <span>Secure Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Coupons Card */}
            <div className="bg-pure-white border border-border/60 p-6 space-y-4">
              <div className="flex items-center space-x-2 text-charcoal-black font-serif text-sm font-semibold">
                <Ticket className="w-4 h-4 text-royal-maroon" />
                <span>Promotional Codes</span>
              </div>
              <form onSubmit={handleApplyCoupon} className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Code (e.g. AURA10)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon font-sans"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-charcoal-black hover:bg-charcoal-black/90 text-pure-white text-xs uppercase tracking-wider font-semibold transition"
                >
                  Apply
                </button>
              </form>
              {couponError && <p className="text-[11px] text-royal-maroon font-semibold">{couponError}</p>}
              {couponSuccess && <p className="text-[11px] text-palace-emerald font-semibold">{couponSuccess}</p>}
            </div>

            {/* Wallet Credit Card */}
            {isLoggedIn && user && user.walletBalance > 0 && (
              <div className="bg-pure-white border border-border/60 p-6 space-y-3.5">
                <div className="flex items-center space-x-2 text-charcoal-black font-serif text-sm font-semibold">
                  <Wallet className="w-4 h-4 text-palace-emerald" />
                  <span>Wallet Credits</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground">Available balance</p>
                    <p className="text-sm font-bold text-palace-emerald">${user.walletBalance.toFixed(2)}</p>
                  </div>
                  <label className="relative flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useWallet}
                      onChange={(e) => setUseWallet(e.target.checked)}
                      className="w-4 h-4 text-palace-emerald border-border/85 focus:ring-palace-emerald focus:ring-opacity-40"
                    />
                    <span className="ml-2 text-xs uppercase tracking-wider font-semibold text-charcoal-black">
                      Apply Credits
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
