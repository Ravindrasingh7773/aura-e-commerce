'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer className="bg-palace-emerald text-pure-white border-t border-antique-gold/20 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand & Story */}
          <div className="space-y-6">
            <Link href="/" className="font-serif text-3xl tracking-widest text-antique-gold">
              AURA
            </Link>
            <p className="text-pure-white/70 text-sm leading-relaxed">
              Crafting stories of unmatched grace and structural beauty. We source zambian emeralds, heavyweight mulberry silks, and antique gold details to shape your timeless style.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-8 h-8 rounded-full border border-pure-white/20 flex items-center justify-center hover:border-antique-gold text-pure-white/70 hover:text-antique-gold transition duration-300">
                <span>f</span>
              </a>
              <a href="#" className="w-8 h-8 rounded-full border border-pure-white/20 flex items-center justify-center hover:border-antique-gold text-pure-white/70 hover:text-antique-gold transition duration-300">
                <span>i</span>
              </a>
              <a href="#" className="w-8 h-8 rounded-full border border-pure-white/20 flex items-center justify-center hover:border-antique-gold text-pure-white/70 hover:text-antique-gold transition duration-300">
                <span>y</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-serif font-semibold tracking-wider text-antique-gold uppercase mb-6">
              Shop Collections
            </h3>
            <ul className="space-y-4 text-sm text-pure-white/70">
              <li>
                <Link href="/shop?category=jewelry" className="hover:text-antique-gold transition">
                  Fine Jewelry
                </Link>
              </li>
              <li>
                <Link href="/shop?category=dresses" className="hover:text-antique-gold transition">
                  Designer Dresses
                </Link>
              </li>
              <li>
                <Link href="/shop?category=accessories" className="hover:text-antique-gold transition">
                  Fashion Accessories
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-antique-gold transition">
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service Policies */}
          <div>
            <h3 className="text-sm font-serif font-semibold tracking-wider text-antique-gold uppercase mb-6">
              Assistance & Policies
            </h3>
            <ul className="space-y-4 text-sm text-pure-white/70">
              <li>
                <Link href="/about" className="hover:text-antique-gold transition">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-antique-gold transition">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-antique-gold transition">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-antique-gold transition">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-antique-gold transition">
                  Returns & Refunds
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-serif font-semibold tracking-wider text-antique-gold uppercase mb-6">
              Newsletter Subscription
            </h3>
            <p className="text-pure-white/70 text-sm mb-4 leading-relaxed">
              Subscribe to unlock early access to new collections, trunk shows, and editorial lookbooks.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-none bg-pure-white/5 border border-pure-white/20 text-pure-white placeholder-pure-white/40 focus:outline-none focus:border-antique-gold text-sm"
              />
              <button
                type="submit"
                className="w-full px-4 py-3 bg-royal-maroon hover:bg-royal-maroon/90 text-pure-white font-serif font-semibold tracking-wider text-xs uppercase transition duration-300"
              >
                {subscribed ? 'Joined Successfully' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="border-t border-pure-white/10 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-pure-white/50 space-y-4 md:space-y-0">
          <div>
            &copy; {new Date().getFullYear()} AURA Luxury Retail. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <Link href="/privacy-policy" className="hover:text-pure-white transition">
              Privacy Policy
            </Link>
            <Link href="/terms-conditions" className="hover:text-pure-white transition">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
