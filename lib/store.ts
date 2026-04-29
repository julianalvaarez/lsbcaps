import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
  maxStock: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string, size: string) => void;
  updateQuantity: (id: string, size: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const items = get().items;
        const existingItem = items.find((i) => i.id === item.id && i.size === item.size);
        const itemMaxStock = item.maxStock ?? 999;
        if (existingItem) {
          const newQuantity = Math.min(existingItem.quantity + item.quantity, itemMaxStock);
          set({
            items: items.map((i) =>
              i.id === item.id && i.size === item.size
                ? { ...i, quantity: newQuantity }
                : i
            ),
          });
        } else {
          set({ items: [...items, { ...item, maxStock: itemMaxStock, quantity: Math.min(item.quantity, itemMaxStock) }] });
        }
      },
      removeItem: (id, size) => {
        set({
          items: get().items.filter((i) => !(i.id === id && i.size === size)),
        });
      },
      updateQuantity: (id, size, quantity) => {
        set({
          items: get().items.map((i) =>
            i.id === id && i.size === size 
              ? { ...i, quantity: Math.min(Math.max(1, quantity), i.maxStock ?? 999) } 
              : i
          ),
        });
      },
      clearCart: () => set({ items: [] }),
      total: () => {
        return get().items.reduce((acc, item) => acc + item.price * item.quantity, 0);
      },
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
    }),
    {
      name: 'cart-storage',
    }
  )
);
