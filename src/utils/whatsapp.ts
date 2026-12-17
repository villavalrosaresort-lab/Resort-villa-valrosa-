export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length === 9 && digits.startsWith('9')) {
    return `244${digits}`;
  }
  return digits;
}

export function buildWhatsAppHref(rawNumber: string, message: string): string | null {
  const digits = normalizeWhatsAppDigits(rawNumber);
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatPriceDisplay(
  priceAmount: string,
  currency: string,
  period?: string
): string {
  const clean = priceAmount.trim();
  if (!clean) return 'Sob consulta';
  const cur = currency.trim().toUpperCase() || 'AOA';
  const num = Number(clean.replace(',', '.'));
  const formatted = Number.isFinite(num)
    ? new Intl.NumberFormat('pt-PT', {
        style: 'currency',
        currency: cur,
        minimumFractionDigits: clean.includes('.') || clean.includes(',') ? 2 : 0,
        maximumFractionDigits: 2,
      }).format(num)
    : `${clean} ${cur}`;
  return period ? `${formatted} / ${period}` : formatted;
}

export interface RoomBookingPayload {
  fullName: string;
  phone: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  notes: string;
}

export function formatRoomBookingWhatsAppMessage(
  resortName: string,
  payload: RoomBookingPayload
): string {
  const lines = [
    `*SOLICITACAO DE RESERVA DE ALOJAMENTO — ${resortName.toUpperCase()}*`,
    '',
    `• Nome completo: ${payload.fullName.trim()}`,
    `• Telefone: ${payload.phone.trim()}`,
    `• Quarto pretendido: ${payload.roomName.trim()}`,
    `• Data de entrada: ${payload.checkIn}`,
    `• Data de saída: ${payload.checkOut}`,
    `• Número de hóspedes: ${payload.guests}`,
    `• Observações: ${payload.notes.trim() || 'Sem observações adicionais'}`,
    '',
    'Pedido enviado através do website oficial. Sujeito à validação de disponibilidade e confirmação pela equipa do resort.',
  ];
  return lines.join('\n');
}

export interface TableBookingPayload {
  fullName: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  tablePreference: string;
  occasion: string;
  notes: string;
}

export function formatTableBookingWhatsAppMessage(
  restaurantName: string,
  payload: TableBookingPayload
): string {
  const lines = [
    `*SOLICITACAO DE RESERVA DE MESA — ${restaurantName.toUpperCase()}*`,
    '',
    `• Nome completo: ${payload.fullName.trim()}`,
    `• Telefone: ${payload.phone.trim()}`,
    `• Data pretendida: ${payload.date}`,
    `• Horário: ${payload.time}`,
    `• Número de pessoas: ${payload.guests}`,
    `• Preferência de mesa: ${payload.tablePreference}`,
    `• Ocasião especial: ${payload.occasion}`,
    `• Observações: ${payload.notes.trim() || 'Sem observações adicionais'}`,
    '',
    'Pedido enviado através do website oficial. Sujeito à validação e confirmação pela equipa do restaurante.',
  ];
  return lines.join('\n');
}
