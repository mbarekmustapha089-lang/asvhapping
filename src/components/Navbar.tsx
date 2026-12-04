import { useState } from 'react';
import { ShoppingBag, Shield, Clock, MapPin, ChevronDown, Sparkles } from 'lucide-react';
import { CLUB_INFO } from '../data/products';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  clubName: string;
  onUpdateClubName: (name: string) => void;
  onOpenAdmin: () => void;
  showAnnouncement?: boolean;
  announcementText?: string;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  clubName,
  onUpdateClubName,
  onOpenAdmin,
  showAnnouncement = true,
  announcementText = 'Bestellrunde für die Saison 2026/27 ist eröffnet'
}: NavbarProps) {
  const [isEditingClub, setIsEditingClub] = useState(false);
  const [tempName, setTempName] = useState(clubName);

  const handleSaveClub = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      onUpdateClubName(tempName.trim());
    }
    setIsEditingClub(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      {/* Top Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-neutral-900 text-neutral-200 text-xs py-1.5 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="font-semibold text-white">Offizieller Vereinsshop:</span>
              <span className="hidden sm:inline text-neutral-300">
                {announcementText}
              </span>
              <span className="sm:hidden text-neutral-300 truncate max-w-[200px]">
                {announcementText}
              </span>
            </div>

            <button
              onClick={onOpenAdmin}
              className="text-[11px] text-purple-300 hover:text-white transition-colors flex items-center gap-1 font-medium cursor-pointer"
              title="Admin-Bereich öffnen"
            >
              <Shield className="w-3 h-3 text-purple-400" />
              <span>Admin-Portal</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Club Brand Logo & Title */}
        <div className="flex items-center gap-3">
          {/* Official ASV Happing Photo Logo */}
          <div className="relative w-11 h-11 rounded-xl bg-white border border-purple-200 shadow-xs flex items-center justify-center p-0.5 overflow-hidden shrink-0">
            <img
              src={CLUB_INFO.logoUrl}
              alt="ASV Happing e.V. Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-bold text-neutral-900 tracking-tight">
                {clubName}
              </span>
              <button
                type="button"
                onClick={() => setIsEditingClub(!isEditingClub)}
                className="text-[11px] px-1.5 py-0.5 rounded-md bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-medium transition-colors"
                title="Vereinsnamen anpassen"
              >
                Team anpassen
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 flex items-center gap-1.5">
              <span>Ausrüster: <strong>{CLUB_INFO.partnerBrand}</strong></span>
              <span>•</span>
              <span className="text-purple-700 font-medium">Mitglieder-Konditionen</span>
            </p>
          </div>
        </div>

        {/* Center Quick Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-neutral-600">
          <a href="#product-main" className="text-neutral-900 font-semibold hover:text-purple-700 transition-colors">
            Community 2.0 Tee
          </a>
          <a href="#team-collection" className="hover:text-purple-700 transition-colors">
            Vereinskollektion
          </a>
          <a href="#customization-options" className="hover:text-purple-700 transition-colors">
            Veredelung & Flock
          </a>
          <a href="#club-pickup" className="hover:text-purple-700 transition-colors">
            Abholung & Info
          </a>
        </nav>

        {/* Actions: Admin & Cart Trigger */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-100 hover:bg-purple-100 text-neutral-700 hover:text-purple-900 transition-all text-xs font-semibold cursor-pointer border border-neutral-200/80"
            title="Shop-Verwaltung & Bestellungen"
          >
            <Shield className="w-3.5 h-3.5 text-purple-700" />
            <span className="hidden sm:inline">Admin</span>
          </button>

          <button
            type="button"
            id="open-cart-button"
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-950 text-white hover:bg-purple-900 transition-all shadow-xs text-xs font-semibold cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Warenkorb</span>
            {cartCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-purple-600 text-white text-[11px] font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Edit Club Name Modal / Bar */}
      {isEditingClub && (
        <div className="bg-purple-50/90 border-t border-b border-purple-200 px-4 py-2 text-xs">
          <form
            onSubmit={handleSaveClub}
            className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 justify-between"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span className="font-semibold text-purple-900">
                Vereinsshop für dein eigenes Team personalisieren:
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder="z.B. ASV Jugend, Freizeit-Team..."
                className="px-3 py-1 bg-white border border-purple-300 rounded-lg text-xs text-neutral-900 focus:outline-purple-600 w-64"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-purple-700 text-white rounded-lg font-semibold hover:bg-purple-800 transition-colors"
              >
                Übernehmen
              </button>
              <button
                type="button"
                onClick={() => setIsEditingClub(false)}
                className="px-2 py-1 text-neutral-600 hover:text-neutral-900"
              >
                Abbrechen
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
}
