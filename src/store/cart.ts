import { create } from "zustand";
import { Product, ProductColor } from "@/data/products";

export interface CartItem {
  product: Product;
  color: ProductColor;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product, color: ProductColor, quantity?: number) => void;
  removeItem: (productId: string, colorValue: string) => void;
  updateQuantity: (productId: string, colorValue: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isOpen: false,

  addItem: (product, color, quantity = 1) => {
    const items = get().items;
    const existingIndex = items.findIndex(
      (item) => item.product.id === product.id && item.color.value === color.value
    );

    if (existingIndex > -1) {
      const newItems = [...items];
      newItems[existingIndex].quantity += quantity;
      set({ items: newItems });
    } else {
      set({ items: [...items, { product, color, quantity }] });
    }
  },

  removeItem: (productId, colorValue) => {
    set({
      items: get().items.filter(
        (item) => !(item.product.id === productId && item.color.value === colorValue)
      ),
    });
  },

  updateQuantity: (productId, colorValue, quantity) => {
    const items = get().items;
    const index = items.findIndex(
      (item) => item.product.id === productId && item.color.value === colorValue
    );

    if (index > -1) {
      const newItems = [...items];
      newItems[index].quantity = Math.max(0, quantity);
      if (newItems[index].quantity === 0) {
        newItems.splice(index, 1);
      }
      set({ items: newItems });
    }
  },

  clearCart: () => set({ items: [] }),
  toggleCart: () => set({ isOpen: !get().isOpen }),
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),

  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  },
}));
