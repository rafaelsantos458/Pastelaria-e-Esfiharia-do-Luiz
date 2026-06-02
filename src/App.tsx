/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrandTheme, RestaurantUnit, CartItem, Order, Category, Product } from './types';
import { THEME_PRESETS, IdentityThemePicker } from './components/IdentityThemePicker';
import { UnitSelector, INITIAL_UNITS } from './components/UnitSelector';
import { MenuCatalog } from './components/MenuCatalog';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutForm } from './components/CheckoutForm';
import { OrderTracker } from './components/OrderTracker';
import { SaiposService } from './services/SaiposService';

import {
  Wifi,
  WifiOff,
  ShoppingBag,
  ArrowLeft,
  RefreshCw,
  Globe,
  MapPin,
  ClipboardCheck,
  CheckCircle,
  Smartphone,
  Sparkles,
  Search,
  BookOpen,
  Info
} from 'lucide-react';

export default function App() {
  // Application State - Start directly at the Catalog/Menu
  const [activeScreen, setActiveScreen] = useState<'unit' | 'catalog' | 'cart' | 'checkout' | 'tracking'>('catalog');
  const [brandTheme, setBrandTheme] = useState<BrandTheme>(THEME_PRESETS[0]);
  const [selectedUnit, setSelectedUnit] = useState<RestaurantUnit | undefined>(INITIAL_UNITS[0]);
  const [serviceType, setServiceType] = useState<'pickup' | 'delivery'>('pickup');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | undefined>(undefined);

  // Sync / Network state
  const [isApiOnline, setIsApiOnline] = useState<boolean>(true);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);
  const [syncHistory, setSyncHistory] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Catalog data loaded
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Cart Coupon State persisted for fluidity
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);

  // Load catalog items & check sync queue on startup
  useEffect(() => {
    const loadData = async () => {
      const cats = await SaiposService.listarCategorias();
      const prods = await SaiposService.listarProdutos();
      setCategories(cats);
      setProducts(prods);
      updateSyncStats();
    };
    loadData();
  }, []);

  // Update synchronization stats
  const updateSyncStats = () => {
    const all = SaiposService.getAllOrders();
    const unsynced = all.filter(o => !o.syncedToSaipos);
    setPendingSyncCount(unsynced.length);
  };

  // Toggle Network Online/Offline state
  const handleToggleNetwork = (online: boolean) => {
    SaiposService.setApiOnline(online);
    setIsApiOnline(online);
    
    if (online) {
      triggerSyncSequence();
    }
    updateSyncStats();
  };

  // Execute manual or automatic sync sequence
  const triggerSyncSequence = () => {
    if (!isApiOnline) return;
    setIsSyncing(true);
    
    setTimeout(() => {
      const res = SaiposService.syncPendingOrders();
      if (res.syncedCount > 0) {
        setSyncHistory(prev => [...res.orders, ...prev]);
        
        // If we are currently viewing the active order and it's part of synced, refresh it
        if (activeOrder && res.orders.includes(activeOrder.id)) {
          SaiposService.consultarPedido(activeOrder.id).then(refreshed => {
            if (refreshed) {
              setActiveOrder(refreshed);
            }
          });
        }
      }
      setIsSyncing(false);
      updateSyncStats();
    }, 1500);
  };

  // Handle choosing a restaurant unit
  const handleSelectUnit = (unit: RestaurantUnit, sType: 'pickup' | 'delivery') => {
    setSelectedUnit(unit);
    setServiceType(sType);
    setActiveScreen('catalog');
  };

  // Add customized item to the cart
  const handleAddToCart = (item: Omit<CartItem, 'id'>) => {
    const cartId = `cart-${item.productId}-${item.variation?.id || 'none'}-${item.additions.map(a => a.id).sort().join('-')}`;
    
    setCart(prevCart => {
      const existingIndex = prevCart.findIndex(i => i.id === cartId);
      if (existingIndex !== -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += item.quantity;
        return updated;
      } else {
        return [...prevCart, { ...item, id: cartId }];
      }
    });

    // Take user back to the catalog view to browse more items
    setActiveScreen('catalog');
  };

  const handleUpdateQuantity = (cartItemId: string, newQty: number) => {
    setCart(prevCart => prevCart.map(item => {
      if (item.id === cartItemId) {
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== cartItemId));
  };

  const handleProceedToCheckout = () => {
    setActiveScreen('checkout');
  };

  // Calculate cart subtotal sum
  const subtotal = cart.reduce((sum, item) => {
    let itemPrice = item.basePrice;
    if (item.variation) {
      itemPrice += item.variation.priceDelta;
    }
    const additionsPrice = item.additions.reduce((aSum, add) => aSum + add.price, 0);
    return sum + (itemPrice + additionsPrice) * item.quantity;
  }, 0);

  // Delivery fee (Flat minimum of R$ 5, or direct function of distance)
  const deliveryFee = serviceType === 'delivery' && selectedUnit
    ? Math.max(5.00, parseFloat((selectedUnit.distance * 1.50).toFixed(2)))
    : 0;

  const total = Math.max(0, subtotal + deliveryFee - discount);

  // Place final order
  const handlePlaceOrder = async (customerDetails: {
    customerName: string;
    whatsapp: string;
    address?: {
      street: string;
      number: string;
      neighborhood: string;
      city: string;
      reference?: string;
    };
    paymentMethod: 'pix' | 'card' | 'cash';
    changeFor?: number;
  }) => {
    if (!selectedUnit) return;

    const completedOrder = await SaiposService.criarPedido({
      customerName: customerDetails.customerName,
      whatsapp: customerDetails.whatsapp,
      serviceType,
      address: customerDetails.address,
      unitId: selectedUnit.id,
      items: cart,
      paymentMethod: customerDetails.paymentMethod,
      paymentDetails: customerDetails.changeFor ? { changeFor: customerDetails.changeFor } : undefined,
      subtotal,
      deliveryFee,
      discount,
      total,
    });

    setActiveOrder(completedOrder);
    setCart([]); // Reset Cart
    setDiscount(0); // Reset coupon discounts
    setCouponCode('');
    setActiveScreen('tracking');
    updateSyncStats();
  };

  const handleUpdateAssignedUnit = (unit: RestaurantUnit, distance: number) => {
    setSelectedUnit({
      ...unit,
      distance: distance
    });
  };

  const restartWithNewOrder = () => {
    setActiveOrder(undefined);
    setSelectedUnit(INITIAL_UNITS[0]);
    setActiveScreen('catalog');
    updateSyncStats();
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans select-none antialiased">
      


      {/* 🍟 PRIMARY CUSTOMER APP VIEW CONTROLLER */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 md:py-8 space-y-6">
        
        {/* Brand identity header details */}
        <header className="flex flex-col items-center text-center space-y-2 mb-2 shrink-0">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-3 border-black animate-fade-in overflow-hidden bg-white"
            style={{ borderColor: brandTheme.primaryColor }}
          >
            {brandTheme.logoUrl ? (
              <img
                src={brandTheme.logoUrl}
                alt={brandTheme.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span>{brandTheme.logoSymbol}</span>
            )}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-sans">
              {brandTheme.name}
            </h1>
            <p className="text-xs text-gray-400 mt-0.5 flex items-center justify-center gap-1.5">
              <span>🚀 Peça e Retire Inteligente</span>
              {selectedUnit && (
                <>
                  <span>•</span>
                  <span className="font-semibold text-gray-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    {selectedUnit.name} ({serviceType === 'delivery' ? 'Delivery' : 'Retirada'})
                  </span>
                </>
              )}
            </p>
          </div>
        </header>



        {/* Render View screens sequentially */}
        {activeScreen === 'catalog' && (
          <div className="space-y-6">
            {/* Service Type Toggle directly on Cardápio */}
            <div className="bg-white rounded-2xl border-3 border-black p-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-[4px_4px_0px_0px_#EA580C]">
              <div>
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider font-mono">Como deseja retirar seu pedido?</h3>
                <p className="text-[11px] text-gray-500 mt-0.5">O pedido será direcionado automaticamente para a unidade mais próxima de você!</p>
              </div>
              <div className="bg-neutral-100 p-1 rounded-xl grid grid-cols-2 gap-2 border-2 border-black w-full sm:w-auto shrink-0 font-sans">
                <button
                  onClick={() => setServiceType('pickup')}
                  id="btn-select-pickup-main"
                  className={`py-2 px-4 rounded-lg font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    serviceType === 'pickup'
                      ? 'bg-black text-white border border-orange-500/30'
                      : 'text-neutral-600 hover:text-black hover:bg-neutral-200/50'
                  }`}
                >
                  <span>🏪 Retirada</span>
                </button>
                <button
                  onClick={() => setServiceType('delivery')}
                  id="btn-select-delivery-main"
                  className={`py-2 px-4 rounded-lg font-black text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    serviceType === 'delivery'
                      ? 'bg-black text-white border border-orange-500/30'
                      : 'text-neutral-600 hover:text-black hover:bg-neutral-200/50'
                  }`}
                >
                  <span>🚗 Delivery</span>
                </button>
              </div>
            </div>

            <MenuCatalog
              theme={brandTheme}
              categories={categories}
              products={products}
              onAddToCart={handleAddToCart}
            />

            {/* Shopping Cart floating Mobile-friendly Bar at the bottom */}
            {cart.length > 0 && (
              <div className="fixed bottom-4 left-4 right-4 max-w-lg mx-auto z-40 animate-slide-up">
                <button
                  onClick={() => setActiveScreen('cart')}
                  id="btn-floating-cart-view"
                  className="w-full flex items-center justify-between p-4 rounded-2xl text-white font-extrabold hover:opacity-95 shadow-xl transition-all cursor-pointer scale-100 hover:scale-[1.01]"
                  style={{ backgroundColor: brandTheme.primaryColor }}
                >
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-bold">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                    <span>Ver saco de compras</span>
                  </div>

                  <span className="text-sm font-mono tracking-wide">
                    R$ {total.toFixed(2).replace('.', ',')}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {activeScreen === 'cart' && (
          <div className="space-y-6">
            <div className="flex items-center">
              <button
                onClick={() => setActiveScreen('catalog')}
                id="btn-back-to-catalog-direct"
                className="text-xs font-bold flex items-center gap-1.5 text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Continuar navegando no cardápio
              </button>
            </div>

            <CartDrawer
              theme={brandTheme}
              cartItems={cart}
              serviceType={serviceType}
              selectedUnit={selectedUnit}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onProceedToCheckout={handleProceedToCheckout}
              couponCode={couponCode}
              setCouponCode={setCouponCode}
              discount={discount}
              setDiscount={setDiscount}
            />
          </div>
        )}

        {activeScreen === 'checkout' && (
          <CheckoutForm
            theme={brandTheme}
            serviceType={serviceType}
            selectedUnit={selectedUnit}
            subtotal={subtotal}
            deliveryFee={deliveryFee}
            discount={discount}
            total={total}
            isApiOnline={isApiOnline}
            onBackToMenu={() => setActiveScreen('cart')}
            onPlaceOrder={handlePlaceOrder}
            onUpdateAssignedUnit={handleUpdateAssignedUnit}
          />
        )}

        {activeScreen === 'tracking' && activeOrder && (
          <OrderTracker
            theme={brandTheme}
            order={activeOrder}
            onNewOrder={restartWithNewOrder}
            onStatusChange={(updated) => {
              setActiveOrder(updated);
              updateSyncStats();
            }}
          />
        )}

      </main>

      {/* Simple decorative footer */}
      <footer className="text-center py-8 text-[10px] text-gray-400 shrink-0 border-t border-gray-100 bg-white">
        <div className="max-w-4xl mx-auto px-4 space-y-1 font-mono">
          <p>Pastelaria e Esfiharia do Luiz v3.5.0 • Sistema de Pedidos Integrado</p>
          <p>Seus dados permanecem salvos com segurança.</p>
        </div>
      </footer>

    </div>
  );
}
