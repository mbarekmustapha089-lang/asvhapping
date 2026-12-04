import { Shield, Mail, Phone, MapPin, Clock, Heart, Lock } from 'lucide-react';
import { CLUB_INFO } from '../data/products';

interface ClubFooterProps {
  clubName: string;
  onOpenAdmin?: () => void;
}

export default function ClubFooter({ clubName, onOpenAdmin }: ClubFooterProps) {
  return (
    <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-800 text-xs mt-16">
      {/* Top Banner */}
      <div className="border-b border-neutral-800/80 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-purple-300 shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Vereinsheim & Abholung</div>
              <p className="text-neutral-400 text-[11px] mt-0.5">
                {CLUB_INFO.pickupPoint}
              </p>
              <p className="text-neutral-500 text-[11px]">
                {CLUB_INFO.pickupTimes}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-white shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Offizieller Teampartner</div>
              <p className="text-neutral-400 text-[11px] mt-0.5">
                Original {CLUB_INFO.partnerBrand} Ausrüstung mit offiziellem Vereinsflock
              </p>
              <p className="text-neutral-500 text-[11px]">
                OEKO-TEX® Standard 100 Veredelung
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-purple-300 shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Fragen zu Größen oder Sammelorder?</div>
              <p className="text-neutral-400 text-[11px] mt-0.5">
                shop-betreuung@asv-happing.de
              </p>
              <p className="text-neutral-500 text-[11px]">
                Wir unterstützen Trainer & Betreuer gerne bei Teambestellungen
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
        <div className="flex items-center gap-2.5">
          <img
            src={CLUB_INFO.logoUrl}
            alt="ASV Happing Logo"
            referrerPolicy="no-referrer"
            className="w-6 h-6 object-contain rounded-md bg-white p-0.5 shadow-2xs"
          />
          <span>© 2025 {clubName} • Offizieller Vereinsshop</span>
        </div>

        <div className="flex items-center gap-6">
          <span className="hover:text-neutral-300 cursor-pointer transition-colors">
            Größentabelle
          </span>
          <span className="hover:text-neutral-300 cursor-pointer transition-colors">
            Widerruf & Umtausch von Veredelungen
          </span>
          <span className="hover:text-neutral-300 cursor-pointer transition-colors">
            Impressum & Datenschutz
          </span>
          {onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3 text-purple-400" />
              <span>Admin-Bereich</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
