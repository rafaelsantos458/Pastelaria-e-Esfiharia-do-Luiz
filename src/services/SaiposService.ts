/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Category, Order, OrderStatus } from '../types';

// Mock categories matching Saipos structure
export const MOCK_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Combos do Luiz', icon: 'Sparkles' },
  { id: 'cat-2', name: 'Pastéis Especiais (40cm)', icon: 'ChefHat' },
  { id: 'cat-3', name: 'Esfihas Salgadas', icon: 'Pizza' },
  { id: 'cat-4', name: 'Esfihas Doces', icon: 'IceCream' },
  { id: 'cat-5', name: 'Bebidas Geladas', icon: 'CupSoda' },
];

// Mock products mirroring a highly polished pastel & esfiha menu
export const MOCK_PRODUCTS: Product[] = [
  // Combos
  {
    id: 'prod-combo-1',
    name: 'Combo Luiz Supremo',
    description: '1 Super Pastel de Carne com Queijo (40cm) bem recheado, 2 Esfihas Salgadas (sabores à escolha) e 1 Copo de Caldo de Cana Gelado 500ml moído na hora ou Refrigerante em lata.',
    price: 32.90,
    category: 'cat-1',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=600',
    popular: true,
    variations: [
      { id: 'var-c1', name: 'Com Caldo de Cana Gelado 500ml', priceDelta: 0 },
      { id: 'var-c2', name: 'Com Refrigerante Lata 350ml', priceDelta: 0 },
      { id: 'var-c3', name: 'Com Caldo de Cana com Limão', priceDelta: 1.50 }
    ],
    additions: [
      { id: 'add-cheddar', name: 'Cheddar cremoso extra', price: 4.00 },
      { id: 'add-bacon', name: 'Bacon bem picadinho', price: 5.00 },
      { id: 'add-smash', name: 'Dobro de Recheio de Carne', price: 6.50 }
    ]
  },
  {
    id: 'prod-combo-2',
    name: 'Party Combo Esfihas do Luiz',
    description: '6 Esfihas salgadas artesanais assadas na hora quentinhas com massa ultra leve e macia, mais 1 Refrigerante Coca-Cola de 2 Litros bem gelado pra galera!',
    price: 39.90,
    category: 'cat-1',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600',
    variations: [
      { id: 'var-k1', name: 'Refrigerante Guaraná Antarctica 2L', priceDelta: 0 },
      { id: 'var-k2', name: 'Refrigerante Coca-Cola 2L', priceDelta: 3.50 }
    ]
  },

  // Pastéis
  {
    id: 'prod-burger-1',
    name: 'Pastel de Carne com Queijo de Chapa',
    description: 'O campeão de vendas. Massa crocante de 40cm sequinha, recheada com carne moída de primeira refogada e temperada na chapa e queijo muçarela derretido super elástico.',
    price: 18.90,
    category: 'cat-2',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=600',
    popular: true,
    variations: [
      { id: 'var-b1-1', name: 'Massa Tradicional de Feira', priceDelta: 0 },
      { id: 'var-b1-2', name: 'Massa Especial com Ervas Finas', priceDelta: 1.50 }
    ],
    additions: [
      { id: 'add-b1-1', name: 'Ovo cozido picado', price: 2.50 },
      { id: 'add-b1-2', name: 'Catupiry Original extra', price: 4.50 }
    ]
  },
  {
    id: 'prod-burger-2',
    name: 'Pastel Frango com Quatro Queijos',
    description: 'Massa gigante crocante recheada com peito de frango desfiado temperado com especiarias e um blend cremoso de quatro queijos (muçarela, provolone, parmesão e catupiry original).',
    price: 21.90,
    category: 'cat-2',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=600',
    additions: [
      { id: 'add-b2-1', name: 'Azeitonas fatiadas extras', price: 1.50 },
      { id: 'add-b2-2', name: 'Requeijão Cremoso extra', price: 4.00 }
    ]
  },
  {
    id: 'prod-burger-3',
    name: 'Pastel de Pizza Gigante',
    description: 'Sabor clássico de pizza na nossa massa crocante de feira: presunto fatiado, queijo muçarela derretido com tomates frescos e orégano chileno aromático.',
    price: 16.90,
    category: 'cat-2',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&q=80&w=600'
  },

  // Esfihas Salgadas
  {
    id: 'prod-side-1',
    name: 'Esfiha Aberta de Carne Especial',
    description: 'Esfiha aberta assada no forno de pedra na hora com massa artesanal macia e recheio suculento de carne moída finamente temperada com sumo de limão e especiarias.',
    price: 6.90,
    category: 'cat-3',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600',
    popular: true,
    additions: [
      { id: 'add-s1-1', name: 'Catupiry original por cima', price: 1.50 },
      { id: 'add-s1-2', name: 'Pimenta calabresa moída', price: 0.50 }
    ]
  },
  {
    id: 'prod-side-2',
    name: 'Esfiha de Queijo com Alho-Poró',
    description: 'Massa super fofinha da casa com bastante muçarela derretida e rodelas bem finas de alho-poró temperadas e salteadas.',
    price: 7.50,
    category: 'cat-3',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'prod-side-3',
    name: 'Esfiha Aberta de Calabresa do Luiz',
    description: 'Tradicional esfiha recheada com linguiça calabresa moída defumada, temperada com toque de cebola e assada até dourar.',
    price: 6.90,
    category: 'cat-3',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600'
  },

  // Esfihas Doces
  {
    id: 'prod-des-1',
    name: 'Esfiha de Nutella com Morango',
    description: 'Massa doce assada no capricho com uma camada generosa de Nutella original cremosa e fatias de morango fresco selecionado por cima.',
    price: 11.90,
    category: 'cat-4',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=600',
    popular: true
  },
  {
    id: 'prod-des-2',
    name: 'Esfiha de Doce de Leite com Coco',
    description: 'Massa de esfiha doce assada douradinha, recheada com o maravilhoso doce de leite Viçosa e finalizada com flocos de coco fatiado.',
    price: 9.90,
    category: 'cat-4',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=600'
  },

  // Bebidas
  {
    id: 'prod-bev-1',
    name: 'Refrigerante Lata 350ml',
    description: 'Gelado na temperatura ideal para limpar o paladar após aquela fritura crocante.',
    price: 6.00,
    category: 'cat-5',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=600',
    variations: [
      { id: 'var-b-1', name: 'Coca-Cola Zero', priceDelta: 0 },
      { id: 'var-b-2', name: 'Coca-Cola Original', priceDelta: 0 },
      { id: 'var-b-3', name: 'Guaraná Antarctica', priceDelta: 0 },
      { id: 'var-b-4', name: 'Fanta Laranja', priceDelta: 0 }
    ]
  },
  {
    id: 'prod-bev-2',
    name: 'Caldo de Cana de Primeira 500ml',
    description: 'Moído na hora direto do colmo da cana-de-açúcar. A combinação perfeita e histórica para acompanhar seu pastel gigante predileto.',
    price: 8.50,
    category: 'cat-5',
    image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'prod-bev-3',
    name: 'Água Mineral 500ml',
    description: 'Garrafa pet fresca, simples e pura.',
    price: 4.00,
    category: 'cat-5',
    image: 'https://images.unsplash.com/photo-1608885898957-a599fb16ec3d?auto=format&fit=crop&q=80&w=600',
    variations: [
      { id: 'var-w1', name: 'Sem gás', priceDelta: 0 },
      { id: 'var-w2', name: 'Com gás e limão', priceDelta: 0.80 }
    ]
  }
];

