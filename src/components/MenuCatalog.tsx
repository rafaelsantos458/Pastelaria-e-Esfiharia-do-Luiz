/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, Category, BrandTheme, CartItem, ProductVariation, ProductAddition } from '../types';
import { Sparkles, ShoppingBag, X, Plus, Minus, Search, Flame } from 'lucide-react';

interface MenuCatalogProps {
  theme: BrandTheme;
  categories: Category[];
  products: Product[];
  onAddToCart: (item: Omit<CartItem, 'id'>) => void;
}

export const MenuCatalog: React.FC<MenuCatalogProps> = ({
  theme,
  categories,
  products,
  onAddToCart,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Customizer modal state
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [selectedVariation, setSelectedVariation] = useState<ProductVariation | undefined>(undefined);
  const [selectedAdditions, setSelectedAdditions] = useState<ProductAddition[]>([]);
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Filter products by category & search term
  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenCustomizer = (product: Product) => {
    setCustomizingProduct(product);
    // Initialize defaults
    setSelectedVariation(product.variations && product.variations.length > 0 ? product.variations[0] : undefined);
    setSelectedAdditions([]);
    setNotes('');
    setQuantity(1);
  };

  const handleToggleAddition = (addition: ProductAddition) => {
    setSelectedAdditions(prev => {
      const exists = prev.some(item => item.id === addition.id);
      if (exists) {
        return prev.filter(item => item.id !== addition.id);
      } else {
        return [...prev, addition];
      }
    });
  };

  // Live item total price calculator
  const calculateItemSinglePrice = (): number => {
    if (!customizingProduct) return 0;
    let price = customizingProduct.price;
    if (selectedVariation) {
      price += selectedVariation.priceDelta;
    }
    const additionsSum = selectedAdditions.reduce((sum, item) => sum + item.price, 0);
    return price + additionsSum;
  };

  const currentTotal = calculateItemSinglePrice() * quantity;

  const handleConfirmAdd = () => {
    if (!customizingProduct) return;

    onAddToCart({
      productId: customizingProduct.id,
      name: customizingProduct.name,
      basePrice: customizingProduct.price,
      variation: selectedVariation,
      additions: selectedAdditions,
      quantity,
      notes: notes.trim() !== '' ? notes : undefined,
      image: customizingProduct.image
    });

    setCustomizingProduct(null);
  };

  return (
    <div id="menu-catalog" className="space-y-6">
      {/* Category selector slider */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 sm:-mx-0 sm:px-0">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
            selectedCategory === 'all'
              ? 'text-white'
              : 'bg-white text-gray-800 hover:bg-gray-50'
          }`}
          style={selectedCategory === 'all' ? { backgroundColor: theme.primaryColor } : {}}
        >
          🥟 Todos itens
        </button>
        {categories.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${
                isSelected
                  ? 'text-white'
                  : 'bg-white text-gray-800 hover:bg-gray-50'
              }`}
              style={isSelected ? { backgroundColor: theme.primaryColor } : {}}
            >
              <span className="text-sm">{
                category.id === 'cat-1' ? '⚡' :
                category.id === 'cat-2' ? '🥟' :
                category.id === 'cat-3' ? '🍕' :
                category.id === 'cat-4' ? '🍫' : '🥤'
              }</span>
              {category.name}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-4.5 text-orange-600 w-5 h-5 z-10" />
        <input
          type="text"
          placeholder="O que vamos pedir hoje? (Ex: Pastel de Carne, Esfiha, Coca...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border-3 border-black rounded-xl pl-12 pr-4 py-4 text-xs font-extrabold uppercase tracking-wide focus:outline-none placeholder-neutral-400 focus:bg-neutral-50 transition-colors"
        />
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full bg-white rounded-2xl p-10 text-center border border-gray-150">
            <p className="text-gray-500 font-medium font-sans">Nenhum produto atendeu ao filtro.</p>
            <p className="text-xs text-gray-400 mt-1">Busque por outros termos do cardápio.</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div
              key={product.id}
              id={`product-card-${product.id}`}
              onClick={() => handleOpenCustomizer(product)}
              className="bg-white rounded-xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col justify-between group transition-all duration-150 cursor-pointer relative hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#EA580C]"
            >
              <div className="relative w-full h-44 overflow-hidden bg-gray-50 shrink-0 border-b-3 border-black">
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {product.popular && (
                  <span className="absolute top-3 left-3 bg-red-650 text-white text-[10px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-md border-2 border-black flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-mono animate-pulse" style={{ backgroundColor: theme.primaryColor }}>
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    Bestseller
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <h4 className="font-extrabold text-black group-hover:text-orange-650 transition-colors text-base uppercase tracking-tight line-clamp-1">
                    {product.name}
                  </h4>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t-2 border-neutral-100 pt-3 shrink-0">
                  <span className="text-[17px] font-black text-black font-mono">
                    R$ {product.price.toFixed(2).replace('.', ',')}
                  </span>
                  <span
                    className="w-9 h-9 rounded-lg border-2 border-black flex items-center justify-center text-white scale-100 group-hover:scale-105 shadow-[2px_2px_0px_0px_#EA580C] transition-transform cursor-pointer"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    <Plus className="w-4 h-4 text-white stroke-[3px]" />
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Product Customizer Modal */}
      {customizingProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center z-50 p-0 sm:p-4 transition-all animate-fade-in">
          <div className="bg-white w-full sm:max-w-xl max-h-[88vh] sm:max-h-[85vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl relative animate-slide-up">
            
            {/* Header image */}
            <div className="relative w-full h-44 sm:h-52 bg-neutral-100 shrink-0">
              <img
                src={customizingProduct.image}
                alt={customizingProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setCustomizingProduct(null)}
                id="btn-close-customizer"
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white w-9 h-9 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content list */}
            <div className="p-5 overflow-y-auto space-y-6 flex-1">
              <div>
                <h3 className="font-extrabold text-[22px] text-gray-900 leading-tight">
                  {customizingProduct.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {customizingProduct.description}
                </p>
                <p className="text-sm font-extrabold mt-2 font-mono" style={{ color: theme.primaryColor }}>
                  Preço Base: R$ {customizingProduct.price.toFixed(2).replace('.', ',')}
                </p>
              </div>

              {/* Variations (Required) */}
              {customizingProduct.variations && customizingProduct.variations.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center pl-0.5">
                    <span className="text-xs font-black text-gray-800 uppercase tracking-wider font-mono">Escolha o Tipo</span>
                    <span className="text-[10px] uppercase font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">Obrigatório</span>
                  </div>
                  <div className="space-y-2">
                    {customizingProduct.variations.map((v) => {
                      const isSelected = selectedVariation?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVariation(v)}
                          className={`w-full p-3.5 rounded-xl border text-left flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'border-gray-900 bg-gray-50 ring-1 ring-gray-900'
                              : 'border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          <span className="text-gray-900">{v.name}</span>
                          <span className="text-gray-500 font-mono">
                            {v.priceDelta > 0 ? `+ R$ ${v.priceDelta.toFixed(2).replace('.', ',')}` : 'Incluso'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Additions (Optional) */}
              {customizingProduct.additions && customizingProduct.additions.length > 0 && (
                <div className="space-y-2.5">
                  <span className="block text-xs font-black text-gray-800 uppercase tracking-wider pl-0.5 font-mono">Adicionais Extras</span>
                  <div className="space-y-2">
                    {customizingProduct.additions.map((add) => {
                      const isSelected = selectedAdditions.some(item => item.id === add.id);
                      return (
                        <button
                          key={add.id}
                          onClick={() => handleToggleAddition(add)}
                          className={`w-full p-3.5 rounded-xl border text-left flex justify-between items-center text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'border-gray-900 bg-yellow-50/40 ring-1 ring-gray-900Color'
                              : 'border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-4 h-4 rounded flex items-center justify-center border text-[9px] ${
                              isSelected ? 'bg-black border-black text-white' : 'border-gray-300 bg-white'
                            }`}>
                              ✓
                            </span>
                            <span className="text-gray-900">{add.name}</span>
                          </div>
                          <span className="text-rose-600 font-mono font-extrabold">+ R$ {add.price.toFixed(2).replace('.', ',')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Special Instructions */}
              <div className="space-y-2">
                <span className="block text-xs font-black text-gray-800 uppercase tracking-wider pl-0.5 font-mono">Observações Especiais</span>
                <textarea
                  placeholder="Ex: sem cebola, sem picles, molho à parte, bem passado..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs p-3.5 border border-gray-150 rounded-xl focus:outline-none min-h-[70px] resize-none"
                  style={{ focusRingColor: theme.primaryColor }}
                />
              </div>
            </div>

            {/* Bottom Actions BAR */}
            <div className="p-4 border-t border-gray-100 bg-white flex items-center justify-between gap-4 shrink-0 shadow-lg">
              {/* Quantity Incrementor */}
              <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded-xl">
                <button
                  onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                  className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer"
                  disabled={quantity <= 1}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center font-black text-sm font-mono text-gray-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(prev => prev + 1)}
                  className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Confirm button */}
              <button
                onClick={handleConfirmAdd}
                id="btn-add-to-cart-confirm"
                className="flex-1 py-4 px-6 rounded-xl text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-all cursor-pointer whitespace-nowrap border-3 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#EA580C]"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <ShoppingBag className="w-4 h-4 stroke-[3px]" />
                Adicionar • R$ {currentTotal.toFixed(2).replace('.', ',')}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
