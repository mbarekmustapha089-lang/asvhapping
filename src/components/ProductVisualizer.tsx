import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Sparkles, Check, Image as ImageIcon } from 'lucide-react';
import { Product, ProductColor, CustomizationOptions } from '../types';
import { CLUB_INFO } from '../data/products';
import { ASV_LOGO_TRANSPARENT } from '../data/asvLogoTransparent';
import ProductCardVisual from './ProductCardVisual';

interface ProductVisualizerProps {
  product: Product;
  selectedColor: ProductColor;
  customization: CustomizationOptions;
}

export default function ProductVisualizer({
  product,
  selectedColor,
  customization
}: ProductVisualizerProps) {
  const [activeAngle, setActiveAngle] = useState<'front' | 'back' | 'detail'>('front');

  // Determine text / flock color based on garment brightness
  const isLightGarment = selectedColor.id === 'sport-white' || selectedColor.id === 'club-sand';
  const flockColor = isLightGarment ? '#581c87' : '#ffffff';
  const flockSecondary = isLightGarment ? '#7e22ce' : '#f3e8ff';

  const isVioletTee = product.id === 'asv-erima-sixwings-tee-purple' && selectedColor.id === 'club-purple';
  const isBlackTee = product.id === 'asv-erima-sixwings-tee-purple' && selectedColor.id === 'deep-black';

  return (
    <div id="product-visualizer-section" className="flex flex-col gap-4">
      {/* Main Showcase Canvas */}
      <div 
        className="relative w-full aspect-[4/4.5] sm:aspect-[4/4.2] rounded-2xl bg-neutral-100 border border-neutral-200/80 overflow-hidden flex items-center justify-center p-6 select-none transition-colors duration-300"
        style={{
          background: isLightGarment 
            ? 'radial-gradient(circle at 50% 40%, #faf5ff 0%, #f3e8ff 100%)' 
            : 'radial-gradient(circle at 50% 40%, #faf5ff 0%, #e9d5ff 100%)'
        }}
      >
        {/* Top Badges */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-purple-200 shadow-xs text-xs font-medium text-purple-950">
            <Shield className="w-3.5 h-3.5 text-purple-700" />
            <span>Erima® Teamsport • ASV Happing</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-900/80 backdrop-blur-md text-white text-xs font-medium shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Live-Vorschau</span>
          </div>
        </div>

        {/* Garment Representation */}
        <div className="relative w-full h-full max-w-[420px] max-h-[460px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {activeAngle === 'front' && (
              <motion.div
                key={`front-${product.id}-${selectedColor.id}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                {/* Official ASV Happing INTRO Shirt function */}
                {isVioletTee ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="relative w-[340px] sm:w-[380px] max-h-full aspect-square flex items-center justify-center">
                      <img
                        src="/products/26221.jpg"
                        alt="ASV Happing - INTRO Shirt function"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = 'https://api.erima-online.com/uploads/smu/custom-065e675c391fd17ed278fe1e3571316c-122116.jpg';
                        }}
                        className="w-full h-full object-contain filter drop-shadow-xl"
                      />

                      {/* Custom Player Initials placed directly under Erima in the "##" place */}
                      <div
                        id="player-initials-overlay"
                        className="absolute top-[32.5%] left-[37.8%] -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-200"
                      >
                        {customization.initials.trim() ? (
                          <span className="px-1.5 py-0.5 rounded bg-purple-950/90 text-white font-mono font-black text-[11px] sm:text-xs tracking-wider shadow-sm border border-purple-300/60 uppercase">
                            {customization.initials.trim()}
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-purple-950/40 text-white/70 font-mono font-bold text-[10px] tracking-widest border border-white/20">
                            ##
                          </span>
                        )}
                      </div>

                      {/* Custom Player Initials badge if entered */}
                      {customization.initials && (
                        <div
                          id="player-initials-corner-badge"
                          className="absolute bottom-4 right-4 pointer-events-none"
                        >
                          <span className="px-2.5 py-1 rounded-md text-xs font-mono font-black tracking-widest text-purple-950 bg-white/95 backdrop-blur-xs border border-purple-300 shadow-md uppercase">
                            Initialen: {customization.initials} (Inklusive)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : isBlackTee ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="relative w-[340px] sm:w-[380px] max-h-full aspect-square flex items-center justify-center">
                      <img
                        src="https://cdn.weplayvolleyball.de/full/E2320-schwarz.jpg"
                        alt="Erima Funktions T-Shirt Schwarz"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain filter drop-shadow-xl"
                      />

                      {customization.includeClubLogo && (
                        <div
                          id="asv-crest-overlay"
                          className="absolute top-[28%] left-[64%] w-[52px] h-[52px] sm:w-[58px] sm:h-[58px] -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                        >
                          <img
                            src={ASV_LOGO_TRANSPARENT}
                            alt="ASV Happing Wappen"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}

                      {customization.initials && (
                        <div
                          id="player-initials-overlay"
                          className="absolute top-[32%] left-[36%] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                        >
                          <span className="px-2 py-0.5 rounded text-[11px] sm:text-xs font-black tracking-widest text-white bg-black/40 backdrop-blur-xs border border-white/40 shadow-xs uppercase">
                            {customization.initials}
                          </span>
                        </div>
                      )}

                      <div
                        id="asv-sponsor-flock-overlay"
                        className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center"
                      >
                        <div className="text-sm sm:text-base font-black tracking-[0.25em] text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)] uppercase">
                          ASV HAPPING
                        </div>
                      </div>
                    </div>
                  </div>
                ) : product.imageUrl ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="relative w-[340px] sm:w-[380px] max-h-full aspect-square flex items-center justify-center">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          if (product.fallbackImageUrl && e.currentTarget.src !== product.fallbackImageUrl) {
                            e.currentTarget.src = product.fallbackImageUrl;
                          }
                        }}
                        className="w-full h-full object-contain filter drop-shadow-xl"
                      />

                      {/* Custom Player Initials badge if customized */}
                      {customization.initials && (
                        <div
                          id="player-initials-overlay"
                          className="absolute bottom-6 right-6 pointer-events-none"
                        >
                          <span className="px-2.5 py-1 rounded-md text-xs font-mono font-black tracking-widest text-purple-950 bg-white/95 backdrop-blur-xs border border-purple-300 shadow-md uppercase">
                            Initialen: {customization.initials}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* High-Fidelity Custom Render for remaining items */
                  <div className="relative w-full h-full max-w-[360px] max-h-[420px] flex items-center justify-center">
                    <ProductCardVisual
                      product={product}
                      selectedColor={selectedColor}
                      initials={customization.initials || '##'}
                      showInitials={true}
                      className="w-full h-full"
                      size="lg"
                    />
                  </div>
                )}
              </motion.div>
            )}

            {activeAngle === 'back' && (
              <motion.div
                key={`back-${selectedColor.id}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                <svg
                  viewBox="0 0 500 540"
                  className="w-full h-full drop-shadow-xl filter"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id={`garmentBackGrad-${selectedColor.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={selectedColor.hex} />
                      <stop offset="50%" stopColor={selectedColor.borderHex} />
                      <stop offset="100%" stopColor={selectedColor.hex} />
                    </linearGradient>
                    <filter id="backRelief" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="2" stdDeviation="1" floodColor="#000" floodOpacity="0.5" />
                    </filter>
                  </defs>

                  {/* Garment Silhouette Back */}
                  <path
                    d="M 175,65 
                       C 210,60 290,60 325,65 
                       L 445,135 
                       L 405,215 
                       L 360,185 
                       L 365,490 
                       C 365,495 355,500 250,500 
                       C 145,500 135,495 135,490 
                       L 140,185 
                       L 95,215 
                       L 55,135 
                       Z"
                    fill={`url(#garmentBackGrad-${selectedColor.id})`}
                    stroke={selectedColor.borderHex}
                    strokeWidth="2.5"
                  />

                  {/* Collar Back */}
                  <path
                    d="M 175,65 C 210,60 290,60 325,65 C 290,75 210,75 175,65 Z"
                    fill={selectedColor.borderHex}
                    stroke={isLightGarment ? '#94a3b8' : '#334155'}
                    strokeWidth="1.5"
                  />

                  {/* Upper Back Club Arch */}
                  {customization.includeBackClubName && (
                    <g id="back-club-name" transform="translate(250, 150)" filter="url(#backRelief)">
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        fill={flockColor}
                        fontSize="26"
                        fontWeight="900"
                        fontFamily="Impact, 'Arial Black', sans-serif"
                        letterSpacing="3"
                      >
                        ASV HAPPING
                      </text>
                    </g>
                  )}

                  {/* Custom Player Name - only shown when entered by user */}
                  {customization.playerName.trim() && (
                    <g id="back-player-name" transform="translate(250, 195)" filter="url(#backRelief)">
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        fill={flockColor}
                        fontSize="20"
                        fontWeight="800"
                        fontFamily="'Barlow Condensed', 'Arial Black', sans-serif"
                        letterSpacing="2.5"
                      >
                        {customization.playerName.trim().toUpperCase()}
                      </text>
                    </g>
                  )}

                  {/* Custom Player Number - only shown when entered by user */}
                  {customization.playerNumber.trim() && (
                    <g id="back-player-number" transform="translate(250, 310)" filter="url(#backRelief)">
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        fill={flockColor}
                        fontSize="105"
                        fontWeight="900"
                        fontFamily="'Arial Black', Impact, sans-serif"
                        letterSpacing="-2"
                      >
                        {customization.playerNumber.trim()}
                      </text>
                    </g>
                  )}

                  {/* Lower Hem Erima Tag */}
                  <g transform="translate(145, 480)">
                    <rect x="0" y="0" width="28" height="11" rx="2" fill="#1e1b4b" stroke="#ffffff" strokeWidth="0.5" />
                    <text x="14" y="8" textAnchor="middle" fill="#ffffff" fontSize="6" fontWeight="bold" letterSpacing="0.5">
                      ERIMA
                    </text>
                  </g>
                </svg>
              </motion.div>
            )}

            {activeAngle === 'detail' && (
              <motion.div
                key={`detail-${selectedColor.id}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="w-28 h-28 mb-4 p-3 rounded-2xl bg-white shadow-md border border-purple-100 flex items-center justify-center">
                  <img
                    src={ASV_LOGO_TRANSPARENT}
                    alt="ASV Happing Wappen freigestellt"
                    className="w-full h-full object-contain"
                  />
                </div>
                <h4 className="text-base font-bold text-neutral-900">
                  Offizieller ASV Happing Vereinsflock
                </h4>
                <p className="text-xs text-neutral-600 max-w-xs mt-1 leading-relaxed">
                  Freigestelltes Wappen ohne störenden weißen Hintergrund. Hochwertiger, langlebiger OEKO-TEX® Textiltransfer direkt auf dem Erima® Funktionsgewebe.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  <span className="px-2.5 py-1 rounded-full bg-purple-50 text-[11px] font-semibold text-purple-800 border border-purple-200">
                    Erima® Quick-Dry
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-semibold text-neutral-700">
                    40°C Waschbeständig
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-neutral-100 text-[11px] font-semibold text-neutral-700">
                    Initialen & Nummernflock
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Floating Customization Status */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur-md shadow-xs border border-neutral-200 text-neutral-700 font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedColor.hex }}></span>
            <span>{selectedColor.name}</span>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-white/90 backdrop-blur-md shadow-xs border border-neutral-200 text-neutral-700 font-medium">
            {customization.initials ? `Initialen: ${customization.initials}` : 'Vereinsedition'}
          </div>
        </div>
      </div>

      {/* Angle Selector Thumbnails */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveAngle('front')}
          className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeAngle === 'front'
              ? 'border-purple-600 bg-purple-50/50 text-purple-900 shadow-xs ring-1 ring-purple-600/30'
              : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>Vorderansicht</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveAngle('back')}
          className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeAngle === 'back'
              ? 'border-purple-600 bg-purple-50/50 text-purple-900 shadow-xs ring-1 ring-purple-600/30'
              : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Rückseite & Flock</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveAngle('detail')}
          className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeAngle === 'detail'
              ? 'border-purple-600 bg-purple-50/50 text-purple-900 shadow-xs ring-1 ring-purple-600/30'
              : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Wappen-Details</span>
        </button>
      </div>
    </div>
  );
}
