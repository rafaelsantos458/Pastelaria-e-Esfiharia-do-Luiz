/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrandTheme, RestaurantUnit } from '../types';
import { User, Phone, MapPin, Landmark, Wallet, CreditCard, ChevronLeft, Wifi, WifiOff } from 'lucide-react';
import { INITIAL_UNITS } from './UnitSelector';

interface CheckoutFormProps {
  theme: BrandTheme;
  serviceType: 'pickup' | 'delivery';
  selectedUnit?: RestaurantUnit;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  isApiOnline: boolean;
  onPlaceOrder: (orderPayload: {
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
  }) => void;
  onBackToMenu: () => void;
  onUpdateAssignedUnit?: (unit: RestaurantUnit, distance: number) => void;
}

// A fun, deterministic helper to simulate GPS distance in Limeira SP
const getSimulatedDistance = (unitId: string, addressText: string): number => {
  if (!addressText || addressText.trim().length < 3) {
    const u = INITIAL_UNITS.find(u => u.id === unitId);
    return u ? u.distance : 5.0;
  }
  
  let hash = 0;
  for (let i = 0; i < addressText.length; i++) {
    hash = addressText.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const lowercase = addressText.toLowerCase();

  if (unitId === 'unit-1') { // Jardim Flórida (Matriz)
    if (lowercase.includes('florida') || lowercase.includes('flórida')) return 0.5;
    return parseFloat((0.5 + (hash % 45) / 10).toFixed(1));
  } else if (unitId === 'unit-2') { // Shopping Nações
    if (lowercase.includes('graminha') || lowercase.includes('shopping') || lowercase.includes('nações')) return 0.6;
    return parseFloat((1.5 + ((hash + 13) % 65) / 10).toFixed(1));
  } else { // Centro Limeira
    if (lowercase.includes('centro') || lowercase.includes('vergueiro')) return 0.3;
    return parseFloat((0.8 + ((hash + 47) % 55) / 10).toFixed(1));
  }
};

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  theme,
  serviceType,
  selectedUnit,
  subtotal,
  deliveryFee,
  discount,
  total,
  isApiOnline,
  onPlaceOrder,
  onBackToMenu,
  onUpdateAssignedUnit,
}) => {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  
  // Address parameters
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('Limeira');
  const [reference, setReference] = useState('');
  const [pickupRegion, setPickupRegion] = useState('');
  const [isCalculatingUnit, setIsCalculatingUnit] = useState(false);
  
  // Payment parameters
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | 'cash'>('pix');
  const [needsChange, setNeedsChange] = useState(false);
  const [changeAmount, setChangeAmount] = useState('');
  
  const [formError, setFormError] = useState('');

  // Auto-find closest unit based on address or pickup region
  useEffect(() => {
    if (!onUpdateAssignedUnit) return;

    const queryText = serviceType === 'delivery' 
      ? `${street} ${neighborhood}`
      : pickupRegion;

    if (queryText.trim().length >= 3) {
      setIsCalculatingUnit(true);
      const timer = setTimeout(() => {
        let closestUnit = INITIAL_UNITS[0];
        let minDistance = 999.0;
        
        INITIAL_UNITS.forEach(unit => {
          const dist = getSimulatedDistance(unit.id, queryText);
          if (dist < minDistance) {
            minDistance = dist;
            closestUnit = unit;
          }
        });

        onUpdateAssignedUnit(closestUnit, minDistance);
        setIsCalculatingUnit(false);
      }, 350);

      return () => clearTimeout(timer);
    } else {
      // Default fallback
      onUpdateAssignedUnit(INITIAL_UNITS[0], 1.2);
    }
  }, [street, neighborhood, pickupRegion, serviceType]);

  // Auto-format Brazilian WhatsApp phone (XX) XXXXX-XXXX
  const handleWhatsappChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.substring(0, 11);
    
    let formatted = '';
    if (value.length > 0) {
      formatted = `(${value.substring(0, 2)}`;
    }
    if (value.length > 2) {
      formatted += `) ${value.substring(2, 7)}`;
    }
    if (value.length > 7) {
      formatted += `-${value.substring(7, 11)}`;
    }
    
    setWhatsapp(formatted);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Field Validations
    if (!name.trim()) {
      setFormError('Por favor, digite seu nome completo.');
      return;
    }
    if (whatsapp.replace(/\D/g, '').length < 10) {
      setFormError('Por favor, digite um WhatsApp válido com DDD.');
      return;
    }

    if (serviceType === 'delivery') {
      if (!street.trim() || !number.trim() || !neighborhood.trim()) {
        setFormError('Por favor, preencha o endereço completo para entrega.');
        return;
      }
    }

    interface OrderPayload {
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
    }

    const payload: OrderPayload = {
      customerName: name,
      whatsapp,
      paymentMethod,
    };

    if (serviceType === 'delivery') {
      payload.address = {
        street,
        number,
        neighborhood,
        city,
        reference: reference.trim() || undefined,
      };
    }

    if (paymentMethod === 'cash' && needsChange) {
      const changeNum = parseFloat(changeAmount);
      if (isNaN(changeNum) || changeNum <= total) {
        setFormError(`O valor para troco deve ser maior que o total do pedido (R$ ${total.toFixed(2).replace('.', ',')}).`);
        return;
      }
      payload.changeFor = changeNum;
    }

    // Submit payload
    onPlaceOrder(payload);
  };

  return (
    <div id="checkout-form-container" className="bg-white rounded-xl border-3 border-black shadow-[5px_5px_0px_0px_#EA580C] p-5 space-y-6">
      
      {/* Header back trigger */}
      <div className="flex items-center justify-between border-b border-gray-150 pb-4">
        <button
          onClick={onBackToMenu}
          id="btn-back-to-catalog"
          className="text-xs font-bold flex items-center gap-1.5 text-gray-500 hover:text-gray-800 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Voltar ao Cardápio
        </button>
        <span className="text-[10px] font-bold text-gray-400 font-sans tracking-wide uppercase">
          Finalizar Pedido
        </span>
      </div>



      {formError && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 text-xs px-4 py-3 rounded-xl font-bold">
          ⚠️ {formError}
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="space-y-6">
        
        {/* Step 1: Customer Details */}
        <div className="space-y-3.5">
          <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest font-mono border-l-2 pl-2" style={{ borderLeftColor: theme.primaryColor }}>
            1. Seus Dados de Contato
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <User className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
              <input
                type="text"
                required
                placeholder="Nome Completo *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl pl-9 pr-3 py-3 focus:outline-none focus:ring-1"
                style={{ focusRingColor: theme.primaryColor }}
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
              <input
                type="text"
                required
                placeholder="WhatsApp (com DDD) *"
                value={whatsapp}
                onChange={handleWhatsappChange}
                className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl pl-9 pr-3 py-3 focus:outline-none focus:ring-1 font-mono"
                style={{ focusRingColor: theme.primaryColor }}
              />
            </div>
          </div>
        </div>
        {/* Step 2: Delivery address (if needed) */}
        {serviceType === 'delivery' ? (
          <div className="space-y-3.5 pt-2">
            <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest font-mono border-l-2 pl-2" style={{ borderLeftColor: theme.primaryColor }}>
              2. Endereço de Entrega
            </h4>
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-3">
                <div className="relative col-span-3">
                  <MapPin className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    required
                    placeholder="Rua ou Avenida *"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl pl-9 pr-3 py-3 focus:outline-none focus:ring-1"
                    style={{ focusRingColor: theme.primaryColor }}
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Nº *"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-3 focus:outline-none focus:ring-1 font-mono text-center"
                  style={{ focusRingColor: theme.primaryColor }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Bairro *"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-3 focus:outline-none focus:ring-1"
                  style={{ focusRingColor: theme.primaryColor }}
                />
                <input
                  type="text"
                  required
                  placeholder="Cidade *"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-3 focus:outline-none focus:ring-1"
                  style={{ focusRingColor: theme.primaryColor }}
                />
              </div>

              <input
                type="text"
                placeholder="Ponto de Referência / Apto / Bloco (Opcional)"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-3 focus:outline-none focus:ring-1"
                style={{ focusRingColor: theme.primaryColor }}
              />

              {/* Dynamic nearest unit feedback */}
              <div className="bg-orange-50/80 border border-orange-100 rounded-xl p-3.5 space-y-1 animate-fade-in">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-600 animate-pulse" />
                  <span className="text-[10px] uppercase font-black tracking-widest text-orange-700 font-mono">
                    {isCalculatingUnit ? 'Calculando unidade mais próxima...' : 'Unidade de preparo identificada'}
                  </span>
                </div>
                <p className="text-xs font-bold text-gray-900 mt-1">
                  Seu pastel será preparado na unidade: <span className="text-orange-600">{selectedUnit?.name}</span>
                </p>
                <p className="text-[11px] text-gray-500">
                  Esta unidade fica a apenas <span className="font-extrabold text-orange-600 font-mono">{selectedUnit?.distance?.toFixed(1) || '1.2'} km</span> de entrega do seu endereço.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5 pt-2">
            <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest font-mono border-l-2 pl-2" style={{ borderLeftColor: theme.primaryColor }}>
              2. Escolha Onde Retirar (Direcionamento Automático)
            </h4>
            <div className="space-y-3">
              <div className="space-y-1">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Informe seu bairro aproximado para acharmos a unidade mais perto de você:</span>
                <input
                  type="text"
                  placeholder="Ex: Jardim Flórida, Centro, Graminha..."
                  value={pickupRegion}
                  onChange={(e) => setPickupRegion(e.target.value)}
                  className="w-full text-xs bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-3 focus:outline-none focus:ring-1"
                  style={{ focusRingColor: theme.primaryColor }}
                />
              </div>

              <div className="bg-orange-50/80 border border-orange-100 rounded-xl p-3.5 space-y-1 text-xs">
                <span className="text-[10px] uppercase font-black tracking-widest text-orange-700 font-mono">
                  🎒 Retirada recomendada na unidade mais próxima
                </span>
                <p className="font-extrabold text-gray-900 mt-0.5">{selectedUnit?.name}</p>
                <p className="text-gray-500 mt-1">{selectedUnit?.address}</p>
                <p className="text-[11px] font-bold text-gray-500 mt-1.5 font-mono">
                  Distância aproximada: {selectedUnit?.distance?.toFixed(1) || '1.2'} km • Horário: {selectedUnit?.hours || '11:00 às 23:30'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Payment Options */}
        <div className="space-y-3.5 pt-2">
          <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest font-mono border-l-2 pl-2" style={{ borderLeftColor: theme.primaryColor }}>
            3. Método de Pagamento
          </h4>

          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('pix')}
              className={`p-4 rounded-xl border-3 border-black flex flex-col items-center justify-center gap-2 transition-all text-xs font-black uppercase tracking-wider cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C] ${
                paymentMethod === 'pix'
                  ? 'bg-black text-white hover:text-orange-400'
                  : 'bg-white hover:bg-neutral-50 text-black'
              }`}
            >
              <Landmark className={`w-5 h-5 ${paymentMethod === 'pix' ? 'text-green-300' : 'text-emerald-600'} stroke-[3px]`} />
              PIX Online
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`p-4 rounded-xl border-3 border-black flex flex-col items-center justify-center gap-2 transition-all text-xs font-black uppercase tracking-wider cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C] ${
                paymentMethod === 'card'
                  ? 'bg-black text-white hover:text-orange-400'
                  : 'bg-white hover:bg-neutral-50 text-black'
              }`}
            >
              <CreditCard className={`w-5 h-5 ${paymentMethod === 'card' ? 'text-orange-300' : 'text-orange-600'} stroke-[3px]`} />
              Cartão
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`p-4 rounded-xl border-3 border-black flex flex-col items-center justify-center gap-2 transition-all text-xs font-black uppercase tracking-wider cursor-pointer shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C] ${
                paymentMethod === 'cash'
                  ? 'bg-black text-white hover:text-orange-400'
                  : 'bg-white hover:bg-neutral-50 text-black'
              }`}
            >
              <Wallet className={`w-5 h-5 ${paymentMethod === 'cash' ? 'text-amber-300' : 'text-amber-600'} stroke-[3px]`} />
              Dinheiro
            </button>
          </div>

          {/* Conditional Subsections for payments */}
          {paymentMethod === 'pix' && (
            <div className="bg-emerald-50/45 border border-emerald-100 rounded-xl p-3.5 space-y-2 text-xs">
              <p className="font-extrabold text-emerald-800">PIX Copia e Cola / QRCode Inteligente</p>
              <p className="text-gray-600 leading-relaxed leading-normal">
                Na próxima tela de acompanhamento, você terá acesso ao código dinâmico PIX gerado exclusivamente para o valor de <span className="font-bold text-gray-900 font-mono">R$ {total.toFixed(2).replace('.', ',')}</span>. O preparo do pedido iniciará assim que constatado o recebimento.
              </p>
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="bg-orange-50/45 border border-orange-100 rounded-xl p-3.5 text-xs">
              <p className="font-extrabold text-orange-850">Maquininha de Cartão</p>
              <p className="text-gray-650 leading-normal">
                {serviceType === 'delivery' 
                  ? 'O entregador levará a máquina de cartão física (Crédito, Débito e Vale Refeição) até o seu endereço.' 
                  : 'O pagamento em cartão será realizado diretamente no caixa na retirada da unidade.'}
              </p>
            </div>
          )}

          {paymentMethod === 'cash' && (
            <div className="bg-amber-50/45 border border-amber-100 rounded-xl p-3.5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-900">Precisa de troco para o dinheiro?</span>
                <input
                  type="checkbox"
                  checked={needsChange}
                  onChange={(e) => setNeedsChange(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-amber-650 cursor-pointer"
                />
              </div>

              {needsChange && (
                <div className="space-y-1.5 animate-fade-in">
                  <span className="block text-[11px] font-bold text-amber-900 pl-0.5">Troco para qual valor em dinheiro?</span>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 font-bold text-gray-500 text-xs">R$</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Ex: 50.00, 100.00"
                      value={changeAmount}
                      onChange={(e) => setChangeAmount(e.target.value)}
                      className="w-full text-xs bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:ring-1 font-mono"
                      style={{ focusRingColor: theme.primaryColor }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Final Receipt Breakdown in form */}
        <div className="border-t border-b border-gray-100 py-4 font-mono text-xs space-y-1.5">
          <div className="flex justify-between text-gray-500">
            <span>Itens:</span>
            <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
          </div>
          {serviceType === 'delivery' && (
            <div className="flex justify-between text-gray-500">
              <span>Entrega à domicile:</span>
              <span>R$ {deliveryFee.toFixed(2).replace('.', ',')}</span>
            </div>
          )}
          {discount > 0 && (
            <div className="flex justify-between text-emerald-600 font-bold">
              <span>Cupom de Desconto:</span>
              <span>- R$ {discount.toFixed(2).replace('.', ',')}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-2 border-t border-gray-50">
            <span>Valor Total a Pagar:</span>
            <span>R$ {total.toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        {/* Submit Order Button */}
        <button
          type="submit"
          id="btn-place-order-submit"
          className="w-full py-4 rounded-xl text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-all cursor-pointer border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C]"
          style={{ backgroundColor: theme.primaryColor }}
        >
          Confirmar e Enviar Pedido
        </button>
      </form>
    </div>
  );
};
