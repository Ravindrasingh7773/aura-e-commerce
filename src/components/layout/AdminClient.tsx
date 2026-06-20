'use client';

import React, { useState } from 'react';
import { BarChart3, Package, ShoppingBag, Users, Plus, X, ArrowUpRight, TrendingUp, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface IAdminClientProps {
  initialProducts: any[];
  initialCategories: any[];
  initialOrders: any[];
  initialUsers: any[];
  analytics: {
    totalRevenue: number;
    totalOrdersCount: number;
    totalUsersCount: number;
    lowStockCount: number;
    lowStockVariants: any[];
  };
}

type TActiveTab = 'analytics' | 'products' | 'orders' | 'users';

export default function AdminClient({
  initialProducts,
  initialCategories,
  initialOrders,
  initialUsers,
  analytics,
}: IAdminClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TActiveTab>('analytics');

  // Core records lists states
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState(initialOrders);
  const [users, setUsers] = useState(initialUsers);

  // New product creator form state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    discountPrice: '',
    sku: '',
    categoryId: initialCategories[0]?.id || '',
    isFeatured: false,
    images: ['', ''], // 2 image urls placeholder
    variants: [
      { name: 'Standard size', sku: '', price: '', inventoryCount: '10', size: '', color: '' },
    ],
  });
  const [productMessage, setProductMessage] = useState<string | null>(null);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingProduct(true);
    setProductMessage(null);

    // Prepare payload
    const payload = {
      ...productForm,
      images: productForm.images.filter((img) => img.trim() !== ''),
      variants: productForm.variants.map((v) => ({
        ...v,
        sku: v.sku || `${productForm.sku}-${v.name.toUpperCase().replace(/\s+/g, '-')}`,
      })),
    };

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setProductMessage('Product created successfully!');
        setProducts([data.product, ...products]);
        setShowAddProduct(false);
        // Reset form
        setProductForm({
          name: '',
          slug: '',
          description: '',
          price: '',
          discountPrice: '',
          sku: '',
          categoryId: initialCategories[0]?.id || '',
          isFeatured: false,
          images: ['', ''],
          variants: [
            { name: 'Standard size', sku: '', price: '', inventoryCount: '10', size: '', color: '' },
          ],
        });
      } else {
        setProductMessage(data.message || 'Failed to create product');
      }
    } catch (err) {
      setProductMessage('Error creating product');
    } finally {
      setIsSubmittingProduct(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status }),
      });
      if (res.ok) {
        const d = await res.json();
        // Update local list
        setOrders(
          orders.map((o) => (o.id === orderId ? { ...o, status: d.order.status } : o))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 font-sans min-h-[85vh]">
      <div className="flex flex-col lg:flex-row gap-12 items-start">
        
        {/* Sidebar Navigation */}
        <aside className="w-full lg:w-64 shrink-0 bg-pure-white border border-border/60 p-6 space-y-2">
          <div className="border-b border-border/40 pb-4 mb-4 text-center lg:text-left">
            <h2 className="font-serif text-lg font-bold text-royal-maroon tracking-wider uppercase">
              Aura Admin Panel
            </h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
              Management Portal
            </p>
          </div>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'analytics'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Dashboard Stats</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'products'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Products Catalog</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'orders'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders Register</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'users'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Accounts</span>
          </button>
        </aside>

        {/* Dynamic Panels */}
        <main className="flex-1 bg-pure-white border border-border/60 p-6 md:p-8 w-full min-h-[500px]">
          
          {/* PANEL 1: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-10">
              <div>
                <h1 className="font-serif text-2xl font-bold text-charcoal-black">Executive Analytics</h1>
                <p className="text-xs text-muted-foreground mt-1">
                  Real-time sales revenue summaries and operational logs.
                </p>
              </div>

              {/* Stats Widgets */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                <div className="bg-heritage-ivory/50 border border-border/40 p-5 space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Total Revenue</p>
                  <p className="font-serif text-2xl font-bold text-palace-emerald">${analytics.totalRevenue.toFixed(2)}</p>
                </div>
                <div className="bg-heritage-ivory/50 border border-border/40 p-5 space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Total Orders</p>
                  <p className="font-serif text-2xl font-bold text-charcoal-black">{analytics.totalOrdersCount}</p>
                </div>
                <div className="bg-heritage-ivory/50 border border-border/40 p-5 space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Registered Clients</p>
                  <p className="font-serif text-2xl font-bold text-charcoal-black">{analytics.totalUsersCount}</p>
                </div>
                <div className="bg-heritage-ivory/50 border border-border/40 p-5 space-y-1 relative">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Low Stock Alerts</p>
                  <p className={`font-serif text-2xl font-bold ${analytics.lowStockCount > 0 ? 'text-royal-maroon' : 'text-palace-emerald'}`}>
                    {analytics.lowStockCount} items
                  </p>
                </div>
              </div>

              {/* Low Stock Alerts Detail list */}
              {analytics.lowStockCount > 0 && (
                <div className="border border-royal-maroon/20 bg-royal-maroon/[0.02] p-5 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-royal-maroon flex items-center space-x-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Low Stock Warning Register</span>
                  </h4>
                  <div className="divide-y divide-border/30 text-xs">
                    {analytics.lowStockVariants.map((v) => (
                      <div key={v.id} className="py-2 flex justify-between">
                        <span className="text-charcoal-black font-semibold">
                          {v.product.name} ({v.name})
                        </span>
                        <span className="text-royal-maroon font-bold">Qty Remaining: {v.inventoryCount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Operations log */}
              <div className="space-y-4">
                <h3 className="font-serif text-base font-bold text-charcoal-black border-b border-border/40 pb-2">
                  Top Operations summary
                </h3>
                <div className="divide-y divide-border/30 text-xs">
                  {orders.slice(0, 3).map((o) => (
                    <div key={o.id} className="py-3.5 flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-charcoal-black">Placed Order #{o.orderNumber}</p>
                        <p className="text-muted-foreground text-[10px] mt-0.5">by {o.user?.profile?.firstName || 'Guest'}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-royal-maroon">${o.totalAmount.toFixed(2)}</p>
                        <span className="text-[9px] uppercase font-semibold text-muted-foreground">{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PANEL 2: PRODUCTS CATALOG (CRUD) */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-border/40 pb-4">
                <div>
                  <h1 className="font-serif text-2xl font-bold text-charcoal-black">Products Catalog</h1>
                  <p className="text-xs text-muted-foreground mt-1">
                    Add new products, configure sub-variants, and set initial stock levels.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddProduct(!showAddProduct)}
                  className="px-4 py-2 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white text-[10px] uppercase tracking-widest font-semibold flex items-center space-x-1"
                >
                  {showAddProduct ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>{showAddProduct ? 'Cancel' : 'Add Product'}</span>
                </button>
              </div>

              {/* Form to Create Product */}
              {showAddProduct && (
                <form onSubmit={handleAddProductSubmit} className="border border-border p-6 bg-heritage-ivory/20 space-y-4 pt-4">
                  <h3 className="font-serif text-sm font-bold text-charcoal-black border-b border-border/40 pb-2 uppercase tracking-wider">
                    Create Catalog Item
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Name</label>
                      <input
                        type="text"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs bg-pure-white"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Slug (URL link)</label>
                      <input
                        type="text"
                        value={productForm.slug}
                        onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs bg-pure-white"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Base SKU</label>
                      <input
                        type="text"
                        value={productForm.sku}
                        onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs bg-pure-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Base Price</label>
                      <input
                        type="number"
                        step="0.01"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs bg-pure-white"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Discount Price</label>
                      <input
                        type="number"
                        step="0.01"
                        value={productForm.discountPrice}
                        onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs bg-pure-white"
                      />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Image URL (Unsplash Link)</label>
                      <input
                        type="text"
                        value={productForm.images[0]}
                        onChange={(e) => {
                          const imgs = [...productForm.images];
                          imgs[0] = e.target.value;
                          setProductForm({ ...productForm, images: imgs });
                        }}
                        className="w-full border border-border px-3 py-2 text-xs bg-pure-white"
                        placeholder="Primary image url..."
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Description</label>
                    <textarea
                      rows={3}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      className="w-full border border-border px-3 py-2 text-xs bg-pure-white"
                      required
                    />
                  </div>

                  <div className="pt-2">
                    <label className="relative flex items-center cursor-pointer mb-4">
                      <input
                        type="checkbox"
                        checked={productForm.isFeatured}
                        onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                        className="w-4 h-4 border-border/80 text-royal-maroon focus:ring-royal-maroon"
                      />
                      <span className="ml-2 text-xs uppercase tracking-wider font-semibold text-charcoal-black">
                        Highlight on Home Page Featured carousel
                      </span>
                    </label>
                  </div>

                  {productMessage && <p className="text-xs font-semibold text-royal-maroon">{productMessage}</p>}

                  <div className="pt-4 flex space-x-2">
                    <button
                      type="submit"
                      disabled={isSubmittingProduct}
                      className="px-6 py-2.5 bg-royal-maroon text-pure-white text-xs uppercase tracking-widest font-semibold"
                    >
                      {isSubmittingProduct ? 'Saving item...' : 'Create Product'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddProduct(false)}
                      className="px-6 py-2.5 border border-border text-xs uppercase tracking-widest font-semibold text-muted-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Catalog Table */}
              {!showAddProduct && (
                <div className="border border-border/60 overflow-x-auto text-xs text-charcoal-black">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-heritage-ivory/50 border-b border-border/60 uppercase font-semibold text-muted-foreground">
                        <th className="p-3">Product Info</th>
                        <th className="p-3">SKU Code</th>
                        <th className="p-3">Price</th>
                        <th className="p-3">Variants</th>
                        <th className="p-3">Featured</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td className="p-3 font-semibold text-charcoal-black">
                            {p.name}
                            <span className="text-[10px] text-muted-foreground block font-normal uppercase tracking-wider mt-0.5">
                              {p.category?.name || 'Retail'}
                            </span>
                          </td>
                          <td className="p-3 font-mono">{p.sku}</td>
                          <td className="p-3 font-bold">${p.price.toFixed(2)}</td>
                          <td className="p-3">{p.variants?.length || 0} variants</td>
                          <td className="p-3">{p.isFeatured ? 'Yes ★' : 'No'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PANEL 3: ORDERS REGISTER & STATUS UPDATE */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-bold text-charcoal-black">Orders Register</h1>
                <p className="text-xs text-muted-foreground mt-1">
                  Review purchases and update shipping/timeline statuses.
                </p>
              </div>

              <div className="border border-border/60 overflow-x-auto text-xs text-charcoal-black">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-heritage-ivory/50 border-b border-border/60 uppercase font-semibold text-muted-foreground">
                      <th className="p-3">Order Number</th>
                      <th className="p-3">Buyer Email</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Shipping Status Update</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-3 font-semibold text-royal-maroon">#{o.orderNumber}</td>
                        <td className="p-3 truncate max-w-[120px]">{o.user?.email || 'Guest Buyer'}</td>
                        <td className="p-3">{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td className="p-3 font-bold">${o.totalAmount.toFixed(2)}</td>
                        <td className="p-3">
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                            className="border border-border p-1 bg-pure-white font-semibold text-[11px] text-charcoal-black focus:outline-none focus:border-royal-maroon"
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="PACKED">PACKED</option>
                            <option value="READY_TO_SHIP">READY TO SHIP</option>
                            <option value="SHIPPED">SHIPPED</option>
                            <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
                            <option value="DELIVERED">DELIVERED</option>
                            <option value="CANCELLED">CANCELLED</option>
                            <option value="RETURNED">RETURNED</option>
                            <option value="REFUNDED">REFUNDED</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PANEL 4: USERS DIRECTORY */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-bold text-charcoal-black">Users Directory</h1>
                <p className="text-xs text-muted-foreground mt-1">
                  Monitor active client registrations and access roles.
                </p>
              </div>

              <div className="border border-border/60 overflow-x-auto text-xs text-charcoal-black">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-heritage-ivory/50 border-b border-border/60 uppercase font-semibold text-muted-foreground">
                      <th className="p-3">Client Name</th>
                      <th className="p-3">Email Address</th>
                      <th className="p-3">Access Role</th>
                      <th className="p-3">Wallet Credits</th>
                      <th className="p-3">Date Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3 font-semibold">
                          {u.profile?.firstName || 'Guest'} {u.profile?.lastName || 'Client'}
                        </td>
                        <td className="p-3 font-mono">{u.email}</td>
                        <td className="p-3">
                          <span className={`px-1.5 py-0.5 rounded-sm font-bold uppercase text-[9px] ${
                            u.role === 'ADMIN' ? 'bg-royal-maroon/5 text-royal-maroon' : 'bg-muted text-muted-foreground'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-palace-emerald">${u.walletBalance.toFixed(2)}</td>
                        <td className="p-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
