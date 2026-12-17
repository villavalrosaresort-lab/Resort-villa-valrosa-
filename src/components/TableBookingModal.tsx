import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Info, MessageCircle, X } from 'lucide-react';
import type { ResortData } from '../types/resort.ts';
import {
  buildWhatsAppHref,
  formatTableBookingWhatsAppMessage,
} from '../utils/whatsapp.ts';

interface TableBookingModalProps {
  open: boolean;
  data: ResortData;
  onClose: () => void;
}

const TABLE_PREFERENCES = [
  'Indiferente',
  'Sala Principal',
  'Esplanada / Exterior',
  'Junto à Piscina',
  'Zona Reservada',
];

const OCCASIONS = [
  'Refeição casual',
  'Aniversário',
  'Jantar romântico',
  'Reunião empresarial',
  'Celebração em família',
  'Outra ocasião especial',
];

export function TableBookingModal({ open, data, onClose }: TableBookingModalProps) {
  const { brand, restaurant, contacts } = data;
  const today = new Date().toISOString().split('T')[0];

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('20:00');
  const [guests, setGuests] = useState(2);
  const [tablePreference, setTablePreference] = useState(TABLE_PREFERENCES[0]);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preparedMessage, setPreparedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setPreparedMessage(null);
      setErrors({});
      setCopied(false);
    }
  }, [open]);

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
    if (!date) {
      next.date = 'Selecione a data pretendida.';
    } else if (date < today) {
      next.date = 'A data não pode ser anterior a hoje.';
    }
    if (!time) {
      next.time = 'Indique o horário pretendido.';
    }
    if (!Number.isFinite(guests) || guests < 1 || guests > 25) {
      next.guests = 'Indique entre 1 e 25 pessoas.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const msg = formatTableBookingWhatsAppMessage(restaurant.name, {
      fullName,
      phone,
      date,
      time,
      guests,
      tablePreference,
      occasion,
      notes,
    });
    setPreparedMessage(msg);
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
      aria-labelledby="table-booking-title"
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
              <span>Gastronomia · {restaurant.name}</span>
            </p>
            <h2
              id="table-booking-title"
              className="font-display text-2xl font-medium"
              style={{ color: brand.textColor }}
            >
              Reservar Mesa
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
            style={{ color: brand.primaryColor }}
            aria-label="Fechar reserva de mesa"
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
                Os dados da reserva serão organizados para envio imediato ao WhatsApp oficial do
                restaurante, ficando sujeitos à confirmação da equipa.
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
                  placeholder="Ex.: João Mendes"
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
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Data pretendida *
                </label>
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400 tabular-nums"
                />
                {errors.date && <p className="text-xs text-red-700 mt-1">{errors.date}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Horário *
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400 tabular-nums"
                />
                {errors.time && <p className="text-xs text-red-700 mt-1">{errors.time}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  N.º de pessoas *
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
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
                  Preferência de mesa
                </label>
                <select
                  value={tablePreference}
                  onChange={(e) => setTablePreference(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {TABLE_PREFERENCES.map((pref) => (
                    <option key={pref} value={pref}>
                      {pref}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Ocasião especial
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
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
                placeholder="Restrições alimentares, cadeira de bebé, preferências de serviço..."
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
                <span>Reservar Mesa</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-lg bg-stone-100 border border-stone-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Pedido de Mesa Preparado — Aguarda Confirmação
              </p>
              <pre className="text-xs text-stone-800 whitespace-pre-wrap font-sans leading-relaxed">
                {preparedMessage}
              </pre>
            </div>

            {!waHref && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                O número oficial de WhatsApp do resort ainda não foi configurado no Painel
                Administrativo. Copie os dados acima ou configure o WhatsApp oficial no painel.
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
