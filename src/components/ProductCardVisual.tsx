import { Product, ProductColor } from '../types';
import { ASV_LOGO_TRANSPARENT } from '../data/asvLogoTransparent';

interface ProductVisualProps {
  product: Product;
  selectedColor?: ProductColor;
  initials?: string;
  showInitials?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function ProductCardVisual({
  product,
  selectedColor,
  initials,
  showInitials = true,
  className = 'w-full h-full',
  size = 'md'
}: ProductVisualProps) {
  const color = selectedColor || product.colors[0];
  const type = product.productType || 'tshirt';
  const isLight = color.hex === '#ffffff' || color.id === 'sport-white' || color.id === 'club-sand';
  const accentColor = isLight ? '#581c87' : '#ffffff';
  const displayInitials = initials?.trim() || '##';

  // For the main violet team tee with color variants
  if (product.id === 'asv-erima-sixwings-tee-purple') {
    if (color.id === 'club-purple') {
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <img
            src={product.imageUrl || '/products/26221.jpg'}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={(e) => {
              if (product.fallbackImageUrl) {
                e.currentTarget.src = product.fallbackImageUrl;
              }
            }}
            className="w-full h-full object-contain filter drop-shadow-md transition-transform duration-300 group-hover:scale-105"
          />
          {showInitials && initials && initials.trim() !== '##' && (
            <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-purple-950/80 backdrop-blur-xs text-[10px] font-mono font-bold text-white shadow-xs border border-purple-400/30">
              {initials.trim()}
            </div>
          )}
        </div>
      );
    }

    if (color.id === 'deep-black') {
      return (
        <div className={`relative flex items-center justify-center ${className}`}>
          <img
            src="/products/tee-schwarz.jpg"
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = 'https://cdn.weplayvolleyball.de/full/E2320-schwarz.jpg';
            }}
            className="w-full h-full object-contain filter drop-shadow-lg"
          />
          {/* Transparent ASV Happing Crest on chest */}
          <div className="absolute top-[28%] left-[64%] w-[16%] aspect-square -translate-x-1/2 -translate-y-1/2 pointer-events-none drop-shadow">
            <img src={ASV_LOGO_TRANSPARENT} alt="ASV Happing" className="w-full h-full object-contain" />
          </div>
          {/* Initials on right chest */}
          {showInitials && (
            <div className="absolute top-[30%] left-[36%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
              <span className="font-mono font-black text-[10px] sm:text-xs tracking-wider text-white drop-shadow">
                {displayInitials}
              </span>
            </div>
          )}
        </div>
      );
    }
  }

  // For all products with an authentic club photo (Rolli, TS Hoody, TS Poloshirt, INTRO Jacket, INTRO Top, INTRO Shorts, INTRO Pants, SIX WINGS Sporttasche, etc.)
  if (product.imageUrl) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (product.fallbackImageUrl && e.currentTarget.src !== product.fallbackImageUrl) {
              e.currentTarget.src = product.fallbackImageUrl;
            }
          }}
          className="w-full h-full object-contain filter drop-shadow-md transition-transform duration-300 group-hover:scale-105"
        />
        {showInitials && initials && initials.trim() !== '##' && (
          <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-purple-950/80 backdrop-blur-xs text-[10px] font-mono font-bold text-white shadow-xs border border-purple-400/30">
            {initials.trim()}
          </div>
        )}
      </div>
    );
  }

  // High-fidelity custom rendering for all 16 items matching the uploaded photos
  return (
    <div className={`relative flex items-center justify-center p-2 select-none ${className}`}>
      <svg
        viewBox="0 0 200 240"
        className="w-full h-full object-contain filter drop-shadow-md transition-transform duration-200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id={`shadow-${product.id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.15" />
          </filter>
          <linearGradient id={`grad-${product.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color.hex} />
            <stop offset="100%" stopColor={color.borderHex || color.hex} />
          </linearGradient>
        </defs>

        {/* ================= T-SHIRT (White / Custom) ================= */}
        {type === 'tshirt' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Base T-Shirt Body */}
            <path
              d="M 68,36 C 80,48 120,48 132,36 L 180,68 L 158,104 L 140,92 L 140,210 L 60,210 L 60,92 L 42,104 L 20,68 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Crewneck Collar */}
            <path
              d="M 68,36 C 80,50 120,50 132,36 C 124,30 76,30 68,36 Z"
              fill={isLight ? '#f1f5f9' : '#3b0764'}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Erima branding text */}
            <text x="68" y="74" fill={accentColor} fontSize="8" fontWeight="bold" fontFamily="sans-serif">
              erima
            </text>
            {/* Initials ## on right chest */}
            {showInitials && (
              <text x="68" y="90" fill={accentColor} fontSize="12" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
            {/* Left chest crest */}
            <g transform="translate(112, 60) scale(0.09)">
              <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
            </g>
          </g>
        )}

        {/* ================= POLOSHIRT (WA0058) ================= */}
        {type === 'polo' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Body */}
            <path
              d="M 66,38 C 82,46 118,46 134,38 L 182,70 L 160,106 L 142,94 L 142,212 L 58,212 L 58,94 L 40,106 L 18,70 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Polo Placket & Collar */}
            <path d="M 66,36 L 90,62 L 95,108 L 105,108 L 110,62 L 134,36 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <path d="M 62,34 L 88,58 L 100,52 L 112,58 L 138,34 L 100,26 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" />
            {/* Buttons */}
            <circle cx="100" cy="74" r="1.8" fill="#64748b" />
            <circle cx="100" cy="88" r="1.8" fill="#64748b" />
            <circle cx="100" cy="100" r="1.8" fill="#64748b" />
            {/* Erima Shoulder Wordmark */}
            <text x="56" y="52" fill="#94a3b8" fontSize="7" fontWeight="bold" transform="rotate(-20 56 52)">
              erima
            </text>
            {/* Initials ## on right chest */}
            {showInitials && (
              <text x="68" y="88" fill="#1e293b" fontSize="13" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
            {/* Left chest crest */}
            <g transform="translate(114, 62) scale(0.09)">
              <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
            </g>
          </g>
        )}

        {/* ================= HOODIE SAND (WA0059) ================= */}
        {type === 'hoodie' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Sleeves & Body */}
            <path
              d="M 64,44 C 80,48 120,48 136,44 L 186,84 L 160,190 L 140,184 L 140,214 L 60,214 L 60,184 L 40,190 L 14,84 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Hood outline & drawstrings */}
            <path d="M 68,44 C 64,16 136,16 132,44 C 118,54 82,54 68,44 Z" fill="#dfd6cb" stroke="#c6b9aa" strokeWidth="1.5" />
            <line x1="88" y1="52" x2="88" y2="100" stroke="#78716c" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="112" y1="52" x2="112" y2="100" stroke="#78716c" strokeWidth="1.5" strokeLinecap="round" />
            {/* Centered ASV Happing Crest */}
            <g transform="translate(86, 74) scale(0.1)">
              <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
            </g>
            {/* Kangaroo Front Pocket */}
            <path d="M 72,138 L 128,138 L 138,186 L 62,186 Z" fill="#ddd4c7" stroke="#b5a999" strokeWidth="1.2" />
            {/* Initials ## on bottom pocket */}
            {showInitials && (
              <text x="74" y="174" fill="#581c87" fontSize="12" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
          </g>
        )}

        {/* ================= SWEATSHIRT / CREWNECK (WA0043, WA0044) ================= */}
        {type === 'sweatshirt' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Body & Long sleeves */}
            <path
              d="M 66,40 C 82,48 118,48 134,40 L 186,80 L 162,192 L 142,186 L 142,212 L 58,212 L 58,186 L 38,192 L 14,80 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Collar */}
            <path d="M 66,40 C 82,52 118,52 134,40 C 122,34 78,34 66,40 Z" fill={isLight ? '#ddd4c7' : '#3b0764'} stroke={color.borderHex} strokeWidth="1.5" />
            {/* Erima Wing Accents on Sleeves if purple */}
            {!isLight && (
              <>
                <polygon points="26,88 38,98 28,108 20,98" fill="#ffffff" />
                <polygon points="174,88 162,98 172,108 180,98" fill="#ffffff" />
              </>
            )}
            {/* Crest - Centered if Sand, or Chest if Violett */}
            {isLight ? (
              <>
                <g transform="translate(86, 68) scale(0.1)">
                  <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
                </g>
                {showInitials && (
                  <text x="68" y="180" fill="#581c87" fontSize="12" fontWeight="900" fontFamily="monospace">
                    {displayInitials}
                  </text>
                )}
              </>
            ) : (
              <>
                <g transform="translate(112, 60) scale(0.09)">
                  <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
                </g>
                <polygon points="68,66 76,60 84,66 76,74" fill="#ffffff" />
                {showInitials && (
                  <text x="68" y="88" fill="#ffffff" fontSize="12" fontWeight="900" fontFamily="monospace">
                    {displayInitials}
                  </text>
                )}
              </>
            )}
          </g>
        )}

        {/* ================= 1/4-ZIP TRAINING TOP (WA0051, WA0056) ================= */}
        {type === 'quarterzip' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Body & Sleeves */}
            <path
              d="M 64,36 C 80,44 120,44 136,36 L 186,76 L 160,190 L 140,184 L 140,212 L 60,212 L 60,184 L 40,190 L 14,76 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Standup Collar & Zipper */}
            <path d="M 74,32 L 86,18 L 114,18 L 126,32 L 100,42 Z" fill={isLight ? '#f8fafc' : '#4a044e'} stroke={color.borderHex} strokeWidth="1.5" />
            <line x1="100" y1="32" x2="100" y2="82" stroke={isLight ? '#475569' : '#ffffff'} strokeWidth="2" strokeLinecap="round" />
            <circle cx="100" cy="84" r="2.5" fill={isLight ? '#1e293b' : '#ffffff'} />
            {/* White side/sleeve wings */}
            <polygon points="26,88 38,98 28,108 20,98" fill={isLight ? '#581c87' : '#ffffff'} />
            <polygon points="174,88 162,98 172,108 180,98" fill={isLight ? '#581c87' : '#ffffff'} />
            {/* Left chest crest */}
            <g transform="translate(112, 58) scale(0.09)">
              <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
            </g>
            {/* Initials ## on right chest */}
            {showInitials && (
              <text x="68" y="86" fill={accentColor} fontSize="12" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
          </g>
        )}

        {/* ================= PRESENTATION JACKET (WA0063) ================= */}
        {type === 'jacket' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Body & Sleeves */}
            <path
              d="M 64,36 C 80,44 120,44 136,36 L 186,76 L 160,190 L 140,184 L 140,214 L 60,214 L 60,184 L 40,190 L 14,76 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Standup Collar */}
            <path d="M 74,32 L 86,18 L 114,18 L 126,32 L 100,42 Z" fill="#3b0764" stroke="#2e0249" strokeWidth="1.5" />
            {/* Full Front White Zipper */}
            <line x1="100" y1="22" x2="100" y2="214" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="100" cy="46" r="3" fill="#ffffff" />
            {/* Side White Panels & Chevrons */}
            <path d="M 40,78 L 48,120 L 34,136 Z" fill="#ffffff" />
            <path d="M 160,78 L 152,120 L 166,136 Z" fill="#ffffff" />
            {/* Wing logo on right chest */}
            <polygon points="68,64 76,58 84,64 76,72" fill="#ffffff" />
            {/* Crest on left chest */}
            <g transform="translate(112, 58) scale(0.09)">
              <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
            </g>
            {/* Initials ## on right chest */}
            {showInitials && (
              <text x="68" y="86" fill="#ffffff" fontSize="12" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
          </g>
        )}

        {/* ================= TANK TOP / SLEEVELESS (WA0054, WA0065) ================= */}
        {(type === 'tanktop' || type === 'baselayer') && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Sleeveless body */}
            <path
              d="M 64,32 C 80,48 120,48 136,32 L 156,48 C 140,84 140,94 144,116 L 144,212 L 56,212 L 56,116 C 60,94 60,84 44,48 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Collar & Armhole trim */}
            <path d="M 64,32 C 80,50 120,50 136,32" fill="none" stroke="#e2e8f0" strokeWidth="2" />
            {/* Erima Wordmark / Wing */}
            <text x="68" y="68" fill={accentColor} fontSize="8" fontWeight="bold">
              erima
            </text>
            {/* Crest */}
            {type !== 'baselayer' && (
              <g transform="translate(112, 54) scale(0.09)">
                <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
              </g>
            )}
            {/* Initials ## */}
            {showInitials && type !== 'baselayer' && (
              <text x="68" y="84" fill={accentColor} fontSize="12" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
          </g>
        )}

        {/* ================= SHORTS (WA0048) ================= */}
        {type === 'shorts' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Waistband */}
            <rect x="42" y="34" width="116" height="16" rx="3" fill="#262626" stroke="#404040" strokeWidth="1" />
            {/* Shorts Legs */}
            <path
              d="M 42,48 L 32,168 L 94,168 L 100,108 L 106,168 L 168,168 L 158,48 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Side White Chevrons */}
            <polygon points="34,80 39,94 33,108" fill="#ffffff" />
            <polygon points="32,112 37,126 31,140" fill="#ffffff" />
            <polygon points="166,80 161,94 167,108" fill="#ffffff" />
            <polygon points="168,112 163,126 169,140" fill="#ffffff" />
            {/* Initials ## on bottom leg */}
            {showInitials && (
              <text x="50" y="156" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
          </g>
        )}

        {/* ================= PANTS (WA0047) ================= */}
        {type === 'pants' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Waistband */}
            <rect x="54" y="24" width="92" height="14" rx="2" fill="#262626" stroke="#404040" strokeWidth="1" />
            {/* Tapered Legs */}
            <path
              d="M 54,36 L 46,118 L 62,224 L 88,224 L 100,108 L 112,224 L 138,224 L 154,118 L 146,36 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Side White Wings along calves */}
            <path d="M 48,96 L 52,148 L 47,152 Z" fill="#ffffff" />
            <path d="M 152,96 L 148,148 L 153,152 Z" fill="#ffffff" />
            {/* Initials ## on thigh */}
            {showInitials && (
              <text x="62" y="78" fill="#ffffff" fontSize="12" fontWeight="900" fontFamily="monospace">
                {displayInitials}
              </text>
            )}
          </g>
        )}

        {/* ================= SPORTTASCHE / BAG (WA0057) ================= */}
        {type === 'bag' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Top Handles */}
            <path d="M 70,68 C 70,22 130,22 130,68" fill="none" stroke="#262626" strokeWidth="7" strokeLinecap="round" />
            <rect x="88" y="26" width="24" height="10" rx="3" fill="#404040" />
            {/* Main Bag Body */}
            <rect x="24" y="64" width="152" height="92" rx="14" fill="#171717" stroke="#262626" strokeWidth="1.5" />
            {/* Shoulder strap */}
            <path d="M 28,78 C 60,116 140,116 172,78" fill="none" stroke="#333333" strokeWidth="8" />
            <rect x="82" y="98" width="36" height="14" rx="4" fill="#1f1f1f" stroke="#404040" strokeWidth="1" />
            {/* Erima Wordmark */}
            <text x="100" y="86" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
              erima
            </text>
            {/* Side Wings */}
            <polygon points="152,86 162,94 154,102" fill="#ffffff" />
            <polygon points="154,104 164,112 156,120" fill="#ffffff" />
            {/* ASV Crest on shoulder pad */}
            <g transform="translate(90, 94) scale(0.07)">
              <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
            </g>
            {/* Separate Bottom Shoe Compartment */}
            <path d="M 24,152 L 176,152 L 176,196 C 176,204 168,208 160,208 L 40,208 C 32,208 24,204 24,196 Z" fill="#0f0f0f" stroke="#262626" strokeWidth="1.5" />
            <line x1="26" y1="152" x2="174" y2="152" stroke="#525252" strokeWidth="1.5" strokeDasharray="3 2" />
            {/* Initials ## on bottom compartment */}
            {showInitials && (
              <text x="100" y="186" fill="#ffffff" fontSize="14" fontWeight="900" fontFamily="monospace" textAnchor="middle">
                {displayInitials}
              </text>
            )}
          </g>
        )}

        {/* ================= RUCKSACK / BACKPACK (WA0066) ================= */}
        {type === 'backpack' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Top Loop */}
            <path d="M 84,40 C 84,18 116,18 116,40" fill="none" stroke="#262626" strokeWidth="5" />
            {/* Main Rounded Body */}
            <path
              d="M 50,68 C 50,38 150,38 150,68 L 158,168 L 42,168 Z"
              fill="#171717"
              stroke="#262626"
              strokeWidth="1.5"
            />
            {/* Front Elastic Cords */}
            <path d="M 52,106 L 148,138 L 52,154 L 148,110" fill="none" stroke="#404040" strokeWidth="1.5" />
            {/* Side Chevrons */}
            <polygon points="138,104 148,112 140,120" fill="#ffffff" />
            <polygon points="140,122 150,130 142,138" fill="#ffffff" />
            {/* ASV Crest centered on front */}
            <g transform="translate(86, 68) scale(0.1)">
              <image href={ASV_LOGO_TRANSPARENT} width="278" height="294" />
            </g>
            {/* Bottom Shoe Compartment */}
            <path d="M 42,168 L 158,168 L 154,208 C 154,214 146,218 138,218 L 62,218 C 54,218 46,214 46,208 Z" fill="#0a0a0a" stroke="#262626" strokeWidth="1.5" />
            {/* Initials ## and Erima print */}
            {showInitials && (
              <text x="100" y="194" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="monospace" textAnchor="middle">
                {displayInitials}
              </text>
            )}
            <text x="100" y="210" fill="#ffffff" fontSize="8" fontWeight="bold" textAnchor="middle">
              erima
            </text>
          </g>
        )}

        {/* ================= SOCKEN ================= */}
        {type === 'socks' && (
          <g filter={`url(#shadow-${product.id})`}>
            {/* Pair of Team Socks */}
            <path
              d="M 54,40 L 86,40 L 86,130 C 86,146 102,156 116,156 C 126,156 130,162 130,172 C 130,182 116,186 102,186 C 68,186 54,156 54,136 Z"
              fill={`url(#grad-${product.id})`}
              stroke={color.borderHex}
              strokeWidth="1.5"
            />
            {/* Cuff Stripes */}
            <rect x="54" y="48" width="32" height="6" fill={accentColor} />
            <rect x="54" y="58" width="32" height="4" fill={accentColor} opacity="0.8" />
            {/* ASV Text */}
            <text x="70" y="86" fill={accentColor} fontSize="9" fontWeight="900" textAnchor="middle">
              ASV
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