// LocalStorage Keys
const ONLINE_STATUS_KEY = 'saipos_api_online_status';
const ORDERS_STORAGE_KEY = 'saipos_contingency_orders';

export class SaiposService {
  /**
   * Checks if the Saipos API simulated integration is currently ONLINE or OFFLINE (contingency trigger).
   */
  static isApiOnline(): boolean {
    const status = localStorage.getItem(ONLINE_STATUS_KEY);
    // Defaults to online first
    return status !== 'offline';
  }

  /**
   * Toggle the Saipos API network simulated status.
   */
  static setApiOnline(online: boolean): void {
    localStorage.setItem(ONLINE_STATUS_KEY, online ? 'online' : 'offline');
    
    // If we transition to online, trigger automatic sync of offline orders in background
    if (online) {
      this.syncPendingOrders();
    }
  }

  /**
   * Fetches category listing. Responsive & works even offline because of contingency local state.
   */
  static async listarCategorias(): Promise<Category[]> {
    // In a production setup, if isApiOnline() is false we would bypass the actual server call completely and return local cached data immediately.
    return MOCK_CATEGORIES;
  }

  /**
   * Fetches product listing.
   */
  static async listarProdutos(): Promise<Product[]> {
    return MOCK_PRODUCTS;
  }

  /**
   * Creates an order.
   * If online, registers directly.
   * If offline, queues the order locally and marks it as unsynced (Contingency!).
   */
  static async criarPedido(orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'syncedToSaipos'>): Promise<Order> {
    const isOnline = this.isApiOnline();
    
    const newOrder: Order = {
      ...orderData,
      id: `PED-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: 'received',
      syncedToSaipos: isOnline,
    };

    // Save to our list of orders
    const existingOrders = this.getAllOrders();
    existingOrders.unshift(newOrder);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(existingOrders));

    // Simulated callback
    if (!isOnline) {
      console.warn(`[Saipos Contingency] Saipos API is OFFLINE. Order ${newOrder.id} successfully saved to local contingency storage. Will synchronize when online.`);
    } else {
      console.log(`[Saipos API] Order ${newOrder.id} successfully created and synchronized with Saipos servers.`);
    }

    return newOrder;
  }

  /**
   * Retrieve order details.
   */
  static async consultarPedido(orderId: string): Promise<Order | null> {
    const orders = this.getAllOrders();
    return orders.find(o => o.id === orderId) || null;
  }

  /**
   * Updates an order's status. Handles sync properly.
   */
  static async atualizarStatus(orderId: string, status: OrderStatus): Promise<Order | null> {
    const orders = this.getAllOrders();
    const index = orders.findIndex(o => o.id === orderId);
    
    if (index !== -1) {
      orders[index].status = status;
      // If we are online, make sure synced is checked
      if (this.isApiOnline()) {
        orders[index].syncedToSaipos = true;
      }
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
      return orders[index];
    }
    return null;
  }

  /**
   * Return all orders stored locally.
   */
  static getAllOrders(): Order[] {
    const stored = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }

  /**
   * Scan and sync all orders that were registered during the contingency/offline period.
   */
  static syncPendingOrders(): { syncedCount: number; orders: string[] } {
    const orders = this.getAllOrders();
    const unsyncedOrders = orders.filter(o => !o.syncedToSaipos);
    
    if (unsyncedOrders.length === 0) {
      return { syncedCount: 0, orders: [] };
    }

    const updatedOrders = orders.map(order => {
      if (!order.syncedToSaipos) {
        return {
          ...order,
          syncedToSaipos: true
        };
      }
      return order;
    });

    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    console.log(`[Saipos Sync] Synchronized ${unsyncedOrders.length} pending offline orders to the main Saipos server API!`, unsyncedOrders.map(o => o.id));
    
    return {
      syncedCount: unsyncedOrders.length,
      orders: unsyncedOrders.map(o => o.id)
    };
  }
}
