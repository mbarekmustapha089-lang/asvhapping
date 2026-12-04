import { useState } from 'react';
import { ArrowUpRight, Shield, Layers, Sparkles } from 'lucide-react';
import { Product } from '../types';
import ProductCardVisual from './ProductCardVisual';

interface TeamCollectionGridProps {
  products: Product[];
  currentProductId: string;
  onSelectProduct: (product: Product) => void;
}

export default function TeamCollectionGrid({
  products,
  currentProductId,
  onSelectProduct
}: TeamCollectionGridProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', name: 'Alle Artikel', count: products.length },
    { id: 'Trikots & Funktionsshirts', name: 'Trikots & Shirts', count: products.filter(p => p.category === 'Trikots & Funktionsshirts' || p.category === 'Poloshirts').length },
    { id: 'Hoodies & Pullover', name: 'Hoodies & Pullover', count: products.filter(p => p.category === 'Hoodies & Pullover').length },
    { id: 'Trainingstops & Jacken', name: 'Jacken & Tops', count: products.filter(p => p.category === 'Trainingstops & Jacken').length },
    { id: 'Hosen_Shorts', name: 'Hosen & Shorts', count: products.filter(p => p.category === 'Kurzhosen' || p.category === 'Hosen').length },
    { id: 'Taschen & Ausrüstung', name: 'Taschen & Zubehör', count: products.filter(p => p.category === 'Taschen & Ausrüstung').length }
  ];

  const filteredProducts = products.filter(item => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'Trikots & Funktionsshirts') return item.category === 'Trikots & Funktionsshirts' || item.category === 'Poloshirts';
    if (activeCategory === 'Hosen_Shorts') return item.category === 'Kurzhosen' || item.category === 'Hosen';
    if (activeCategory === 'Taschen & Ausrüstung') return item.category === 'Taschen & Ausrüstung';
    return item.category === activeCategory;
  });

  return (
    <section id="team-collection" className="py-12 border-t border-neutral-200">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-purple-800 uppercase tracking-wider mb-1">
            <Shield className="w-3.5 h-3.5 text-purple-700" />
            <span>Offizielle Erima® Teamwear Kollektion 2026/27</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight">
            Offizielle Vereinsartikel & Teamkollektion
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Alle Textilien und Taschen mit offiziellem ASV Happing Vereinsflock & personalisierbaren Initialen
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-bold text-purple-900">
          <Sparkles className="w-3.5 h-3.5 text-purple-700" />
          <span>{products.length} Artikel verfügbar</span>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-purple-900 text-white shadow-xs'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              <span>{cat.name}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-purple-800 text-purple-200' : 'bg-neutral-200 text-neutral-600'}`}>
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredProducts.map((item) => {
          const isCurrent = item.id === currentProductId;
          return (
            <div
              key={item.id}
              className={`group rounded-2xl border p-4 transition-all duration-200 flex flex-col justify-between ${
                isCurrent
                  ? 'border-purple-600 bg-purple-50/25 ring-2 ring-purple-600/30 shadow-sm'
                  : 'border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-md'
              }`}
            >
              <div>
                {/* Visual Card Header */}
                <div className="aspect-square rounded-xl bg-neutral-50 border border-neutral-200/80 p-3 flex flex-col items-center justify-center relative overflow-hidden group-hover:bg-neutral-100/70 transition-colors">
                  {/* High-Fidelity Product Visual with ASV Crest & Erima Wing */}
                  <div className="w-full h-full flex items-center justify-center">
                    <ProductCardVisual
                      product={item}
                      showInitials={true}
                      initials="##"
                      size="md"
                    />
                  </div>

                  {/* Color Swatches Indicator */}
                  <div className="absolute bottom-2.5 right-2.5 flex items-center -space-x-1 z-10">
                    {item.colors.slice(0, 3).map((c) => (
                      <span
                        key={c.id}
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                    {item.colors.length > 3 && (
                      <span className="w-3.5 h-3.5 rounded-full bg-neutral-200 border border-white text-[8px] flex items-center justify-center font-bold text-neutral-700">
                        +{item.colors.length - 3}
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="mt-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    <span>{item.brand}</span>
                    <span className="text-neutral-500 font-mono">{item.sku}</span>
                  </div>
                  <h3 className="text-xs font-bold text-neutral-900 group-hover:text-purple-700 transition-colors line-clamp-2 leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-[11px] text-neutral-500 line-clamp-1">
                    {item.tagline}
                  </p>
                </div>
              </div>

              {/* Price & Action */}
              <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
                <div>
                  <div className="text-sm font-black text-neutral-900">
                    {item.kidsPrice && item.adultPrice && item.kidsPrice !== item.adultPrice ? (
                      <span>ab {item.kidsPrice.toFixed(2)} €</span>
                    ) : (
                      <span>{item.price.toFixed(2)} €</span>
                    )}
                  </div>
                  {item.kidsPrice && item.adultPrice && item.kidsPrice !== item.adultPrice ? (
                    <div className="text-[10px] text-purple-700 font-medium">
                      Kinder {item.kidsPrice.toFixed(2)} € • Erw. {item.adultPrice.toFixed(2)} €
                    </div>
                  ) : item.originalPrice ? (
                    <div className="text-[10px] text-neutral-400 line-through">
                      UVP {item.originalPrice.toFixed(2)} €
                    </div>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectProduct(item);
                    const mainElement = document.getElementById('product-main');
                    if (mainElement) {
                      mainElement.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    isCurrent
                      ? 'bg-purple-700 text-white shadow-xs'
                      : 'bg-neutral-900 text-white hover:bg-purple-800'
                  }`}
                >
                  <span>{isCurrent ? 'Ausgewählt' : 'Anpassen'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
