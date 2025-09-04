export interface Product {
  id: number;
  name: string;
  price: number;
  created_at?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface SaleItem {
  sale_id: number;
  product_id: number;
  quantity: number;
  price: number;
  product_name?: string;
}

export interface Sale {
  id: number;
  total: number;
  created_at: string;
  username?: string;
  items?: SaleItem[];
}

export interface DailyReport {
  sales: Sale[];
  dailyTotal: number;
  date: string;
}

export interface CheckoutRequest {
  items: Array<{
    product_id: number;
    quantity: number;
    price: number;
  }>;
}

export interface CheckoutResponse {
  saleId: number;
  total: number;
  created_at: string;
}

export interface User {
  id: number;
  username: string;
  role: "admin" | "user";
  created_at?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  role?: "admin" | "user";
}
