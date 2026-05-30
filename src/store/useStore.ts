import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User,
  Product,
  CartItem,
  Transaction,
  StoreSettings,
  PaymentMethod,
} from '../types';
import { initialSettings, } from '../data/mockData';

interface AppState {
  // Auth
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;

  // Inventory & Products
  products: Product[];
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // POS Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;

  // Transactions
  transactions: Transaction[];
  setTransactions: (transactions: Transaction[]) => void;
  addTransaction: (transaction: Transaction) => void;
  checkout: (
    paymentMethod: PaymentMethod,
    amountReceived: number,
    cashierName: string
  ) => Transaction;

  // Settings
  settings: StoreSettings;
  updateSettings: (settings: Partial<StoreSettings>) => void;

  // Theme
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      currentUser: null,

      login: (user: User) => {
      set({ currentUser: user });

      },

      logout: () => set({ currentUser: null }),

      // Products
      products: [],

      setProducts: (products) => set({ products }),

      addProduct: (product) =>
        set((state) => ({
          products: [...state.products, product],
        })),

      updateProduct: (id, updatedFields) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id
              ? {
                  ...p,
                  ...updatedFields,
                  updatedAt: new Date().toISOString(),
                }
              : p
          ),
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),

      // Cart
      cart: [],

      addToCart: (product, quantity = 1) =>
        set((state) => {
          const existing = state.cart.find(
            (item) => item.product.id === product.id
          );

          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.product.id === product.id
                  ? {
                      ...item,
                      quantity: item.quantity + quantity,
                    }
                  : item
              ),
            };
          }

          return {
            cart: [...state.cart, { product, quantity }],
          };
        }),

      removeFromCart: (productId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.product.id !== productId),
        })),

      updateCartQuantity: (productId, quantity) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
        })),

      clearCart: () => set({ cart: [] }),

      // Transactions
      transactions: [],

      setTransactions: (transactions) => set({ transactions }),

      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [transaction, ...state.transactions],
        })),

      checkout: (paymentMethod, amountReceived, cashierName) => {
        const { cart, settings, products } = get();

        const subtotal = cart.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        );

        const discount = 0;
        const tax = (subtotal - discount) * (settings.taxRate / 100);
        const total = subtotal - discount + tax;
        const change = amountReceived >= total ? amountReceived - total : 0;

        const newTransaction: Transaction = {
          id: `TRX-${Date.now()}`,
          date: new Date().toISOString(),
          items: [...cart],
          subtotal,
          discount,
          tax,
          total,
          paymentMethod,
          amountReceived,
          change,
          cashierName,
          status: 'Lunas',
        };

        const updatedProducts = products.map((p) => {
          const cartItem = cart.find((c) => c.product.id === p.id);

          if (cartItem) {
            return {
              ...p,
              stock: p.stock - cartItem.quantity,
            };
          }

          return p;
        });

        set((state) => ({
          transactions: [newTransaction, ...state.transactions],
          cart: [],
          products: updatedProducts,
        }));

        return newTransaction;
      },

      // Settings
      settings: initialSettings,

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: {
            ...state.settings,
            ...newSettings,
          },
        })),

      // Theme
      isDarkMode: false,

      toggleDarkMode: () =>
        set((state) => ({
          isDarkMode: !state.isDarkMode,
        })),
    }),
    {
      name: 'ayam-penyet-pos-storage',

      partialize: (state) => ({
        currentUser: state.currentUser,
        settings: state.settings,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);