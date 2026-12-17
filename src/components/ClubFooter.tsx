import { useState } from 'react';
import { Shield, Mail, MapPin, Lock, X } from 'lucide-react';
import { CLUB_INFO } from '../data/products';

type InfoPage = 'returns' | 'legal' | null;

interface ClubFooterProps {
  clubName: string;
  onOpenAdmin?: () => void;
  onOpenSizeGuide: () => void;
}

export default function ClubFooter({ clubName, onOpenAdmin, onOpenSizeGuide }: ClubFooterProps) {
  const [infoPage, setInfoPage] = useState<InfoPage>(null);

  return (
    <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-800 text-xs mt-16">
      <div className="border-b border-neutral-800/80 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-purple-300 shrink-0"><MapPin className="w-4 h-4" /></div>
            <div><div className="font-bold text-white text-xs">Vereinsheim & Abholung</div><p className="text-neutral-400 text-[11px] mt-0.5">{CLUB_INFO.pickupPoint}</p><p className="text-neutral-500 text-[11px]">{CLUB_INFO.pickupTimes}</p></div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-white shrink-0"><Shield className="w-4 h-4" /></div>
            <div><div className="font-bold text-white text-xs">Ausrüster: TH Sportwelt</div><p className="text-neutral-400 text-[11px] mt-0.5">Teamwear, Textildruck und Veredelung</p><p className="text-neutral-500 text-[11px]">Für den ASV Happing</p></div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-purple-300 shrink-0"><Mail className="w-4 h-4" /></div>
            <div><div className="font-bold text-white text-xs">Fragen zu Größen oder Sammelorder?</div><p className="text-neutral-400 text-[11px] mt-0.5">th-sportwelt@outlook.de</p><p className="text-neutral-500 text-[11px]">Wir unterstützen Trainer & Betreuer gerne bei Teambestellungen</p></div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
        <div className="flex items-center gap-2.5"><img src={CLUB_INFO.logoUrl} alt="ASV Happing Logo" referrerPolicy="no-referrer" className="w-6 h-6 object-contain rounded-md bg-white p-0.5 shadow-2xs" /><span>© 2026 {clubName} • Offizieller Vereinsshop</span></div>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <button onClick={onOpenSizeGuide} className="hover:text-white transition-colors">Größentabelle</button>
          <button onClick={() => setInfoPage('returns')} className="hover:text-white transition-colors">Widerruf & Umtausch von Veredelungen</button>
          <button onClick={() => setInfoPage('legal')} className="hover:text-white transition-colors">Impressum & Datenschutz</button>
          {onOpenAdmin && <button onClick={onOpenAdmin} className="flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors"><Lock className="w-3 h-3 text-purple-400" /><span>Admin-Bereich</span></button>}
        </div>
      </div>

      {infoPage && <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setInfoPage(null)}>
        <section role="dialog" aria-modal="true" className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 text-neutral-700 shadow-2xl" onClick={e => e.stopPropagation()}>
          <button onClick={() => setInfoPage(null)} aria-label="Schließen" className="absolute right-4 top-4 rounded-full p-2 text-neutral-500 hover:bg-neutral-100"><X className="w-5 h-5" /></button>
          {infoPage === 'returns' ? <>
            <h2 className="text-xl font-bold text-neutral-900 mb-4">Widerruf & Umtausch bei veredelten Artikeln</h2>
            <div className="space-y-3 text-sm leading-relaxed">
              <p><strong>Individuell veredelte Ware:</strong> Artikel, die nach Kundenspezifikation angefertigt oder eindeutig auf persönliche Bedürfnisse zugeschnitten werden (z. B. mit Namen, Nummern, Initialen oder individuellem Flock), sind grundsätzlich vom Widerrufsrecht ausgeschlossen (§ 312g Abs. 2 Nr. 1 BGB).</p>
              <p><strong>Unveredelte Ware:</strong> Für nicht personalisierte Artikel gilt das gesetzliche Widerrufsrecht. Bei einem Verbraucherkauf beträgt die Frist grundsätzlich 14 Tage ab Erhalt der Ware. Die gesetzlichen Voraussetzungen und Ausnahmen bleiben unberührt.</p>
              <p><strong>Fehler oder Mängel:</strong> Deine gesetzlichen Gewährleistungsrechte bleiben selbstverständlich bestehen. Bitte melde beschädigte, falsch gelieferte oder fehlerhaft veredelte Ware zeitnah mit Bestellnummer und einer Beschreibung per E-Mail.</p>
              <p><strong>Kontakt:</strong> th-sportwelt@outlook.de</p>
              <p className="text-xs text-neutral-500">Diese Hinweise ersetzen keine individuelle Rechtsberatung. Bitte prüfe vor dem Verkauf insbesondere, ob für deinen Shop eine gesonderte Widerrufsbelehrung und ein Muster-Widerrufsformular erforderlich sind.</p>
            </div>
          </> : <>
            <h2 className="text-xl font-bold text-neutral-900 mb-4">Impressum & Datenschutz</h2>
            <div className="space-y-5 text-sm leading-relaxed">
              <div><h3 className="font-bold text-neutral-900 mb-1">Anbieter / Kontakt</h3><p>TH Sportwelt<br />Happinger Str. 77<br />83026 Rosenheim, Deutschland<br />E-Mail: th-sportwelt@outlook.de<br />Telefon / WhatsApp: 0176 57940581</p><p className="mt-2 text-xs text-amber-800 bg-amber-50 rounded-lg p-3">Vor Veröffentlichung müssen die vollständige rechtliche Anbieterbezeichnung (Vor- und Nachname bzw. Firma), die Rechtsform und gegebenenfalls Register- und Umsatzsteuerangaben ergänzt bzw. geprüft werden.</p></div>
              <div><h3 className="font-bold text-neutral-900 mb-1">Datenschutz – Kurzinformation</h3><p>Wir verarbeiten personenbezogene Daten, die du bei einer Bestellung oder Kontaktaufnahme mitteilst, insbesondere Kontakt-, Bestell- und Lieferdaten. Die Daten werden verwendet, um Anfragen zu beantworten, Bestellungen abzuwickeln und gesetzlichen Aufbewahrungspflichten nachzukommen.</p><p className="mt-2">Für den Betrieb der Website wird der Hosting-Dienst Netlify eingesetzt. Beim Aufruf der Website können technisch erforderliche Verbindungsdaten (z. B. IP-Adresse, Zeitpunkt und angeforderte Seite) in Server-Logs verarbeitet werden.</p><p className="mt-2">Im Browser können Warenkorb- und Shop-Einstellungen lokal gespeichert werden (Local Storage), damit der Warenkorb und ausgewählte Einstellungen bei einem erneuten Besuch erhalten bleiben.</p><p className="mt-2">Du hast im Rahmen der gesetzlichen Voraussetzungen Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Bei Datenschutzfragen erreichst du uns unter th-sportwelt@outlook.de. Außerdem besteht ein Beschwerderecht bei einer Datenschutzaufsichtsbehörde.</p><p className="mt-2 text-xs text-amber-800 bg-amber-50 rounded-lg p-3">Wichtig: Diese Kurzfassung ist noch keine vollständige, geprüfte Datenschutzerklärung. Zahlungsanbieter, eingebundene Dienste, tatsächliche Datenflüsse, Verantwortlicher und ggf. Datenschutzbeauftragter müssen vor Veröffentlichung ergänzt und rechtlich geprüft werden.</p></div>
            </div>
          </>}
          <div className="mt-6 flex justify-end"><button onClick={() => setInfoPage(null)} className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white">Schließen</button></div>
        </section>
      </div>}
    </footer>
  );
}
