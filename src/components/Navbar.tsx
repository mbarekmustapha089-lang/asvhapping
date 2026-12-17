import { ShoppingBag } from 'lucide-react';
import { CLUB_INFO } from '../data/products';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  clubName: string;
  onUpdateClubName: (name: string) => void;
  showAnnouncement?: boolean;
  announcementText?: string;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  clubName,
  showAnnouncement = true,
  announcementText = 'Bestellrunde für die Saison 2026/27 ist eröffnet'
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      {showAnnouncement && (
        <div className="bg-neutral-900 text-neutral-200 text-xs py-1.5 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="font-semibold text-white">Offizieller Vereinsshop:</span>
              <span className="hidden sm:inline text-neutral-300">{announcementText}</span>
              <span className="sm:hidden text-neutral-300 truncate max-w-[200px]">{announcementText}</span>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-xl bg-white border border-purple-200 shadow-xs flex items-center justify-center p-0.5 overflow-hidden shrink-0">
            <img src={CLUB_INFO.logoUrl} alt="ASV Happing e.V. Logo" referrerPolicy="no-referrer" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="text-sm sm:text-base font-bold text-neutral-900 tracking-tight">{clubName}</span>
            <p className="text-[11px] text-neutral-500">Ausrüster: <strong>TH Sportwelt</strong></p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-neutral-600">
          <a href="#team-collection" className="hover:text-purple-700 transition-colors">Vereinskollektion</a>
          <a href="#customization-options" className="hover:text-purple-700 transition-colors">Veredelung & Flock</a>
          <a href="#club-pickup" className="hover:text-purple-700 transition-colors">Abholung & Info</a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button type="button" id="open-cart-button" onClick={onOpenCart} className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-950 text-white hover:bg-purple-900 transition-all shadow-xs text-xs font-semibold cursor-pointer">
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Warenkorb</span>
            {cartCount > 0 && <span className="ml-1 px-1.5 py-0.2 rounded-full bg-purple-600 text-white text-[11px] font-bold">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
