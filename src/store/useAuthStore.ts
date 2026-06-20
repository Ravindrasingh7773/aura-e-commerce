import { create } from 'zustand';
import { useCartStore } from './useCartStore';

export interface IUser {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
  firstName?: string;
  lastName?: string;
  walletBalance: number;
  rewardPoints: number;
  referralCode: string;
}

interface IAuthState {
  user: IUser | null;
  isLoggedIn: boolean;
  checkedAuth: boolean;
  isLoading: boolean;
  checkAuth: () => Promise<void>;
  login: (user: IUser) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<IAuthState>((set) => ({
  user: null,
  isLoggedIn: false,
  checkedAuth: false,
  isLoading: false,

  checkAuth: async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          set({ user: data.user, isLoggedIn: true });
          // Fetch server cart and sync any guest items
          await useCartStore.getState().syncLocalCartToServer();
        } else {
          set({ user: null, isLoggedIn: false });
        }
      }
    } catch (err) {
      console.error('Check auth error:', err);
      set({ user: null, isLoggedIn: false });
    } finally {
      set({ checkedAuth: true });
    }
  },

  login: (user) => {
    set({ user, isLoggedIn: true, checkedAuth: true });
    // Sync guest cart items to user database cart upon login
    useCartStore.getState().syncLocalCartToServer();
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      set({ user: null, isLoggedIn: false });
      // Reset cart store to default guest settings
      useCartStore.getState().clearCart(false);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      set({ isLoading: false });
    }
  },
}));
