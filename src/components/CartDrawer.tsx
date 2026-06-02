/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CartItem, BrandTheme, RestaurantUnit } from '../types';
import { ShoppingBasket, Trash2, Plus, Minus, Ticket, Check, ShieldAlert } from 'lucide-react';

interface CartDrawerProps {
  theme: BrandTheme;
  cartItems: CartItem[];
  serviceType: 'pickup' | 'delivery';
  selectedUnit?: RestaurantUnit;
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToCheckout: (discount: number, finalCouponCode?: string) => void;
  couponCode: string;
  setCouponCode: (val: string) => void;
  discount: number;
  setDiscount: (val: number) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  theme,
  cartItems,
  serviceType,
  selectedUnit,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  couponCode,
  setCouponCode,
  discount,
  setDiscount,
}) => {
  const [couponError, setCouponError] = useState('');
  const [couponApplied, setCouponApplied] = useState('');

  // Calculate cart subtotal sum
  const calculateSubtotal = (): number => {
    return cartItems.reduce((sum, item) => {
      let itemPrice = item.basePrice;
      if (item.variation) {
        itemPrice += item.variation.priceDelta;
      }
      const additionsPrice = item.additions.reduce((aSum, add) => aSum + add.price, 0);
      return sum + (itemPrice + additionsPrice) * item.quantity;
    }, 0);
  };

  // Calculate dynamic delivery fee based on unit distance (R$ 1.50 per km, min R$ 5.00)
  const calculateDeliveryFee = (): number => {
    if (serviceType !== 'delivery') return 0;
    if (!selectedUnit) return 5.00;
    const computed = selectedUnit.distance * 1.50;
    return Math.max(5.00, parseFloat(computed.toFixed(2)));
  };

  const subtotal = calculateSubtotal();
  const deliveryFee = calculateDeliveryFee();

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponCode.trim().toUpperCase();

    if (!code) return;

    if (code === 'MEUDESC10') {
      const calculated = parseFloat((subtotal * 0.1).toFixed(2));
      setDiscount(calculated);
      setCouponApplied('MEUDESC10 (10% de Desconto)');
    } else if (code === 'SAIPOSCON') {
      const calculated = Math.min(15.00, subtotal);
      setDiscount(calculated);
      setCouponApplied('SAIPOSCON (R$ 15,00 Desconto)');
    } else {
      setCouponError('Cupom inválido ou expirado.');
      setDiscount(0);
      setCouponApplied('');
    }
  };

  const total = Math.max(0, subtotal + deliveryFee - discount);

  return (
    <div id="cart-drawer" className="bg-white rounded-xl border-3 border-black shadow-[5px_5px_0px_0px_#EA580C] p-5 space-y-6">
      <div className="flex items-center gap-3 border-b-3 border-neutral-100 pb-4 font-sans">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" style={{ backgroundColor: theme.primaryColor }}>
          <ShoppingBasket className="w-5 h-5 stroke-[3px]" />
        </div>
        <div>
          <h3 className="font-black text-xs uppercase tracking-wider text-gray-900 leading-tight font-sans">Seu Carrinho</h3>
          <p className="text-[10px] uppercase font-bold text-gray-400 font-mono">
            {cartItems.length === 1 ? '1 item adicionado' : `${cartItems.length} itens adicionados`}
          </p>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-gray-400 font-medium">O seu carrinho está vazio.</p>
          <p className="text-xs text-gray-400 mt-1">Toque nos produtos do cardápio para adicionar itens personalizados.</p>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Scrollable list of items */}
          <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
            {cartItems.map((item) => {
              const singleItemSum = item.basePrice + 
                (item.variation?.priceDelta || 0) + 
                item.additions.reduce((acc, a) => acc + a.price, 0);

              const totalItemSum = singleItemSum * item.quantity;

              return (
                <div
                  key={item.id}
                  id={`cart-item-row-${item.id}`}
                  className="bg-gray-50/50 rounded-xl p-3 border border-gray-100 space-y-2 last:mb-0"
                >
                  <div className="flex items-start gap-2.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-extrabold text-gray-900 truncate">
                        {item.name}
                      </h4>
                      
                      {/* Variation label */}
                      {item.variation && (
                        <p className="text-[10px] text-gray-500 font-semibold mt-0.5">
                          Tamanho: {item.variation.name}
                        </p>
                      )}

                      {/* Additions breakdown */}
                      {item.additions.length > 0 && (
                        <p className="text-[10px] text-amber-700 font-medium leading-tight">
                          + {item.additions.map(a => a.name).join(', ')}
                        </p>
                      )}

                      {/* Notes indicator */}
                      {item.notes && (
                        <p className="text-[10px] italic text-gray-400 mt-1">
                          Nota: "{item.notes}"
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="text-gray-400 hover:text-red-500 p-1 shrink-0 transition-colors cursor-pointer"
                      title="Excluir item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-150 pt-2 text-xs">
                    <div className="flex items-center gap-1.5 bg-white border border-gray-150 p-1 rounded-lg shrink-0">
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        className="w-6 h-6 rounded bg-gray-50 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-5 text-center font-bold text-gray-900 font-mono text-xs">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        className="w-6 h-6 rounded bg-gray-50 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-extrabold text-gray-900 font-mono">
                      R$ {totalItemSum.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Coupon Code Section */}
          <form onSubmit={handleApplyCoupon} className="border-t border-gray-100 pt-4 space-y-2">
            <label className="block text-xs font-bold text-gray-600 pl-0.5">Cupom de Desconto</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="PROMO10, MEUDESC10..."
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-xl uppercase font-mono focus:outline-none focus:ring-1"
                style={{ focusRingColor: theme.primaryColor }}
              />
              <button
                type="submit"
                id="btn-apply-coupon"
                className="text-xs bg-black hover:bg-zinc-900 text-white font-bold px-3.5 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Ticket className="w-3.5 h-3.5" />
                Aplicar
              </button>
            </div>
            
            {couponError && (
              <p className="text-[10px] text-red-600 font-bold flex items-center gap-1 pl-0.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                {couponError}
              </p>
            )}

            {couponApplied && (
              <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 pl-0.5">
                <Check className="w-3.5 h-3.5" />
                Cupom Ativo: {couponApplied}
              </p>
            )}

            <div className="bg-gray-50 p-2 rounded-lg text-[9px] text-gray-400">
              *Tente o cupom <span className="font-bold text-orange-600">MEUDESC10</span> (10%) ou <span className="font-bold text-orange-600">SAIPOSCON</span> (R$15,00 contingência).
            </div>
          </form>

          {/* Total Breakdown */}
          <div className="border-t border-gray-100 pt-4 space-y-2.5 font-mono text-xs">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal:</span>
              <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
            </div>

            {serviceType === 'delivery' && (
              <div className="flex justify-between text-gray-500">
                <span className="flex items-center gap-1">
                  Taxa de Entrega ({selectedUnit?.distance ? `${selectedUnit.distance}km` : ''}):
                </span>
                <span>R$ {deliveryFee.toFixed(2).replace('.', ',')}</span>
              </div>
            )}

            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Desconto Aplicado:</span>
                <span>- R$ {discount.toFixed(2).replace('.', ',')}</span>
              </div>
            )}

            <div className="flex justify-between text-sm font-extrabold text-gray-900 border-t border-gray-50 pt-2.5">
              <span>Total Estimado:</span>
              <span className="text-base" style={{ color: theme.primaryColor }}>
                R$ {total.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>

          {/* Proceed CTA */}
          <button
            onClick={() => onProceedToCheckout(discount, couponApplied ? couponCode : undefined)}
            id="btn-confirm-and-checkout"
            className="w-full py-4 rounded-xl text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-all cursor-pointer mt-4 border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C]"
            style={{ backgroundColor: theme.primaryColor }}
          >
            Prosseguir para Pagamento
          </button>
        </div>
      )}
    </div>
  );
};
