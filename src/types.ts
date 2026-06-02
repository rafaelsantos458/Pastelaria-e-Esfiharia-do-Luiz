/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ProductAddition {
  id: string;
  name: string;
  price: number;
}

export interface ProductVariation {
  id: string;
  name: string;
  priceDelta: number; // added to base price
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  variations?: ProductVariation[];
  additions?: ProductAddition[];
  popular?: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name
}

export interface RestaurantUnit {
  id: string;
  name: string;
  address: string;
  distance: number; // in km
  isOpen: boolean;
  hours: string;
  phone: string;
}

export interface CartItem {
  id: string; // unique cart entry ID (item.id + variation.id + additions.ids)
  productId: string;
  name: string;
  basePrice: number;
  variation?: ProductVariation;
  additions: ProductAddition[];
  quantity: number;
  notes?: string;
  image: string;
}

export type OrderStatus = 'received' | 'preparing' | 'dispatched' | 'completed';

export interface Order {
  id: string;
  customerName: string;
  whatsapp: string;
  serviceType: 'pickup' | 'delivery';
  address?: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    reference?: string;
  };
  unitId: string;
  items: CartItem[];
  paymentMethod: 'pix' | 'card' | 'cash';
  paymentDetails?: {
    changeFor?: number;
  };
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  syncedToSaipos: boolean;
}

export interface BrandTheme {
  id: string;
  name: string;
  primaryColor: string; // e.g. #DA291C (McDonald's Red)
  secondaryColor: string; // e.g. #FFC72C (McDonald's Gold)
  accentColor: string; // e.g. charcoal/dark
  logoSymbol: string; // Emoji or visual representation
  logoUrl?: string; // Optional custom logo image URL
}
