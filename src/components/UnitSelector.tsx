/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RestaurantUnit, BrandTheme } from '../types';
import { MapPin, Clock, Search, Compass, Navigation, Phone, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export const INITIAL_UNITS: RestaurantUnit[] = [
  {
    id: 'unit-1',
    name: 'Pastelaria do Luiz - Jardim Flórida (Matriz)',
    address: 'Rua Bahia, 420 - Jardim Flórida, Limeira - SP',
    distance: 1.2,
    isOpen: true,
    hours: '11:00 às 23:30',
    phone: '(19) 3441-3829',
  },
  {
    id: 'unit-2',
    name: 'Pastelaria do Luiz - Shopping Nações',
    address: 'Rod. Dep. Laércio Corte, 4500 - Jd. Graminha, Limeira - SP',
    distance: 4.8,
    isOpen: true,
    hours: '10:00 às 22:00',
    phone: '(19) 3449-3000',
  },
  {
    id: 'unit-3',
    name: 'Pastelaria do Luiz - Centro Limeira',
    address: 'Rua Senador Vergueiro, 750 - Centro, Limeira - SP',
    distance: 8.5,
    isOpen: false,
    hours: '17:00 às 00:00',
    phone: '(19) 3442-1234',
  }
];

interface UnitSelectorProps {
  theme: BrandTheme;
  onSelectUnit: (unit: RestaurantUnit, serviceType: 'pickup' | 'delivery') => void;
  selectedUnit?: RestaurantUnit;
  selectedServiceType?: 'pickup' | 'delivery';
}

export const UnitSelector: React.FC<UnitSelectorProps> = ({
  theme,
  onSelectUnit,
  selectedUnit,
  selectedServiceType = 'pickup',
}) => {
  const [serviceType, setServiceType] = useState<'pickup' | 'delivery'>(selectedServiceType);
  const [searchTerm, setSearchTerm] = useState('');
  const [units, setUnits] = useState<RestaurantUnit[]>(INITIAL_UNITS);
  const [isLocating, setIsLocating] = useState(false);
  const [locationSuccess, setLocationSuccess] = useState(false);

  // Filter units according to search term
  const filteredUnits = units.filter(unit => 
    unit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    unit.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUseCurrentLocation = () => {
    setIsLocating(true);
    setLocationSuccess(false);

    // Simulate browser geolocation fetch and recalculate mock distances to the user
    setTimeout(() => {
      const relocatedUnits = units.map(unit => {
        // Mock a closer distance when located to demonstrate functionality
        const adjustedDistance = Math.max(0.3, parseFloat((unit.distance * 0.4).toFixed(1)));
        return {
          ...unit,
          distance: adjustedDistance
        };
      }).sort((a, b) => a.distance - b.distance);

      setUnits(relocatedUnits);
      setIsLocating(false);
      setLocationSuccess(true);

      // Auto-clear success message after 3 seconds
      setTimeout(() => setLocationSuccess(false), 3000);
    }, 1200);
  };

  return (
    <div id="unit-selector" className="space-y-6">
      {/* Service Type Toggle (Retirar vs Delivery) */}
      <div className="bg-neutral-100 p-2 rounded-xl grid grid-cols-2 gap-3 border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
        <button
          onClick={() => setServiceType('pickup')}
          id="btn-select-pickup"
          className={`py-3 px-4 rounded-lg font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            serviceType === 'pickup'
              ? 'bg-black text-white border border-orange-500/30'
              : 'text-neutral-600 hover:text-black hover:bg-neutral-200/50'
          }`}
        >
          <Compass className="w-4 h-4 text-orange-500 stroke-[3px]" />
          Retirar no Local
        </button>
        <button
          onClick={() => setServiceType('delivery')}
          id="btn-select-delivery"
          className={`py-3 px-4 rounded-lg font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            serviceType === 'delivery'
              ? 'bg-black text-white border border-orange-500/30'
              : 'text-neutral-600 hover:text-black hover:bg-neutral-200/50'
          }`}
        >
          <Navigation className="w-4 h-4 text-orange-500 stroke-[3px]" />
          Delivery / Entrega
        </button>
      </div>

      {/* Geolocation Button */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-4.5 text-orange-600 w-5 h-5 z-10" />
          <input
            type="text"
            placeholder="Buscar por bairro, rua ou nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border-3 border-black rounded-xl pl-12 pr-4 py-4 text-xs font-extrabold uppercase tracking-wide focus:outline-none placeholder-neutral-400 focus:bg-neutral-50 transition-colors"
          />
        </div>
        <button
          onClick={handleUseCurrentLocation}
          disabled={isLocating}
          id="btn-gps-locate"
          className="bg-white border-3 border-black rounded-xl px-5 flex items-center justify-center text-black hover:bg-orange-50 transition-all disabled:opacity-50 cursor-pointer text-xs font-black uppercase tracking-wider gap-2 whitespace-nowrap shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
          title="Usar minha localização atual"
        >
          <Compass className={`w-4 h-4 text-orange-600 ${isLocating ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Usar Localização</span>
        </button>
      </div>

      {locationSuccess && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs px-3 py-2 rounded-xl flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Localização obtida! Unidades reordenadas pela mais próxima.</span>
        </div>
      )}

      {/* Units List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-1 font-mono">
          Unidades Disponíveis ({filteredUnits.length})
        </h4>

        {filteredUnits.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-200">
            <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-500">Nenhuma unidade encontrada.</p>
            <p className="text-xs text-gray-400 mt-1">Tente buscar por termos diferentes ou use a localização atual.</p>
          </div>
        ) : (
          filteredUnits.map((unit) => {
            const isChosen = selectedUnit?.id === unit.id && selectedServiceType === serviceType;
            return (
              <div
                key={unit.id}
                id={`unit-card-${unit.id}`}
                onClick={() => {
                  if (!unit.isOpen) {
                    if (!window.confirm(`Esta unidade está FECHADA no momento (Horário: ${unit.hours}). Deseja prosseguir mesmo assim no modo contingência?`)) {
                      return;
                    }
                  }
                  onSelectUnit(unit, serviceType);
                }}
                className={`bg-white rounded-xl p-5 border-3 transition-all text-left group cursor-pointer ${
                  isChosen
                    ? 'border-black ring-1 ring-black shadow-[5px_5px_0px_0px_#EA580C]'
                    : 'border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[5px_5px_0px_0px_#EA580C] hover:-translate-y-0.5'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h5 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                      {unit.name}
                    </h5>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      {unit.address}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full ${
                        unit.isOpen
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700 font-mono'
                      }`}
                    >
                      {unit.isOpen ? 'Aberto' : 'Fechado'}
                    </span>
                    <p className="text-xs font-black text-gray-700 mt-1.5 font-mono">
                      {unit.distance} km
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between border-t border-gray-50 mt-4 pt-3 text-xs gap-2">
                  <div className="flex items-center gap-4 text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {unit.hours}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      {unit.phone}
                    </span>
                  </div>

                  <span
                    className="text-xs font-bold flex items-center gap-1 transition-all group-hover:translate-x-1"
                    style={{ color: theme.primaryColor }}
                  >
                    Cardápio
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {serviceType === 'delivery' && (
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-amber-900 text-xs flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <p className="font-bold mb-0.5">Nota sobre o Delivery:</p>
            <p className="text-amber-800 leading-relaxed">
              No delivery, a taxa de entrega varia automaticamente de acordo com a distância calculada a partir da unidade selecionada até o seu endereço no momento do checkout.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
