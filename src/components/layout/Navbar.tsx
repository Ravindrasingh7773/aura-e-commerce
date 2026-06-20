'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { ShoppingBag, User, Heart, Search, Menu, X, LogOut, LayoutDashboard, Shield } from 'lucide-react';
import CartDrawer from '../ui/CartDrawer';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoggedIn, logout, checkAuth } = useAuthStore();
  const { cartItems, setDrawerOpen, fetchCart } = useCartStore();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Initialize Auth & Cart states
  useEffect(() => {
    checkAuth();
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      fetchCart(isLoggedIn);
    }
  }, [isLoggedIn, mounted]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery('');
  };

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    router.push('/');
  };

  // Prevent server hydration mismatches by returning placeholders initially
  const totalCartCount = mounted ? cartItems.reduce((acc, curr) => acc + curr.quantity, 0) : 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-heritage-ivory/80 backdrop-blur-md border-b border-antique-gold/10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Mobile Menu Trigger */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-charcoal-black hover:text-royal-maroon p-2"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Logo Section */}
          <div className="flex-1 md:flex-none flex justify-center md:justify-start">
            <Link href="/" className="font-serif text-3xl tracking-widest text-royal-maroon font-bold">
              AURA
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex space-x-8 text-sm font-semibold tracking-wider text-charcoal-black/80 uppercase">
            <Link
              href="/shop?category=jewelry"
              className={`hover:text-royal-maroon transition duration-200 ${
                pathname === '/shop' && pathname.includes('category=jewelry') ? 'text-royal-maroon' : ''
              }`}
            >
              Fine Jewelry
            </Link>
            <Link
              href="/shop?category=dresses"
              className={`hover:text-royal-maroon transition duration-200 ${
                pathname === '/shop' && pathname.includes('category=dresses') ? 'text-royal-maroon' : ''
              }`}
            >
              Designer Dresses
            </Link>
            <Link
              href="/shop?category=accessories"
              className={`hover:text-royal-maroon transition duration-200 ${
                pathname === '/shop' && pathname.includes('category=accessories') ? 'text-royal-maroon' : ''
              }`}
            >
              Accessories
            </Link>
            <Link
              href="/blog"
              className={`hover:text-royal-maroon transition duration-200 ${
                pathname.startsWith('/blog') ? 'text-royal-maroon' : ''
              }`}
            >
              Lookbook Blog
            </Link>
            <Link
              href="/about"
              className={`hover:text-royal-maroon transition duration-200 ${
                pathname === '/about' ? 'text-royal-maroon' : ''
              }`}
            >
              Our Story
            </Link>
          </nav>

          {/* Action Icons */}
          <div className="flex items-center space-x-6">
            {/* Search Icon Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="text-charcoal-black hover:text-royal-maroon transition p-1"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              {mounted && isLoggedIn && user ? (
                <>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2 text-charcoal-black hover:text-royal-maroon transition focus:outline-none"
                  >
                    <User className="w-5 h-5" />
                    <span className="hidden lg:inline text-xs font-semibold tracking-wider uppercase">
                      {user.firstName || 'My Account'}
                    </span>
                  </button>

                  {/* Dropdown Menu */}
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-pure-white border border-border/80 shadow-2xl py-3 rounded-none z-50 text-sm">
                      <div className="px-4 py-2 border-b border-border/60 mb-2">
                        <p className="font-semibold text-charcoal-black truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        {/* Loyalty wallet status */}
                        <div className="flex justify-between items-center mt-3 pt-2 border-t border-border/40 text-xs">
                          <span className="text-palace-emerald font-semibold">Wallet: ${user.walletBalance.toFixed(2)}</span>
                          <span className="text-antique-gold font-semibold">{user.rewardPoints} Points</span>
                        </div>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2.5 hover:bg-muted text-charcoal-black transition"
                      >
                        <LayoutDashboard className="w-4 h-4 text-muted-foreground" />
                        <span>Client Dashboard</span>
                      </Link>
                      
                      {user.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center space-x-3 px-4 py-2.5 hover:bg-muted text-royal-maroon font-semibold transition"
                        >
                          <Shield className="w-4 h-4 text-royal-maroon" />
                          <span>Admin Control Panel</span>
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-muted text-left text-muted-foreground hover:text-charcoal-black transition border-t border-border/40 mt-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  className="text-charcoal-black hover:text-royal-maroon transition p-1"
                >
                  <User className="w-5 h-5" />
                </Link>
              )}
            </div>

            {/* Shopping Bag Icon */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="text-charcoal-black hover:text-royal-maroon transition p-1 relative"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-royal-maroon text-pure-white text-[10px] font-bold w-5.5 h-5.5 rounded-full flex items-center justify-center border border-heritage-ivory">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Slide-Down Search Overlay */}
      {searchOpen && (
        <div className="absolute top-20 left-0 w-full bg-pure-white border-b border-border py-4 px-4 shadow-md z-45">
          <form onSubmit={handleSearchSubmit} className="max-w-4xl mx-auto flex items-center space-x-4">
            <input
              type="text"
              placeholder="Search luxury jewelry, evening gowns, kaftans..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 border-b border-border/60 py-2 text-sm text-charcoal-black focus:outline-none focus:border-royal-maroon bg-transparent font-sans"
              autoFocus
            />
            <button
              type="submit"
              className="px-6 py-2 bg-royal-maroon hover:bg-royal-maroon/90 text-pure-white text-xs uppercase tracking-wider font-semibold"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-muted-foreground hover:text-charcoal-black"
            >
              <X className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}

      {/* Global Slide-Over Cart Drawer */}
      <CartDrawer />

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-heritage-ivory px-4 pt-2 pb-6 space-y-3 font-semibold uppercase tracking-widest text-xs">
          <Link
            href="/shop?category=jewelry"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-charcoal-black hover:text-royal-maroon border-b border-border/30"
          >
            Fine Jewelry
          </Link>
          <Link
            href="/shop?category=dresses"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-charcoal-black hover:text-royal-maroon border-b border-border/30"
          >
            Designer Dresses
          </Link>
          <Link
            href="/shop?category=accessories"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-charcoal-black hover:text-royal-maroon border-b border-border/30"
          >
            Accessories
          </Link>
          <Link
            href="/blog"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-charcoal-black hover:text-royal-maroon border-b border-border/30"
          >
            Lookbook Blog
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-charcoal-black hover:text-royal-maroon"
          >
            Our Story
          </Link>
        </div>
      )}
    </header>
  );
}
