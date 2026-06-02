/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Order, BrandTheme } from '../types';
import { Check, Clipboard, Copy, Clock, MessageSquare, Plus, RefreshCw, Send, CheckCircle } from 'lucide-react';
import { SaiposService } from '../services/SaiposService';
import { INITIAL_UNITS } from './UnitSelector';

interface OrderTrackerProps {
  theme: BrandTheme;
  order: Order;
  onNewOrder: () => void;
  onStatusChange: (updatedOrder: Order) => void;
}

export const OrderTracker: React.FC<OrderTrackerProps> = ({
  theme,
  order,
  onNewOrder,
  onStatusChange,
}) => {
  const [copiedPix, setCopiedPix] = useState(false);
  const [localStatus, setLocalStatus] = useState(order.status);
  const [localSyncStatus, setLocalSyncStatus] = useState(order.syncedToSaipos);
  const [simulationRunning, setSimulationRunning] = useState(true);

  const assignedUnit = INITIAL_UNITS.find(u => u.id === order.unitId) || INITIAL_UNITS[0];

  // Generate a mock authentic PIX Copia e Cola code
  const pixKey = `00020101021126580014br.gov.pix0136f27d843679d0497890d6614901e5380a5204000053039865405${order.total.toFixed(2)}5802BR5915LuizExpress6009SaoPaulo62070503***6304D1A0`;

  // Advance state automatically every 15 seconds to simulate a live kitchen, or let them advance manually
  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(async () => {
      let nextStatus: Order['status'] | null = null;
      if (localStatus === 'received') nextStatus = 'preparing';
      else if (localStatus === 'preparing') nextStatus = 'dispatched';
      else if (localStatus === 'dispatched') nextStatus = 'completed';

      if (nextStatus) {
        // Sync API status check
        const isOnline = SaiposService.isApiOnline();
        const updated = await SaiposService.atualizarStatus(order.id, nextStatus);
        if (updated) {
          setLocalStatus(updated.status);
          setLocalSyncStatus(updated.syncedToSaipos);
          onStatusChange(updated);
        }
      } else {
        setSimulationRunning(false);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [localStatus, simulationRunning, order.id, onStatusChange]);

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2000);
  };

  const handleManualAdvanceStatus = async () => {
    let nextStatus: Order['status'] | null = null;
    if (localStatus === 'received') nextStatus = 'preparing';
    else if (localStatus === 'preparing') nextStatus = 'dispatched';
    else if (localStatus === 'dispatched') nextStatus = 'completed';
    else nextStatus = 'received'; // loop back for testing

    const updated = await SaiposService.atualizarStatus(order.id, nextStatus);
    if (updated) {
      setLocalStatus(updated.status);
      setLocalSyncStatus(updated.syncedToSaipos);
      onStatusChange(updated);
      if (nextStatus === 'completed') {
        setSimulationRunning(false);
      }
    }
  };

  const handleManualSyncNow = async () => {
    const isOnlineNow = SaiposService.isApiOnline();
    if (!isOnlineNow) {
      alert('A API Saipos ainda está simulada como desativada (OFFLINE). Ative os servidores no painel de contingência para conseguir sincronizar!');
      return;
    }
    
    // Perform syncing
    SaiposService.syncPendingOrders();
    const refreshed = await SaiposService.consultarPedido(order.id);
    if (refreshed) {
      setLocalSyncStatus(refreshed.syncedToSaipos);
      onStatusChange(refreshed);
    }
  };

  // Generate WhatsApp details message
  const handleWhatsAppCozi = () => {
    const lineBreak = '%0A';
    const itemsFormatted = order.items.map(item => {
      const vars = item.variation ? ` (${item.variation.name})` : '';
      const extras = item.additions.length > 0 ? ` + Adicionais: [${item.additions.map(a => a.name).join(', ')}]` : '';
      return `• ${item.quantity}x ${item.name}${vars}${extras}`;
    }).join(lineBreak);

    const message = `Olá! Acabei de enviar um pedido pelo site da Pastelaria e Esfiharia do Luiz!${lineBreak}${lineBreak}` +
      `*Código do Pedido:* ${order.id}${lineBreak}` +
      `*Cliente:* ${order.customerName}${lineBreak}` +
      `*Serviço:* ${order.serviceType === 'delivery' ? 'Entrega (Delivery)' : 'Retirada Simples (Takeaway)'}${lineBreak}` +
      `*Pagamento:* ${order.paymentMethod.toUpperCase()}${lineBreak}${lineBreak}` +
      `*Resumo dos Itens:*${lineBreak}${itemsFormatted}${lineBreak}${lineBreak}` +
      `*Valor Total:* R$ ${order.total.toFixed(2).replace('.', ',')}${lineBreak}${lineBreak}` +
      `Por favor, confirmem o recebimento! Obrigado!`;
    
    window.open(`https://api.whatsapp.com/send?phone=${order.whatsapp.replace(/\D/g, '')}&text=${message}`, '_blank');
  };

  return (
    <div id="order-tracker-container" className="space-y-6">
      
      {/* Visual greeting card */}
      <div className="bg-white rounded-xl border-3 border-black shadow-[5px_5px_0px_0px_#EA580C] p-6 text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 mx-auto border-3 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
          <CheckCircle className="w-9 h-9 animate-bounce text-emerald-600" />
        </div>
        <div>
          <span className="text-[10px] uppercase font-black text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-md border-2 border-black font-mono tracking-wider">
            Pedido Realizado com Sucesso!
          </span>
          <h2 className="font-extrabold text-2xl text-gray-900 mt-3.5 tracking-tight font-sans">
            Nº {order.id}
          </h2>
          <p className="text-xs text-gray-500 max-w-xs mx-auto mt-1">
            Seu pedido já foi cadastrado e enviado para o fluxo de preparo da cozinha.
          </p>
        </div>

        {/* Assigned unit display */}
        <div className="bg-orange-50/50 border border-orange-100 rounded-xl p-3.5 space-y-1 mx-auto max-w-md text-center">
          <span className="text-[10px] uppercase font-black tracking-widest text-orange-700 font-mono">
            📍 Unidade de Preparo (Mais Próxima)
          </span>
          <p className="font-extrabold text-[12px] text-gray-900 mt-1">{assignedUnit.name}</p>
          <p className="text-gray-500 text-[10px] font-medium leading-relaxed">{assignedUnit.address}</p>
        </div>

        {/* Sync state indicators */}
        <div className="flex justify-center pt-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Pedido Integrado e Sincronizado
          </span>
        </div>
      </div>

      {/* Visual Status Timeline Progress Tracker */}
      <div className="bg-white rounded-xl border-3 border-black shadow-[5px_5px_0px_0px_#EA580C] p-5 space-y-5">
        <div className="flex justify-between items-center pl-0.5">
          <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider font-mono">Acompanhamento de Status</h3>
          <span className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 animate-spin" />
            {simulationRunning ? 'Atualização automática...' : 'Simulação pausada'}
          </span>
        </div>

        {/* Vertical status lines */}
        <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
          
          {/* Timeline stage: RECEIVED */}
          <div className="relative">
            <span className={`absolute -left-[22px] top-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] text-white ${
              localStatus === 'received' || localStatus === 'preparing' || localStatus === 'dispatched' || localStatus === 'completed'
                ? 'bg-emerald-600 ring-4 ring-emerald-50'
                : 'bg-gray-200'
            }`}>
              {['received', 'preparing', 'dispatched', 'completed'].includes(localStatus) ? '✓' : ''}
            </span>
            <div className="pl-1.5">
              <h4 className={`text-xs font-bold leading-tight ${
                ['received', 'preparing', 'dispatched', 'completed'].includes(localStatus) ? 'text-gray-900' : 'text-gray-400'
              }`}>
                Pedido Recebido
              </h4>
              <p className="text-[10px] text-gray-400 mt-0.5">Sua requisição foi triada e registrada.</p>
            </div>
          </div>

          {/* Timeline stage: PREPARING */}
          <div className="relative">
            <span className={`absolute -left-[22px] top-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] text-white ${
              ['preparing', 'dispatched', 'completed'].includes(localStatus)
                ? 'bg-emerald-600 ring-4 ring-emerald-50'
                : localStatus === 'received'
                ? 'bg-orange-600 ring-4 ring-orange-50'
                : 'bg-gray-200'
            }`}>
              {['preparing', 'dispatched', 'completed'].includes(localStatus) ? '✓' : '•'}
            </span>
            <div className="pl-1.5">
              <h4 className={`text-xs font-bold leading-tight ${
                ['preparing', 'dispatched', 'completed'].includes(localStatus) ? 'text-gray-900' : localStatus === 'received' ? 'text-orange-600 font-extrabold' : 'text-gray-400'
              }`}>
                Em Preparo na Chapa
              </h4>
              <p className="text-[10px] text-gray-400 mt-0.5">Chef grelhando e montando seus acompanhamentos.</p>
            </div>
          </div>

          {/* Timeline stage: DISPATCHED */}
          <div className="relative">
            <span className={`absolute -left-[22px] top-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] text-white ${
              ['dispatched', 'completed'].includes(localStatus)
                ? 'bg-emerald-600 ring-4 ring-emerald-50'
                : localStatus === 'preparing'
                ? 'bg-orange-600 ring-4 ring-orange-50'
                : 'bg-gray-200'
            }`}>
              {['dispatched', 'completed'].includes(localStatus) ? '✓' : '•'}
            </span>
            <div className="pl-1.5">
              <h4 className={`text-xs font-bold leading-tight ${
                ['dispatched', 'completed'].includes(localStatus)
                  ? 'text-gray-900'
                  : localStatus === 'preparing'
                  ? 'text-orange-600 font-extrabold'
                  : 'text-gray-400'
              }`}>
                {order.serviceType === 'delivery' ? 'Saiu para Entrega' : 'Pronto para Retirar'}
              </h4>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {order.serviceType === 'delivery' ? 'Motoboy a caminho do seu endereço.' : 'Aguardando você na unidade selecionada.'}
              </p>
            </div>
          </div>

          {/* Timeline stage: COMPLETED */}
          <div className="relative">
            <span className={`absolute -left-[22px] top-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] text-white ${
              localStatus === 'completed'
                ? 'bg-emerald-600 ring-4 ring-emerald-50'
                : localStatus === 'dispatched'
                ? 'bg-orange-600 ring-4 ring-orange-50'
                : 'bg-gray-200'
            }`}>
              {localStatus === 'completed' ? '✓' : '•'}
            </span>
            <div className="pl-1.5">
              <h4 className={`text-xs font-bold leading-tight ${
                localStatus === 'completed' ? 'text-emerald-700 font-black' : localStatus === 'dispatched' ? 'text-orange-600 font-extrabold' : 'text-gray-400'
              }`}>
                Pedido Concluído
              </h4>
              <p className="text-[10px] text-gray-400 mt-0.5">Entrega efetuada. Bom apetite!</p>
            </div>
          </div>

        </div>

        {/* Simulation Control panel for debugging */}
        <div className="bg-gray-100 rounded-xl p-3 flex flex-wrap justify-between items-center gap-2 mt-4">
          <div className="flex items-center gap-1.5">
            <input
              type="checkbox"
              id="chk-sim-running"
              checked={simulationRunning}
              onChange={(e) => setSimulationRunning(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
            />
            <label htmlFor="chk-sim-running" className="text-[10px] text-gray-600 font-semibold cursor-pointer">
              Simular Ciclo Automático (Avançar a cada 15s)
            </label>
          </div>
          <button
            onClick={handleManualAdvanceStatus}
            id="btn-advance-status"
            className="text-[10px] text-white bg-black hover:bg-zinc-900 font-bold px-2.5 py-1 rounded cursor-pointer transition-colors"
          >
            Avançar Etapa Manul
          </button>
        </div>
      </div>

      {/* PIX Copy section (Conditional) */}
      {order.paymentMethod === 'pix' && localStatus !== 'completed' && (
        <div className="bg-white rounded-xl border-3 border-black shadow-[5px_5px_0px_0px_#EA580C] p-5 space-y-4">
          <div className="text-center space-y-1.5">
            <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider font-mono">Pagamento via PIX</h3>
            <p className="text-[11px] text-gray-500">Leia o QR Code abaixo ou utilize o copia e cola para pagar R$ <span className="font-extrabold text-gray-950 font-mono">{order.total.toFixed(2).replace('.', ',')}</span></p>
          </div>

          <div className="flex justify-center border-t border-b border-gray-50 py-4">
            {/* Visual emulated QR Code */}
            <div className="relative p-3 bg-white border border-gray-200 rounded-xl flex items-center justify-center font-sans">
              <div className="w-32 h-32 bg-neutral-100 flex flex-col items-center justify-center text-center p-2 rounded relative">
                {/* Visual grid look alike pattern */}
                <div className="absolute inset-2 border-2 border-dashed border-neutral-300 rounded opacity-60 pointer-events-none" />
                <span className="text-2xl z-10">📱</span>
                <span className="text-[8px] font-black tracking-widest font-mono uppercase text-orange-600 mt-1.5 z-10">PIX DINÂMICO</span>
                <span className="text-[10px] font-bold text-emerald-700 font-mono mt-0.5 z-10">R$ {order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-bold text-gray-600 pl-0.5">Pix Copia e Cola:</span>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={pixKey}
                className="flex-1 text-[10px] bg-gray-50 px-3 py-2 border border-gray-150 rounded-xl focus:outline-none font-mono truncate"
              />
              <button
                onClick={handleCopyPix}
                id="btn-copy-pix"
                className="text-xs font-bold text-white px-3.5 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {copiedPix ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Bridge Interaction */}
      <div className="bg-white rounded-xl border-3 border-black shadow-[5px_5px_0px_0px_#EA580C] p-5 space-y-4">
        <div>
          <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider font-mono">Fale com o Restaurante</h3>
          <p className="text-[11px] text-gray-500 mt-0.5">Caso queira conferir ou acelerar o pedido diretamente na chapa:</p>
        </div>
 
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleWhatsAppCozi}
            id="btn-whatsapp-kitchen-bridge"
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C] text-white font-black text-xs uppercase tracking-wider py-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <MessageSquare className="w-4 h-4 stroke-[3px]" />
            Enviar via WhatsApp para Cozinha
          </button>
          
          <button
            onClick={onNewOrder}
            id="btn-track-new-order"
            className="px-5 py-4 bg-gray-100 hover:bg-gray-200 text-black border-3 border-black text-xs font-black uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C]"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3px]" />
            Fazer Novo Pedido
          </button>
        </div>
      </div>
    </div>
  );
};
