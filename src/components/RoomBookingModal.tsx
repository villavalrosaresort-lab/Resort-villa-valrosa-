import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Info, MessageCircle, X } from 'lucide-react';
import type { ResortData, RoomItem } from '../types/resort.ts';
import {
  buildWhatsAppHref,
  formatRoomBookingWhatsAppMessage,
} from '../utils/whatsapp.ts';

interface RoomBookingModalProps {
  open: boolean;
  data: ResortData;
  initialRoom?: RoomItem | null;
  onClose: () => void;
}

export function RoomBookingModal({
  open,
  data,
  initialRoom,
  onClose,
}: RoomBookingModalProps) {
  const { brand, institutional, rooms, contacts } = data;
  const today = new Date().toISOString().split('T')[0];

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [roomName, setRoomName] = useState(initialRoom?.name || rooms[0]?.name || '');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preparedMessage, setPreparedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setRoomName(initialRoom?.name || rooms[0]?.name || '');
      setPreparedMessage(null);
      setErrors({});
      setCopied(false);
    }
  }, [open, initialRoom, rooms]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Indique o seu nome completo.';
    }
    const phoneDigits = phone.replace(/[^\d]/g, '');
    if (phoneDigits.length < 7) {
      next.phone = 'Indique um número de telefone válido.';
    }
    if (!roomName.trim()) {
      next.roomName = 'Selecione o quarto pretendido.';
    }
    if (!checkIn) {
      next.checkIn = 'Selecione a data de entrada.';
    } else if (checkIn < today) {
      next.checkIn = 'A data de entrada não pode ser anterior a hoje.';
    }
    if (!checkOut) {
      next.checkOut = 'Selecione a data de saída.';
    } else if (checkIn && checkOut <= checkIn) {
      next.checkOut = 'A data de saída deve ser posterior à data de entrada.';
    }
    if (!Number.isFinite(guests) || guests < 1 || guests > 12) {
      next.guests = 'Indique entre 1 e 12 hóspedes.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const message = formatRoomBookingWhatsAppMessage(institutional.name, {
      fullName,
      phone,
      roomName,
      checkIn,
      checkOut,
      guests,
      notes,
    });
    setPreparedMessage(message);
  };

  const waHref = preparedMessage
    ? buildWhatsAppHref(contacts.whatsappNumber, preparedMessage)
    : null;

  const handleCopy = async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-booking-title"
    >
      <div
        className="w-full max-w-xl rounded-xl border shadow-2xl overflow-hidden my-8"
        style={{ backgroundColor: brand.surfaceColor, borderColor: `${brand.accentColor}45` }}
      >
        <div
          className="px-6 py-5 border-b flex items-center justify-between gap-4"
          style={{ backgroundColor: brand.backgroundColor, borderColor: `${brand.accentColor}35` }}
        >
          <div>
            <p
              className="text-[11px] uppercase tracking-widest font-semibold flex items-center gap-2"
              style={{ color: brand.accentColor }}
            >
              <span
                className="w-3 h-px inline-block"
                style={{ backgroundColor: brand.roseColor }}
                aria-hidden="true"
              />
              <span>Alojamento · {institutional.name}</span>
            </p>
            <h2
              id="room-booking-title"
              className="font-display text-2xl font-medium"
              style={{ color: brand.textColor }}
            >
              Solicitar Reserva de Quarto
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
            style={{ color: brand.primaryColor }}
            aria-label="Fechar formulário de reserva"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!preparedMessage ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            <div
              className="p-3.5 rounded-lg border flex items-start gap-2.5 text-xs leading-relaxed"
              style={{
                backgroundColor: brand.beigeColor,
                borderColor: `${brand.accentColor}40`,
                color: brand.textColor,
              }}
            >
              <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: brand.accentColor }} />
              <span>
                O seu pedido será encaminhado para o WhatsApp oficial do resort. A reserva só fica
                confirmada após validação e resposta da nossa equipa.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nome completo *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex.: Maria Silva"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
                {errors.fullName && (
                  <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Número de telefone *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex.: +244 936 000 000"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-700/40 tabular-nums"
                />
                {errors.phone && <p className="text-xs text-red-700 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Quarto pretendido *
                </label>
                <select
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name} ({r.category})
                    </option>
                  ))}
                  {rooms.length === 0 && (
                    <option value="Acomodação Geral">Acomodação Geral</option>
                  )}
                </select>
                {errors.roomName && (
                  <p className="text-xs text-red-700 mt-1">{errors.roomName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  N.º de hóspedes *
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400 tabular-nums"
                />
                {errors.guests && <p className="text-xs text-red-700 mt-1">{errors.guests}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Data de entrada *
                </label>
                <input
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400 tabular-nums"
                />
                {errors.checkIn && <p className="text-xs text-red-700 mt-1">{errors.checkIn}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Data de saída *
                </label>
                <input
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400 tabular-nums"
                />
                {errors.checkOut && (
                  <p className="text-xs text-red-700 mt-1">{errors.checkOut}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Observações (opcional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Hora prevista de chegada, pedidos especiais ou necessidades adicionais..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
                style={{ backgroundColor: brand.primaryColor }}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Continuar pelo WhatsApp</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-lg bg-stone-100 border border-stone-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Pedido Preparado — Pendente de Validação da Equipa
              </p>
              <pre className="text-xs text-stone-800 whitespace-pre-wrap font-sans leading-relaxed">
                {preparedMessage}
              </pre>
            </div>

            {!waHref && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                O número oficial de WhatsApp do resort ainda não foi configurado no Painel
                Administrativo. Pode copiar a mensagem acima ou definir o número no painel de gestão.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPreparedMessage(null)}
                className="px-4 py-2.5 text-xs font-medium text-stone-700 border border-stone-300 rounded-lg hover:bg-stone-100 cursor-pointer"
              >
                Editar Dados
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-100 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado' : 'Copiar Mensagem'}</span>
                </button>

                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-lg hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: '#15803D' }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Enviar no WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
