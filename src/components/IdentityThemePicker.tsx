/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrandTheme } from '../types';
import { Sparkles, Palette, Check, RefreshCw } from 'lucide-react';

export const THEME_PRESETS: BrandTheme[] = [
  {
    id: 'luiz',
    name: 'Pastelaria e Esfiharia do Luiz',
    primaryColor: '#EA580C', // Orange
    secondaryColor: '#000000', // Black
    accentColor: '#FFFFFF', // White
    logoSymbol: '🥟',
    logoUrl: 'https://res.cloudinary.com/dgzkksdzi/image/upload/v1780345186/3517ba707bb31e54250438f81a78eaa510_rmqxpo.png',
  }
];

interface IdentityThemePickerProps {
  currentTheme: BrandTheme;
  onChangeTheme: (theme: BrandTheme) => void;
}

export const IdentityThemePicker: React.FC<IdentityThemePickerProps> = ({
  currentTheme,
  onChangeTheme,
}) => {
  const [googleSearchQuery, setGoogleSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  // Apply colors to document body as CSS custom properties
  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', currentTheme.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', currentTheme.secondaryColor);
    document.documentElement.style.setProperty('--accent-color', currentTheme.accentColor);
  }, [currentTheme]);

  const simulateGoogleMyBusinessFetch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleSearchQuery.trim()) return;

    setIsSearching(true);
    
    // Simulate smart Google My Business brand color extraction
    setTimeout(() => {
      let customTheme: BrandTheme;
      const query = googleSearchQuery.toLowerCase();

      if (query.includes('madero') || query.includes('made')) {
        customTheme = {
          id: 'extracted-gmb',
          name: 'Madero Concept (Google Meu Negócio)',
          primaryColor: '#1E3F20', // Forest Green
          secondaryColor: '#B5944E', // Antique Gold
          accentColor: '#1F2937',
          logoSymbol: '🌿',
        };
      } else if (query.includes('burger king') || query.includes('bk')) {
        customTheme = {
          id: 'extracted-gmb',
          name: 'Burger King Look (Google Meu Negócio)',
          primaryColor: '#54301A', // King Brown
          secondaryColor: '#F2A900', // Gold/Yellow
          accentColor: '#D62300',
          logoSymbol: '👑',
        };
      } else if (query.includes('outback')) {
        customTheme = {
          id: 'extracted-gmb',
          name: 'Outback Steakhouse (Google Meu Negócio)',
          primaryColor: '#9B111E', // Outback Maroon
          secondaryColor: '#D4AF37', // Gold Accent
          accentColor: '#4A1521',
          logoSymbol: '🍖',
        };
      } else {
        // Generate pseudo-random beautiful theme based on the restaurant name string
        const hash = [...query].reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const primaryH = hash % 360;
        const secondaryH = (primaryH + 45) % 360;
        
        customTheme = {
          id: 'extracted-gmb',
          name: `${googleSearchQuery} (Cores obtidas)`,
          primaryColor: `hsl(${primaryH}, 85%, 45%)`,
          secondaryColor: `hsl(${secondaryH}, 90%, 55%)`,
          accentColor: '#1F2937',
          logoSymbol: '🍽️',
        };
      }

      onChangeTheme(customTheme);
      setIsSearching(false);
      setGoogleSearchQuery('');
    }, 1200);
  };

  return (
    <div id="identity-theme-picker" className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg overflow-hidden border border-gray-200 bg-white" style={{ backgroundColor: currentTheme.primaryColor + '15' }}>
            {currentTheme.logoUrl ? (
              <img src={currentTheme.logoUrl} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span>{currentTheme.logoSymbol}</span>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm tracking-tight flex items-center gap-1.5">
              Identidade Visual da Marca
              <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium tracking-wide">Google Meu Negócio</span>
            </h3>
            <p className="text-xs text-gray-400">Personalize o visual ou simule o extrator de cores</p>
          </div>
        </div>
        <button
          onClick={() => setShowConfig(!showConfig)}
          id="btn-toggle-branding-config"
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Palette className="w-3.5 h-3.5" />
          {showConfig ? 'Fechar' : 'Alterar Cores'}
        </button>
      </div>

      {showConfig && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
          {/* Simulated Google Meu Negócio Extractor */}
          <form onSubmit={simulateGoogleMyBusinessFetch} className="space-y-2">
            <label className="block text-xs font-medium text-gray-600">
              Buscar marca no Google Meu Negócio:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={googleSearchQuery}
                onChange={(e) => setGoogleSearchQuery(e.target.value)}
                placeholder="Ex. Burger King, Madero ou seu restaurante..."
                className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1"
                style={{ focusRingColor: currentTheme.primaryColor }}
              />
              <button
                type="submit"
                disabled={isSearching}
                id="btn-gmb-fetch"
                className="text-xs text-white font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-opacity"
                style={{ backgroundColor: currentTheme.primaryColor }}
              >
                {isSearching ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                Obter Cores
              </button>
            </div>
            <p className="text-[10px] text-gray-400">
              *Digite "Madero", "Burger King", "Outback" ou qualquer nome para simular a extração automática.
            </p>
          </form>

          {/* Quick Presets */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-gray-600">Modelos Prontos rápidos:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {THEME_PRESETS.map((preset) => {
                const isSelected = currentTheme.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => onChangeTheme(preset)}
                    className={`p-2.5 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-all ${
                      isSelected ? 'border-gray-950 bg-gray-50' : 'border-gray-100 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 bg-white shadow-xs shrink-0" style={{ backgroundColor: preset.primaryColor + '15' }}>
                        {preset.logoUrl ? (
                          <img src={preset.logoUrl} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-lg">{preset.logoSymbol}</span>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-800 line-clamp-1">{preset.name}</p>
                        <div className="flex gap-1 mt-1">
                          <span className="w-3.5 h-3.5 rounded-full border border-white" style={{ backgroundColor: preset.primaryColor }} />
                          <span className="w-3.5 h-3.5 rounded-full border border-white" style={{ backgroundColor: preset.secondaryColor }} />
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-black flex items-center justify-center text-[9px] text-orange-500 font-bold">
                        <Check className="w-2.5 h-2.5 stroke-[3px]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
