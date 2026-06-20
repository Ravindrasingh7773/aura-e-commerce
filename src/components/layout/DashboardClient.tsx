'use client';

import React, { useState } from 'react';
import { LayoutDashboard, ShoppingBag, MapPin, ShieldCheck, UserCog, Copy, Check, Calendar, ArrowRight, ShieldAlert, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface IDashboardClientProps {
  initialUser: any;
  initialOrders: any[];
  initialAddresses: any[];
  initialSessions: any[];
}

type TActiveTab = 'overview' | 'orders' | 'addresses' | 'sessions' | 'settings';

export default function DashboardClient({
  initialUser,
  initialOrders,
  initialAddresses,
  initialSessions,
}: IDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TActiveTab>('overview');
  const [copiedCode, setCopiedCode] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // States
  const [addresses, setAddresses] = useState(initialAddresses);
  const [sessions, setSessions] = useState(initialSessions);
  const [user, setUser] = useState(initialUser);

  // Profile Edit State
  const [profileData, setProfileData] = useState({
    firstName: user.profile?.firstName || '',
    lastName: user.profile?.lastName || '',
    phone: user.profile?.phone || '',
  });
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  // Address creation form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: 'Home',
    firstName: user.profile?.firstName || '',
    lastName: user.profile?.lastName || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: user.profile?.phone || '',
    isDefault: false,
  });

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(user.referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });
      if (res.ok) {
        setProfileMessage('Profile settings updated successfully.');
        router.refresh();
      } else {
        const d = await res.json();
        setProfileMessage(d.message || 'Failed to update profile settings.');
      }
    } catch (err) {
      setProfileMessage('An error occurred during submission.');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      const res = await fetch(`/api/addresses?addressId=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setAddresses(addresses.filter((a) => a.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAddress),
      });
      if (res.ok) {
        const d = await res.json();
        setAddresses([d.address, ...addresses]);
        setShowAddressForm(false);
        setNewAddress({
          name: 'Home',
          firstName: user.profile?.firstName || '',
          lastName: user.profile?.lastName || '',
          street: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'United States',
          phone: user.profile?.phone || '',
          isDefault: false,
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRevokeSession = async (id: string) => {
    try {
      const res = await fetch('/api/auth/sessions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: id }),
      });
      if (res.ok) {
        setSessions(sessions.filter((s) => s.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRevokeAllSessions = async () => {
    try {
      const res = await fetch('/api/auth/sessions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revokeAll: true }),
      });
      if (res.ok) {
        setSessions([]);
        // Log out user
        window.location.reload();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Timeline statuses definition
  const ORDER_STATUS_STEPS = [
    'PENDING',
    'CONFIRMED',
    'PACKED',
    'READY_TO_SHIP',
    'SHIPPED',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
  ];

  const getStatusStepIndex = (status: string) => {
    return ORDER_STATUS_STEPS.indexOf(status);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 font-sans min-h-[85vh]">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 shrink-0 bg-pure-white border border-border/60 p-6 space-y-2">
          <div className="border-b border-border/40 pb-4 mb-4 text-center md:text-left">
            <h2 className="font-serif text-lg font-bold text-charcoal-black truncate">
              Concierge Welcome
            </h2>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>

          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'overview'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Portal Overview</span>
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
            <span>Order History</span>
          </button>

          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'addresses'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Address Book</span>
          </button>

          <button
            onClick={() => setActiveTab('sessions')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'sessions'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Login Devices</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'settings'
                ? 'bg-royal-maroon text-pure-white'
                : 'text-charcoal-black hover:bg-muted'
            }`}
          >
            <UserCog className="w-4 h-4" />
            <span>Profile Settings</span>
          </button>
        </aside>

        {/* Tab Contents */}
        <main className="flex-1 bg-pure-white border border-border/60 p-6 md:p-8 w-full min-h-[500px]">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-2xl font-bold text-charcoal-black">
                  Welcome back, {user.profile?.firstName || 'Valued Client'}
                </h1>
                <p className="text-xs text-muted-foreground mt-1">
                  Manage your orders, referral rewards, and secure sessions from your dashboard.
                </p>
              </div>

              {/* Reward and wallet cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-heritage-ivory/50 border border-border/40 p-5 space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                    Available Wallet Balance
                  </p>
                  <p className="font-serif text-2xl font-bold text-palace-emerald">
                    ${user.walletBalance.toFixed(2)}
                  </p>
                </div>
                <div className="bg-heritage-ivory/50 border border-border/40 p-5 space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                    Loyalty Reward Points
                  </p>
                  <p className="font-serif text-2xl font-bold text-antique-gold">
                    {user.rewardPoints} Points
                  </p>
                </div>
                <div className="bg-heritage-ivory/50 border border-border/40 p-5 space-y-2 relative">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                    Private Referral Code
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-charcoal-black">
                      {user.referralCode}
                    </span>
                    <button
                      onClick={handleCopyReferral}
                      className="p-1 hover:bg-muted text-muted-foreground hover:text-charcoal-black"
                    >
                      {copiedCode ? <Check className="w-4 h-4 text-palace-emerald" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Referral details banner */}
              <div className="border border-antique-gold/20 bg-antique-gold/[0.03] p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="space-y-1.5 text-center sm:text-left">
                  <h4 className="font-serif text-sm font-bold uppercase tracking-wide text-charcoal-black">
                    Share AURA, Earn Credits
                  </h4>
                  <p className="text-xs text-muted-foreground max-w-md">
                    Invite friends to discover our luxury collection. They get early access perks, and you earn <span className="font-semibold text-palace-emerald">$10.00 wallet credits</span> and <span className="font-semibold text-antique-gold">50 reward points</span> upon their registration.
                  </p>
                </div>
                <button
                  onClick={handleCopyReferral}
                  className="px-4 py-2 bg-charcoal-black hover:bg-charcoal-black/90 text-pure-white text-[10px] uppercase tracking-widest font-semibold shrink-0"
                >
                  {copiedCode ? 'Copied Link' : 'Copy Invitation'}
                </button>
              </div>

              {/* Latest Order brief */}
              <div className="space-y-4">
                <h3 className="font-serif text-base font-bold text-charcoal-black border-b border-border/40 pb-2">
                  Recent Orders
                </h3>
                {initialOrders.length === 0 ? (
                  <p className="text-xs text-muted-foreground font-serif">
                    You have not placed any orders yet. Visit our collections to place your first order.
                  </p>
                ) : (
                  <div className="border border-border/60 p-4 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-semibold text-charcoal-black">Order #{initialOrders[0].orderNumber}</p>
                      <p className="text-muted-foreground mt-0.5">Placed on {new Date(initialOrders[0].createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="bg-royal-maroon/5 border border-royal-maroon/20 px-2 py-0.5 text-[9px] font-bold text-royal-maroon uppercase tracking-wide">
                        {initialOrders[0].status}
                      </span>
                      <p className="font-bold text-charcoal-black mt-1">${initialOrders[0].totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS LIST & SHIPMENT TIMELINE */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-bold text-charcoal-black">Order History</h1>
                <p className="text-xs text-muted-foreground mt-1">
                  View orders, download tax invoices, and track live shipping status.
                </p>
              </div>

              {initialOrders.length === 0 ? (
                <div className="text-center py-16 space-y-4 border border-border/40 bg-heritage-ivory/10">
                  <ShoppingBag className="w-12 h-12 text-muted-foreground/30 mx-auto" />
                  <p className="text-xs text-muted-foreground font-serif">You have no order history.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {initialOrders.map((order) => {
                    const isExpanded = expandedOrderId === order.id;
                    const statusIndex = getStatusStepIndex(order.status);

                    return (
                      <div key={order.id} className="border border-border/60">
                        {/* Order Header Brief */}
                        <div
                          onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                          className="bg-heritage-ivory/30 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-heritage-ivory/50 transition text-xs"
                        >
                          <div>
                            <p className="font-semibold text-charcoal-black">Order #{order.orderNumber}</p>
                            <div className="flex items-center space-x-2 text-muted-foreground mt-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 sm:ml-auto">
                            <div className="text-right">
                              <p className="text-[10px] text-muted-foreground">Grand Total</p>
                              <p className="font-bold text-charcoal-black">${order.totalAmount.toFixed(2)}</p>
                            </div>
                            <span className="bg-royal-maroon/5 border border-royal-maroon/25 text-royal-maroon px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide">
                              {order.status}
                            </span>
                          </div>
                        </div>

                        {/* Expanded details (Items & Shipment tracking timeline) */}
                        {isExpanded && (
                          <div className="p-6 border-t border-border/50 space-y-8 bg-pure-white text-xs">
                            {/* Product Items Table */}
                            <div className="space-y-4">
                              <h4 className="font-serif text-sm font-semibold text-charcoal-black border-b border-border/30 pb-2">
                                Ordered Items
                              </h4>
                              <div className="space-y-3">
                                {order.items.map((item: any) => {
                                  const img = item.product.images[0]?.url || '';
                                  return (
                                    <div key={item.id} className="flex justify-between items-center">
                                      <div className="flex items-center space-x-3">
                                        <img src={img} className="w-12 h-12 object-cover border border-border" alt="" />
                                        <div>
                                          <p className="font-semibold text-charcoal-black">{item.product.name}</p>
                                          {item.variant && <p className="text-[10px] text-muted-foreground">{item.variant.name}</p>}
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <p className="font-semibold text-charcoal-black">
                                          ${item.price.toFixed(2)} x {item.quantity}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Tracking Timeline Status */}
                            {order.shipment && (
                              <div className="space-y-6 pt-4 border-t border-border/30">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                  <h4 className="font-serif text-sm font-semibold text-charcoal-black">
                                    Insured Shipping Status
                                  </h4>
                                  <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-wider">
                                    Tracking ID: {order.shipment.trackingNumber} | Carrier: {order.shipment.carrier}
                                  </p>
                                </div>

                                {/* Step-by-Step progress line */}
                                <div className="relative pt-6 pb-2">
                                  <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-border -translate-y-1/2 hidden sm:block" />
                                  
                                  {/* Active progress line width */}
                                  {statusIndex >= 0 && (
                                    <div
                                      style={{ width: `${(statusIndex / (ORDER_STATUS_STEPS.length - 1)) * 100}%` }}
                                      className="absolute top-1/2 left-4 h-0.5 bg-royal-maroon -translate-y-1/2 hidden sm:block transition-all duration-500"
                                    />
                                  )}

                                  <div className="grid grid-cols-1 sm:grid-cols-7 gap-4 relative z-10 text-center text-[10px] uppercase tracking-wider font-semibold">
                                    {ORDER_STATUS_STEPS.map((step, idx) => {
                                      const isActive = statusIndex >= idx;
                                      const isCurrent = statusIndex === idx;

                                      return (
                                        <div key={step} className="flex sm:flex-col items-center sm:items-center space-x-3 sm:space-x-0">
                                          <div
                                            className={`w-7 h-7 rounded-full flex items-center justify-center border font-bold text-xs shrink-0 transition ${
                                              isActive
                                                ? 'bg-royal-maroon border-royal-maroon text-pure-white'
                                                : 'bg-pure-white border-border text-muted-foreground'
                                            } ${isCurrent ? 'ring-4 ring-royal-maroon/20 animate-pulse' : ''}`}
                                          >
                                            {isActive ? '✓' : idx + 1}
                                          </div>
                                          <span
                                            className={`mt-2 font-bold ${
                                              isCurrent
                                                ? 'text-royal-maroon'
                                                : isActive
                                                ? 'text-charcoal-black'
                                                : 'text-muted-foreground/60'
                                            }`}
                                          >
                                            {step.replace(/_/g, ' ')}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADDRESS BOOK CRUD */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-border/40 pb-4">
                <div>
                  <h1 className="font-serif text-2xl font-bold text-charcoal-black">Address Book</h1>
                  <p className="text-xs text-muted-foreground mt-1">
                    Manage default shipping coordinates and billing destinations.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="px-4 py-2 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white text-[10px] uppercase tracking-widest font-semibold"
                >
                  {showAddressForm ? 'Close Form' : 'Add New'}
                </button>
              </div>

              {/* Address List */}
              {!showAddressForm && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                  {addresses.length === 0 ? (
                    <p className="text-xs text-muted-foreground font-serif lg:col-span-2">
                      No addresses saved yet. Click "Add New" to build your coordinate registry.
                    </p>
                  ) : (
                    addresses.map((addr) => (
                      <div key={addr.id} className="border border-border/60 p-5 flex flex-col justify-between space-y-4 bg-heritage-ivory/10">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase tracking-wider text-royal-maroon">
                              {addr.name}
                            </span>
                            {addr.isDefault && (
                              <span className="bg-palace-emerald/5 border border-palace-emerald/25 px-1.5 py-0.5 text-[9px] font-bold text-palace-emerald uppercase rounded-sm">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="font-semibold text-charcoal-black text-sm">
                            {addr.firstName} {addr.lastName}
                          </p>
                          <p className="text-muted-foreground text-xs leading-relaxed">
                            {addr.street}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                          </p>
                          <p className="text-muted-foreground text-xs">Phone: {addr.phone}</p>
                        </div>
                        <div className="flex justify-end pt-3 border-t border-border/30">
                          <button
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-xs text-muted-foreground hover:text-royal-maroon flex items-center space-x-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Create Address Form */}
              {showAddressForm && (
                <form onSubmit={handleCreateAddress} className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Label</label>
                      <input
                        type="text"
                        value={newAddress.name}
                        onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Phone</label>
                      <input
                        type="text"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">First Name</label>
                      <input
                        type="text"
                        value={newAddress.firstName}
                        onChange={(e) => setNewAddress({ ...newAddress, firstName: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">Last Name</label>
                      <input
                        type="text"
                        value={newAddress.lastName}
                        onChange={(e) => setNewAddress({ ...newAddress, lastName: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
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
                      className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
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
                        className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">State</label>
                      <input
                        type="text"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-charcoal-black">ZIP Code</label>
                      <input
                        type="text"
                        value={newAddress.postalCode}
                        onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                        className="w-full border border-border px-3 py-2 text-xs focus:outline-none focus:border-royal-maroon"
                        required
                      />
                    </div>
                  </div>
                  <div className="pt-4 flex space-x-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-royal-maroon text-pure-white text-xs uppercase tracking-widest font-semibold"
                    >
                      Save Coordinates
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-6 py-2.5 border border-border text-xs uppercase tracking-widest font-semibold text-muted-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 4: LOGIN HISTORY / SESSIONS */}
          {activeTab === 'sessions' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-2xl font-bold text-charcoal-black">Device Sessions</h1>
                <p className="text-xs text-muted-foreground mt-1">
                  Manage active connections, devices, and remote security tokens.
                </p>
              </div>

              {/* Sessions list */}
              <div className="space-y-4">
                {sessions.map((s) => (
                  <div key={s.id} className="border border-border/60 p-4 flex justify-between items-center text-xs">
                    <div className="space-y-1">
                      <p className="font-semibold text-charcoal-black">IP Address: {s.ipAddress || 'Unknown'}</p>
                      <p className="text-muted-foreground leading-relaxed truncate max-w-sm lg:max-w-md">
                        Device / OS: {s.userAgent || 'Unknown'}
                      </p>
                      <p className="text-muted-foreground font-light text-[10px]">
                        Session logged: {new Date(s.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRevokeSession(s.id)}
                      className="px-3 py-1.5 border border-border text-[10px] uppercase font-bold text-muted-foreground hover:text-royal-maroon hover:border-royal-maroon transition"
                    >
                      Revoke
                    </button>
                  </div>
                ))}
              </div>

              {/* Global logout button */}
              <div className="border border-royal-maroon/20 bg-royal-maroon/[0.02] p-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-semibold text-charcoal-black text-xs uppercase tracking-wider flex items-center space-x-1.5">
                    <ShieldAlert className="w-4 h-4 text-royal-maroon" />
                    <span>Brute Force Session Defense</span>
                  </h4>
                  <p className="text-muted-foreground text-[10px] max-w-lg">
                    If you suspect account compromise or wish to force logs out across all tablets, phones, and computers, select this option.
                  </p>
                </div>
                <button
                  onClick={handleRevokeAllSessions}
                  className="px-4 py-2.5 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white text-[10px] uppercase tracking-widest font-semibold transition shrink-0"
                >
                  Revoke All Sessions
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-2xl font-bold text-charcoal-black">Profile Concierge</h1>
                <p className="text-xs text-muted-foreground mt-1">
                  Configure personal details, name mappings, and styling numbers.
                </p>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-5 max-w-xl">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-black">First Name</label>
                    <input
                      type="text"
                      value={profileData.firstName}
                      onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                      className="w-full border border-border px-3 py-2 text-sm focus:outline-none focus:border-royal-maroon"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-black">Last Name</label>
                    <input
                      type="text"
                      value={profileData.lastName}
                      onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                      className="w-full border border-border px-3 py-2 text-sm focus:outline-none focus:border-royal-maroon"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider font-semibold text-charcoal-black">Phone Number</label>
                  <input
                    type="text"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    className="w-full border border-border px-3 py-2 text-sm focus:outline-none focus:border-royal-maroon"
                    required
                  />
                </div>

                {profileMessage && (
                  <p className="text-xs font-semibold text-royal-maroon">{profileMessage}</p>
                )}

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-royal-maroon hover:bg-royal-maroon/95 text-pure-white font-serif tracking-widest text-xs uppercase font-semibold transition"
                >
                  Save Profile Settings
                </button>
              </form>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
