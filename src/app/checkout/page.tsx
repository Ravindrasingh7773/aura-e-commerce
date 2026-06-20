'use client';

import React, { useEffect, useState } from 'react';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingBag, ArrowLeft, ShieldCheck, CreditCard, CheckCircle2, Ticket, Wallet, Plus, MapPin } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isLoggedIn, checkedAuth } = useAuthStore();
  const { cartItems, clearCart } = useCartStore();

  const [mounted, setMounted] = useState(false);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedShippingId, setSelectedShippingId] = useState<string>('');
  const [selectedBillingId, setSelectedBillingId] = useState<string>('');
  
  // Address creation form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: 'Home',
    firstName: '',
    lastName: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: '',
    isDefault: false,
  });

  // Coupons & Wallet checkout inputs
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [useWallet, setUseWallet] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CREDIT_CARD' | 'CASH_ON_DELIVERY' | 'WALLET'>('CREDIT_CARD');

  // Checkout submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch addresses once authenticated
  const fetchAddresses = async () => {
    try {
      const res = await fetch('/api/addresses');
      if (res.ok) {
        const data = await res.json();
        setAddresses(data.addresses);
        // Default select
        const defaultAddr = data.addresses.find((a: any) => a.isDefault);
        if (defaultAddr) {
          setSelectedShippingId(defaultAddr.id);
          setSelectedBillingId(defaultAddr.id);
        } else if (data.addresses.length > 0) {
          setSelectedShippingId(data.addresses[0].id);
          setSelectedBillingId(data.addresses[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (mounted && checkedAuth) {
      if (!isLoggedIn) {
        router.push('/login?callbackUrl=/checkout');
      } else {
        fetchAddresses();
      }
    }
  }, [mounted, checkedAuth, isLoggedIn]);

  if (!mounted || !checkedAuth || !isLoggedIn) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-royal-maroon" />
      </div>
    );
  }

  // Calc totals
  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.variant?.price ?? item.product.price;
    const finalPrice = item.product.discountPrice ?? price;
    return sum + finalPrice * item.quantity;
  }, 0);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    setCouponSuccess(null);
    setCouponDiscount(0);

    if (!couponCode.trim()) return;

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
  };

  const shippingCost = subtotal >= 500 || subtotal === 0 ? 0.0 : 15.00;
  const taxCost = parseFloat(((subtotal - couponDiscount) * 0.0825).toFixed(2));

  let walletDeduction = 0;
  if (useWallet && user && user.walletBalance > 0) {
    const totalBeforeWallet = subtotal - couponDiscount + shippingCost + taxCost;
    walletDeduction = Math.min(user.walletBalance, totalBeforeWallet);
  }

  const grandTotal = Math.max(0, subtotal - couponDiscount + shippingCost + taxCost - walletDeduction);

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAddress),
      });
      if (res.ok) {
        const data = await res.json();
        setAddresses([data.address, ...addresses]);
        setSelectedShippingId(data.address.id);
        setSelectedBillingId(data.address.id);
        setShowAddressForm(false);
        setNewAddress({
          name: 'Home',
          firstName: '',
          lastName: '',
          street: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'United States',
          phone: '',
          isDefault: false,
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckoutSubmit = async () => {
    if (!selectedShippingId || !selectedBillingId) {
      setCheckoutError('Please select both a shipping and a billing address.');
      return;
    }

    setIsSubmitting(true);
    setCheckoutError(null);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shippingAddressId: selectedShippingId,
          billingAddressId: selectedBillingId,
          couponCode: couponDiscount > 0 ? couponCode : undefined,
          useWallet,
          paymentMethod,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setPlacedOrder(data.order);
        // Clear local state cart items
        await clearCart(true);
        // Play premium celebration effect
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#721121', '#D4AF37', '#0A3A2F', '#FFFFFF'],
        });
      } else {
        setCheckoutError(data.message || 'An error occurred during order processing.');
      }
    } catch (err) {
      setCheckoutError('A server connection error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // If order placed successfully, show success invoice confirmation
  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 font-sans text-center space-y-8 min-h-[80vh] flex flex-col justify-center items-center">
        <CheckCircle2 className="w-16 h-16 text-palace-emerald animate-bounce" />
        <div className="space-y-3">
          <h1 className="font-serif text-3xl font-bold tracking-widest text-charcoal-black uppercase">
            Order Placed Successfully!
          </h1>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Thank you for shopping with AURA. Your premium delivery schedule is being generated.
          </p>
        </div>

        {/* Invoice Summary Details Box */}
        <div className="w-full bg-pure-white border border-border/60 p-6 text-left space-y-4 shadow-sm text-sm">
          <div className="flex justify-between border-b border-border/40 pb-3 font-semibold text-charcoal-black">
            <span>Order Number:</span>
            <span className="text-royal-maroon">{placedOrder.orderNumber}</span>
          </div>
          <div className="space-y-2 text-muted-foreground">
            <div className="flex justify-between">
              <span>Date Placed:</span>
              <span className="text-charcoal-black">{new Date(placedOrder.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Method:</span>
              <span className="text-charcoal-black">Insured Premium Courier</span>
            </div>
            <div className="flex justify-between border-t border-border/30 pt-3 font-semibold text-charcoal-black">
              <span>Charged Total:</span>
              <span className="text-royal-maroon text-base">${placedOrder.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4 w-full justify-center">
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-charcoal-black hover:bg-charcoal-black/95 text-pure-white text-xs uppercase tracking-widest font-semibold font-serif transition"
          >
            Go to Client Portal
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 bg-royal-maroon hover:bg-royal-maroon/90 text-pure-white text-xs uppercase tracking-widest font-semibold font-serif transition"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans min-h-screen">
      <div className="mb-8 flex items-center space-x-2">
        <Link href="/cart" className="text-muted-foreground hover:text-royal-maroon flex items-center space-x-1 text-xs uppercase font-semibold">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shopping Bag</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Checkout Forms (Addresses & Payments) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Shipping/Billing Addresses */}
          <div className="bg-pure-white border border-border/60 p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-border/40 pb-4">
              <h2 className="font-serif text-lg font-semibold text-charcoal-black flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-royal-maroon" />
                <span>Shipping Address</span>
              </h2>
              <button
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="text-xs text-royal-maroon hover:underline font-semibold flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Address</span>
              </button>
            </div>

            {/* Address Selection List */}
            {addresses.length === 0 ? (
              <p className="text-xs text-muted-foreground font-serif">
                No addresses saved. Please click "Add Address" above to register shipping details.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => {
                      setSelectedShippingId(addr.id);
                      // Auto-select billing as same by default
                      if (!selectedBillingId) setSelectedBillingId(addr.id);
                    }}
                    className={`p-4 border cursor-pointer transition flex flex-col justify-between ${
                      selectedShippingId === addr.id
                        ? 'border-royal-maroon bg-royal-maroon/[0.02]'
                        : 'border-border hover:border-antique-gold'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-royal-maroon">
                          {addr.name}
                        </span>
                        {addr.isDefault && (
                          <span className="bg-muted px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground uppercase">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-charcoal-black text-sm">
                        {addr.firstName} {addr.lastName}
                      </p>
                      <p className="text-muted-foreground text-xs mt-1">
                        {addr.street}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                      </p>
                      <p className="text-muted-foreground text-xs mt-1">Phone: {addr.phone}</p>
                    </div>
                    {selectedShippingId === addr.id && (
                      <span className="text-[10px] text-royal-maroon font-bold uppercase tracking-wider text-right mt-3 block">
                        ✓ Selected Shipping
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* New Address Creation Form */}
            {showAddressForm && (
              <form onSubmit={handleCreateAddress} className="border border-border p-4 bg-heritage-ivory/20 space-y-4 pt-4">
                <h3 className="font-serif text-sm font-semibold text-charcoal-black border-b border-border/40 pb-2">
                  Create Shipping Address
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Label</label>
                    <input
                      type="text"
                      value={newAddress.name}
                      onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                      className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Phone</label>
                    <input
                      type="text"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">First Name</label>
                    <input
                      type="text"
                      value={newAddress.firstName}
                      onChange={(e) => setNewAddress({ ...newAddress, firstName: e.target.value })}
                      className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Last Name</label>
                    <input
                      type="text"
                      value={newAddress.lastName}
                      onChange={(e) => setNewAddress({ ...newAddress, lastName: e.target.value })}
                      className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Street Address</label>
                  <input
                    type="text"
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">City</label>
                    <input
                      type="text"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">State</label>
                    <input
                      type="text"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">ZIP Code</label>
                    <input
                      type="text"
                      value={newAddress.postalCode}
                      onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                      className="w-full border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-royal-maroon bg-pure-white"
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="px-4 py-2 border border-border text-xs uppercase tracking-wider font-semibold text-muted-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-charcoal-black text-pure-white text-xs uppercase tracking-wider font-semibold"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Payment Method Option Selector */}
          <div className="bg-pure-white border border-border/60 p-6 space-y-6">
            <h2 className="font-serif text-lg font-semibold text-charcoal-black border-b border-border/40 pb-4 flex items-center space-x-2">
              <CreditCard className="w-4 h-4 text-royal-maroon" />
              <span>Payment Protocol</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setPaymentMethod('CREDIT_CARD')}
                className={`p-4 border cursor-pointer transition flex justify-between items-center ${
                  paymentMethod === 'CREDIT_CARD'
                    ? 'border-royal-maroon bg-royal-maroon/[0.02]'
                    : 'border-border hover:border-antique-gold'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-charcoal-black">
                    Credit or Debit Card
                  </p>
                  <p className="text-[11px] text-muted-foreground">Visa, MasterCard, Amex via Stripe</p>
                </div>
                <span className="text-xs font-bold text-royal-maroon">
                  {paymentMethod === 'CREDIT_CARD' && '✓'}
                </span>
              </div>

              <div
                onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                className={`p-4 border cursor-pointer transition flex justify-between items-center ${
                  paymentMethod === 'CASH_ON_DELIVERY'
                    ? 'border-royal-maroon bg-royal-maroon/[0.02]'
                    : 'border-border hover:border-antique-gold'
                }`}
              >
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-charcoal-black">
                    Cash On Delivery
                  </p>
                  <p className="text-[11px] text-muted-foreground">Insured payment collection at door</p>
                </div>
                <span className="text-xs font-bold text-royal-maroon">
                  {paymentMethod === 'CASH_ON_DELIVERY' && '✓'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summaries & Checkout Trigger */}
        <div className="space-y-6">
          {/* Receipt Breakdown Box */}
          <div className="bg-pure-white border border-border/60 p-6 space-y-6">
            <h2 className="font-serif text-lg font-semibold text-charcoal-black border-b border-border/40 pb-4">
              Order Receipt
            </h2>

            {/* Listed Mini Items */}
            <div className="space-y-4 max-h-60 overflow-y-auto">
              {cartItems.map((item) => {
                const price = item.variant?.price ?? item.product.price;
                const finalPrice = item.product.discountPrice ?? price;
                const image = item.product.images[0]?.url ?? '';

                return (
                  <div key={item.id} className="flex space-x-3 text-xs">
                    <img src={image} alt="" className="w-12 h-12 object-cover border border-border bg-muted" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-charcoal-black truncate">{item.product.name}</p>
                      {item.variant && <p className="text-[10px] text-muted-foreground">{item.variant.name}</p>}
                      <p className="text-muted-foreground text-[10px] mt-0.5">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-charcoal-black shrink-0">
                      ${(finalPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Calculations */}
            <div className="space-y-3.5 text-xs text-charcoal-black border-t border-border/40 pt-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cart Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-royal-maroon font-semibold">
                  <span>Coupon Discount</span>
                  <span>-${couponDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Premium Shipping Fee</span>
                <span>{shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Insured Tax (8.25%)</span>
                <span>${taxCost.toFixed(2)}</span>
              </div>
              {walletDeduction > 0 && (
                <div className="flex justify-between text-palace-emerald font-semibold">
                  <span>Wallet Balance Offset</span>
                  <span>-${walletDeduction.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-serif font-semibold border-t border-border/40 pt-4 text-charcoal-black">
                <span>Grand Total</span>
                <span className="text-royal-maroon">${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Submit checkout order */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleCheckoutSubmit}
                disabled={isSubmitting || cartItems.length === 0}
                className="w-full py-3.5 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition flex items-center justify-center border border-royal-maroon hover:border-antique-gold"
              >
                {isSubmitting ? 'Verifying Transaction...' : 'Place Insured Order'}
              </button>
              {checkoutError && <p className="text-[11px] text-royal-maroon font-semibold text-center">{checkoutError}</p>}
            </div>
          </div>

          {/* Coupon Code Input */}
          <div className="bg-pure-white border border-border/60 p-6 space-y-4">
            <div className="flex items-center space-x-2 text-charcoal-black font-serif text-sm font-semibold">
              <Ticket className="w-4 h-4 text-royal-maroon" />
              <span>Coupon Code</span>
            </div>
            <form onSubmit={handleApplyCoupon} className="flex space-x-2">
              <input
                type="text"
                placeholder="Code (e.g. AURA10)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1 border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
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

          {/* Wallet Balance Integration */}
          {user && user.walletBalance > 0 && (
            <div className="bg-pure-white border border-border/60 p-6 space-y-3.5">
              <div className="flex items-center space-x-2 text-charcoal-black font-serif text-sm font-semibold">
                <Wallet className="w-4 h-4 text-palace-emerald" />
                <span>Wallet Balance</span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">Available Credit</p>
                  <p className="text-sm font-bold text-palace-emerald">${user.walletBalance.toFixed(2)}</p>
                </div>
                <label className="relative flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useWallet}
                    onChange={(e) => setUseWallet(e.target.checked)}
                    className="w-4 h-4 text-palace-emerald border-border/80 focus:ring-palace-emerald focus:ring-opacity-40"
                  />
                  <span className="ml-2 text-xs uppercase tracking-wider font-semibold text-charcoal-black">
                    Use Balance
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Trust Badges */}
          <div className="text-center text-xs text-muted-foreground flex items-center justify-center space-x-1.5 pt-2">
            <ShieldCheck className="w-4 h-4 text-palace-emerald" />
            <span>Fully insured 256-bit encryption secure protocol</span>
          </div>
        </div>
      </div>
    </div>
  );
}
