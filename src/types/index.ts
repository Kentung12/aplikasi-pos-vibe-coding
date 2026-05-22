export type Role = 'admin' | 'kasir';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  cost: number;
  stock: number;
  unit: string;
  image?: string;
  isAvailable: boolean;
  isBestSeller: boolean;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  note?: string;
}

export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer Bank' | 'E-Wallet' | 'Debit/Kredit';

export interface Transaction {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  change: number;
  cashierName: string;
  status: 'Lunas' | 'Pending' | 'Batal';
}

export interface StoreSettings {
  name: string;
  address: string;
  whatsapp: string;
  taxRate: number; // percentage
}
