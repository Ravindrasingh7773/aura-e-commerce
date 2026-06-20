import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ICartItem {
  id: string; // CartItem ID (DB UUID or temporary client timestamp)
  productId: string;
  variantId?: string | null;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    discountPrice?: number | null;
    sku: string;
    images: { url: string }[];
  };
  variant?: {
    id: string;
    name: string;
    sku: string;
    price?: number | null;
    inventoryCount: number;
  } | null;
}

interface ICartState {
  cartItems: ICartItem[];
  isDrawerOpen: boolean;
  isLoading: boolean;
  setDrawerOpen: (open: boolean) => void;
  fetchCart: (isLoggedIn: boolean) => Promise<void>;
  addItem: (
    isLoggedIn: boolean,
    params: {
      productId: string;
      variantId?: string | null;
      quantity: number;
      product: any;
      variant?: any;
    }
  ) => Promise<string | null>; // Returns error message if any
  updateQuantity: (
    isLoggedIn: boolean,
    id: string, // CartItem ID for users, Product ID (or combo) for guests
    quantity: number
  ) => Promise<string | null>;
  removeItem: (
    isLoggedIn: boolean,
    id: string // CartItem ID for users, Product ID for guests
  ) => Promise<void>;
  clearCart: (isLoggedIn: boolean) => Promise<void>;
  syncLocalCartToServer: () => Promise<void>;
}

export const useCartStore = create<ICartState>()(
  persist(
    (set, get) => ({
      cartItems: [],
      isDrawerOpen: false,
      isLoading: false,

      setDrawerOpen: (open) => set({ isDrawerOpen: open }),

      fetchCart: async (isLoggedIn) => {
        if (!isLoggedIn) return;
        set({ isLoading: true });
        try {
          const res = await fetch('/api/cart');
          if (res.ok) {
            const data = await res.json();
            set({ cartItems: data.cartItems });
          }
        } catch (err) {
          console.error('Error fetching cart:', err);
        } finally {
          set({ isLoading: false });
        }
      },

      addItem: async (isLoggedIn, { productId, variantId, quantity, product, variant }) => {
        if (isLoggedIn) {
          set({ isLoading: true });
          try {
            const res = await fetch('/api/cart', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ productId, variantId, quantity }),
            });
            if (res.ok) {
              await get().fetchCart(true);
              return null;
            } else {
              const data = await res.json();
              return data.message || 'Failed to add item to cart';
            }
          } catch (err) {
            console.error(err);
            return 'An error occurred';
          } finally {
            set({ isLoading: false });
          }
        } else {
          // Guest Cart Handling
          const items = [...get().cartItems];
          const existing = items.find(
            (i) => i.productId === productId && i.variantId === variantId
          );

          if (existing) {
            const maxStock = variant ? variant.inventoryCount : 99;
            const newQty = existing.quantity + quantity;
            if (newQty > maxStock) {
              return `Only ${maxStock} items available in stock.`;
            }
            existing.quantity = newQty;
          } else {
            items.push({
              id: `guest-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              productId,
              variantId: variantId || null,
              quantity,
              product,
              variant,
            });
          }
          set({ cartItems: items });
          return null;
        }
      },

      updateQuantity: async (isLoggedIn, id, quantity) => {
        if (isLoggedIn) {
          set({ isLoading: true });
          try {
            const res = await fetch('/api/cart', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ cartItemId: id, quantity }),
            });
            if (res.ok) {
              await get().fetchCart(true);
              return null;
            } else {
              const data = await res.json();
              return data.message || 'Failed to update quantity';
            }
          } catch (err) {
            console.error(err);
            return 'An error occurred';
          } finally {
            set({ isLoading: false });
          }
        } else {
          // Guest Cart Update
          const items = get().cartItems.map((item) => {
            if (item.id === id) {
              const maxStock = item.variant ? item.variant.inventoryCount : 99;
              return { ...item, quantity: Math.min(maxStock, Math.max(1, quantity)) };
            }
            return item;
          });
          set({ cartItems: items });
          return null;
        }
      },

      removeItem: async (isLoggedIn, id) => {
        if (isLoggedIn) {
          set({ isLoading: true });
          try {
            await fetch(`/api/cart?cartItemId=${id}`, {
              method: 'DELETE',
            });
            await get().fetchCart(true);
          } catch (err) {
            console.error(err);
          } finally {
            set({ isLoading: false });
          }
        } else {
          // Guest Cart Remove
          set({ cartItems: get().cartItems.filter((item) => item.id !== id) });
        }
      },

      clearCart: async (isLoggedIn) => {
        if (isLoggedIn) {
          set({ isLoading: true });
          try {
            await fetch('/api/cart?clearAll=true', {
              method: 'DELETE',
            });
            set({ cartItems: [] });
          } catch (err) {
            console.error(err);
          } finally {
            set({ isLoading: false });
          }
        } else {
          set({ cartItems: [] });
        }
      },

      syncLocalCartToServer: async () => {
        const localItems = get().cartItems.filter((item) => item.id.startsWith('guest-'));
        if (localItems.length === 0) return;

        set({ isLoading: true });
        try {
          for (const item of localItems) {
            await fetch('/api/cart', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                productId: item.productId,
                variantId: item.variantId,
                quantity: item.quantity,
              }),
            });
          }
          // After successfully syncing items, clear guest state and fetch server state
          set({ cartItems: [] });
          await get().fetchCart(true);
        } catch (err) {
          console.error('Error syncing local cart to server:', err);
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'aura-shopping-cart',
      partialize: (state) => ({
        cartItems: state.cartItems.filter((item) => item.id.startsWith('guest-')),
      }), // Persist ONLY guest cart items
    }
  )
);
