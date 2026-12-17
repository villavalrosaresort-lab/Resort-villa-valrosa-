import { useState } from 'react';
import { Check, Info, Users } from 'lucide-react';
import type { ResortData, RoomItem } from '../types/resort.ts';
import { formatPriceDisplay } from '../utils/whatsapp.ts';
import { SafeImage } from './SafeImage.tsx';

interface RoomsPageProps {
  data: ResortData;
  onOpenRoomBooking: (room: RoomItem) => void;
}

const AVAILABILITY_INFO: Record<
  RoomItem['availability'],
  { label: string; textClass: string }
> = {
  available: { label: 'Disponível para consulta', textClass: 'text-emerald-800' },
  limited: { label: 'Disponibilidade limitada', textClass: 'text-amber-800' },
  on_request: { label: 'Disponibilidade sob consulta', textClass: 'text-[#7A4C21]' },
  unavailable: { label: 'Temporariamente indisponível', textClass: 'text-stone-500' },
};

export function RoomsPage({ data, onOpenRoomBooking }: RoomsPageProps) {
  const { brand, rooms } = data;
  const categories = ['Todos', ...Array.from(new Set(rooms.map((r) => r.category).filter(Boolean)))];
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  const filtered =
    selectedCategory === 'Todos'
      ? rooms
      : rooms.filter((r) => r.category === selectedCategory);

  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b"
          style={{ borderColor: `${brand.accentColor}38` }}
        >
          <div className="space-y-3 max-w-2xl">
            <p
              className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
              style={{ color: brand.accentColor }}
            >
              <span
                className="w-4 h-px inline-block"
                style={{ backgroundColor: brand.roseColor }}
                aria-hidden="true"
              />
              <span>Alojamento</span>
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl font-medium"
              style={{ color: brand.textColor, textWrap: 'balance' }}
            >
              Quartos e Acomodações
            </h1>
            <p className="opacity-80 leading-relaxed">
              Escolha a tipologia ideal para a sua estadia. Todas as reservas solicitadas são
              validadas pela equipa de receção através do WhatsApp oficial.
            </p>
          </div>

          {categories.length > 2 && (
            <div
              className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg"
              style={{ backgroundColor: brand.beigeColor }}
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active ? 'bg-white shadow-sm font-semibold' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ color: active ? brand.primaryColor : brand.textColor }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="p-4 rounded-lg border flex items-start gap-3 text-xs leading-relaxed"
          style={{
            backgroundColor: brand.beigeColor,
            borderColor: `${brand.accentColor}45`,
            color: brand.textColor,
          }}
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: brand.accentColor }} />
          <span>
            As fotografias reais das suítes e quartos interiores podem ser adicionadas ou
            atualizadas a qualquer momento no Painel Administrativo, mantendo o compromisso com
            imagens autênticas do Villa Valrosa Resort.
          </span>
        </div>

        {filtered.length === 0 ? (
          <div
            className="py-16 text-center opacity-75 border rounded-lg bg-white"
            style={{ borderColor: `${brand.accentColor}38` }}
          >
            Nenhuma acomodação configurada nesta categoria.
          </div>
        ) : (
          <div className="space-y-10">
            {filtered.map((room) => {
              const avail = AVAILABILITY_INFO[room.availability];
              return (
                <article
                  key={room.id}
                  className="grid grid-cols-1 lg:grid-cols-12 rounded-lg overflow-hidden border"
                  style={{
                    backgroundColor: brand.surfaceColor,
                    borderColor: `${brand.accentColor}40`,
                  }}
                >
                  <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:min-h-[340px] bg-[#E9DAC0]">
                    <SafeImage
                      src={room.imageUrl}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div
                        className="flex flex-wrap items-center gap-2 text-xs font-medium"
                        style={{ color: brand.secondaryColor }}
                      >
                        <span>{room.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Users className="w-3.5 h-3.5" />
                          Até {room.maxGuests} hóspedes
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={avail.textClass}>{avail.label}</span>
                      </div>

                      <h2
                        className="font-display text-3xl font-medium"
                        style={{ color: brand.textColor }}
                      >
                        {room.name}
                      </h2>

                      <p className="text-sm sm:text-base opacity-80 leading-relaxed">
                        {room.description}
                      </p>

                      {room.amenities.length > 0 && (
                        <div className="pt-2">
                          <p
                            className="text-xs uppercase tracking-widest font-semibold mb-3"
                            style={{ color: brand.secondaryColor }}
                          >
                            Comodidades incluídas
                          </p>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                            {room.amenities.map((amenity, idx) => (
                              <li key={idx} className="flex items-center gap-2">
                                <Check
                                  className="w-4 h-4 shrink-0"
                                  style={{ color: brand.accentColor }}
                                />
                                <span>{amenity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div
                      className="pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      style={{ borderColor: `${brand.accentColor}2E` }}
                    >
                      <div>
                        <p
                          className="text-xs uppercase tracking-wider"
                          style={{ color: brand.secondaryColor }}
                        >
                          Tarifa indicativa
                        </p>
                        <p
                          className="text-lg font-semibold tabular-nums"
                          style={{ color: brand.textColor }}
                        >
                          {formatPriceDisplay(room.priceAmount, room.currency, room.pricePeriod)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenRoomBooking(room)}
                        className="px-6 py-3 text-sm font-medium text-white rounded transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                        style={{ backgroundColor: brand.primaryColor }}
                      >
                        Reservar Quarto
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
