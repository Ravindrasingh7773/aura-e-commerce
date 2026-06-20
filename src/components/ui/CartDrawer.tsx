'use client';

import React from 'react';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function CartDrawer() {
  const { cartItems, isDrawerOpen, setDrawerOpen, updateQuantity, removeItem, isLoading } = useCartStore();
  const { isLoggedIn } = useAuthStore();

  const handleClose = () => setDrawerOpen(false);

  // Subtotal Calculation
  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.variant?.price ?? item.product.price;
    const finalPrice = item.product.discountPrice ?? price;
    return sum + finalPrice * item.quantity;
  }, 0);

  const FREE_SHIPPING_THRESHOLD = 500; // Premium free shipping on $500+ orders
  const progressPercent = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-charcoal-black/60 z-50 backdrop-blur-sm"
          />

          {/* Drawer content */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full sm:w-[450px] bg-pure-white shadow-2xl z-50 flex flex-col font-sans"
          >
            {/* Header */}
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div className="flex items-center space-x-3 text-charcoal-black">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="font-serif text-xl font-semibold tracking-wide">
                  Shopping Bag ({cartItems.length})
                </h2>
              </div>
              <button
                onClick={handleClose}
                className="p-1 hover:bg-muted rounded-full transition text-muted-foreground hover:text-charcoal-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Goal Indicator */}
            {cartItems.length > 0 && (
              <div className="bg-muted/40 p-4 border-b border-border text-xs text-charcoal-black">
                {remainingForFreeShipping > 0 ? (
                  <p className="mb-2">
                    Add <span className="font-semibold text-royal-maroon">${remainingForFreeShipping.toFixed(2)}</span> more to unlock <span className="font-semibold">Complimentary Premium Shipping</span>.
                  </p>
                ) : (
                  <p className="mb-2 text-palace-emerald font-semibold">
                    ✓ You have unlocked Complimentary Premium Shipping!
                  </p>
                )}
                <div className="w-full bg-border h-1.5 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${progressPercent}%` }}
                    className="bg-royal-maroon h-full transition-all duration-300"
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {isLoading && cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-royal-maroon mb-2" />
                  <p className="text-sm text-muted-foreground">Updating bag details...</p>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <ShoppingBag className="w-12 h-12 text-muted-foreground/45" />
                  <p className="text-muted-foreground text-sm font-serif">Your shopping bag is empty</p>
                  <Link
                    href="/shop"
                    onClick={handleClose}
                    className="px-6 py-2.5 bg-royal-maroon hover:bg-royal-maroon/90 text-pure-white text-xs uppercase tracking-wider font-semibold"
                  >
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => {
                  const basePrice = item.variant?.price ?? item.product.price;
                  const finalPrice = item.product.discountPrice ?? basePrice;
                  const image = item.product.images[0]?.url ?? 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=200&auto=format&fit=crop&q=80';

                  return (
                    <div key={item.id} className="flex space-x-4 border-b border-border/40 pb-4">
                      {/* Product Image */}
                      <div className="w-20 h-20 bg-muted shrink-0 border border-border/30 relative">
                        <img
                          src={image}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex justify-between items-start">
                            <h4 className="font-serif text-sm font-semibold tracking-wide text-charcoal-black truncate pr-2">
                              <Link href={`/product/${item.product.slug}`} onClick={handleClose}>
                                {item.product.name}
                              </Link>
                            </h4>
                            <button
                              onClick={() => removeItem(isLoggedIn, item.id)}
                              className="text-muted-foreground hover:text-royal-maroon p-0.5"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          {item.variant && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Size / Specs: {item.variant.name}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          {/* Quantity adjustments */}
                          <div className="flex items-center border border-border text-charcoal-black">
                            <button
                              onClick={() => updateQuantity(isLoggedIn, item.id, item.quantity - 1)}
                              className="p-1 hover:bg-muted transition text-muted-foreground hover:text-charcoal-black"
                              disabled={isLoading}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(isLoggedIn, item.id, item.quantity + 1)}
                              className="p-1 hover:bg-muted transition text-muted-foreground hover:text-charcoal-black"
                              disabled={isLoading}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Pricing */}
                          <div className="text-right">
                            {item.product.discountPrice ? (
                              <div className="flex flex-col">
                                <span className="text-xs line-through text-muted-foreground">
                                  ${(basePrice * item.quantity).toFixed(2)}
                                </span>
                                <span className="text-sm font-semibold text-royal-maroon">
                                  ${(finalPrice * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-sm font-semibold text-charcoal-black">
                                ${(finalPrice * item.quantity).toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-border bg-heritage-ivory/30 space-y-4">
                <div className="flex justify-between items-center text-charcoal-black">
                  <span className="text-sm font-serif">Subtotal</span>
                  <span className="text-lg font-semibold font-serif text-royal-maroon">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Tax and shipping cost calculated upon checkout verification.
                </p>
                <div className="space-y-2">
                  <Link
                    href="/checkout"
                    onClick={handleClose}
                    className="w-full flex items-center justify-center py-3 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition"
                  >
                    Proceed to Secure Checkout
                  </Link>
                  <button
                    onClick={handleClose}
                    className="w-full py-2 text-center text-xs text-charcoal-black hover:text-royal-maroon font-semibold transition"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
