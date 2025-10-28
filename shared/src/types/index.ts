/**
 * Shared TypeScript types and interfaces for Angular-React MFE
 */

// User-related types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token?: string;
}

// Navigation types
export interface NavigationEvent {
  path: string;
  source: 'angular' | 'react';
  params?: Record<string, any>;
  timestamp: number;
}

// Event bus types
export interface EventPayload<T = any> {
  type: string;
  data: T;
  timestamp: number;
  source: 'angular' | 'react';
}

export interface EventSubscription {
  unsubscribe: () => void;
}

export type EventCallback<T = any> = (payload: EventPayload<T>) => void;

// State bridge types
export interface StateBridgeConfig {
  enableLogging?: boolean;
  debounceTime?: number;
}

export interface StateUpdate<T = any> {
  key: string;
  value: T;
  source: 'angular' | 'react';
  timestamp: number;
}

// Product example for demo
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  inStock: boolean;
}

// Cart example for demo
export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}
