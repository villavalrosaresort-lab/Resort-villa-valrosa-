import { useState } from 'react';
import { Calendar, MessageCircle, Utensils, X } from 'lucide-react';
import type { ResortData } from '../types/resort.ts';
import { buildWhatsAppHref } from '../utils/whatsapp.ts';

interface FloatingWhatsAppProps {
  data: ResortData;
  onOpenRoomBooking: () => void;
  onOpenTableBooking: () => void;
}

export function FloatingWhatsApp({
  data,
  onOpenRoomBooking,
  onOpenTableBooking,
}: FloatingWhatsAppProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { brand, institutional, contacts } = data;

  const directChatHref = buildWhatsAppHref(
    contacts.whatsappNumber,
    `Olá equipa do ${institutional.name}, gostaria de falar com o atendimento.`
  );

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2">
      {menuOpen && (
        <div
          className="w-68 rounded-xl border shadow-xl p-2 space-y-1"
          style={{ backgroundColor: brand.surfaceColor, borderColor: `${brand.accentColor}45` }}
        >
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenRoomBooking();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-medium rounded-lg hover:bg-[#F3E5CE]/50 transition-colors cursor-pointer"
            style={{ color: brand.textColor }}
          >
            <Calendar className="w-4 h-4 shrink-0" style={{ color: brand.accentColor }} />
            <span>Reservar Quarto</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenTableBooking();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-medium rounded-lg hover:bg-[#F3E5CE]/50 transition-colors cursor-pointer"
            style={{ color: brand.textColor }}
          >
            <Utensils className="w-4 h-4 shrink-0" style={{ color: brand.roseColor }} />
            <span>Reservar Mesa no Restaurante</span>
          </button>

          {directChatHref && (
            <a
              href={directChatHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-medium rounded-lg hover:bg-[#F3E5CE]/50 transition-colors text-emerald-800"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Atendimento Direto ({contacts.whatsappNumber})</span>
            </a>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="h-12 w-12 sm:w-auto sm:px-4 rounded-full text-white shadow-lg flex items-center justify-center gap-2 hover:opacity-95 transition-transform duration-200 active:scale-95 cursor-pointer"
        style={{ backgroundColor: '#15803D', border: `2px solid ${brand.accentColor}99` }}
        aria-label="Abrir opções de atendimento e reservas pelo WhatsApp"
        aria-expanded={menuOpen}
      >
        {menuOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <>
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span className="hidden sm:inline text-xs font-semibold whitespace-nowrap">
              WhatsApp
            </span>
          </>
        )}
      </button>
    </div>
  );
}
