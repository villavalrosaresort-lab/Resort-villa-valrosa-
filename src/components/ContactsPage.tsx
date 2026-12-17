import { Calendar, Clock, Instagram, Mail, MapPin, MessageCircle, Phone, Utensils } from 'lucide-react';
import type { ResortData } from '../types/resort.ts';
import { buildWhatsAppHref } from '../utils/whatsapp.ts';

interface ContactsPageProps {
  data: ResortData;
  onOpenRoomBooking: () => void;
  onOpenTableBooking: () => void;
}

export function ContactsPage({
  data,
  onOpenRoomBooking,
  onOpenTableBooking,
}: ContactsPageProps) {
  const { brand, institutional, contacts, restaurant } = data;
  const mapQuery = encodeURIComponent(
    contacts.googleMapsEmbedQuery || contacts.address || institutional.name
  );
  const directWhatsApp = buildWhatsAppHref(
    contacts.whatsappNumber,
    `Olá equipa do ${institutional.name}, gostaria de obter informações.`
  );

  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div
          className="space-y-3 max-w-2xl pb-8 border-b"
          style={{ borderColor: `${brand.accentColor}38` }}
        >
          <p
            className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
            style={{ color: brand.accentColor }}
          >
            <span
              className="w-4 h-px inline-block"
              style={{ backgroundColor: brand.roseColor }}
              aria-hidden="true"
            />
            <span>Atendimento &amp; Localização</span>
          </p>
          <h1
            className="font-display text-4xl sm:text-5xl font-medium"
            style={{ color: brand.textColor }}
          >
            Contactos Oficiais
          </h1>
          <p className="opacity-80 leading-relaxed">
            Entre em contacto direto com a equipa do {institutional.name} ou solicite a sua reserva
            de quarto ou mesa pelo WhatsApp oficial.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Contact Details */}
          <div
            className="lg:col-span-5 p-6 sm:p-8 rounded-lg border space-y-8"
            style={{
              backgroundColor: brand.surfaceColor,
              borderColor: `${brand.accentColor}40`,
            }}
          >
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-medium" style={{ color: brand.textColor }}>
                Canais Diretos
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: brand.accentColor }} />
                  <div>
                    <p className="font-semibold">Localização</p>
                    <p className="opacity-80">
                      {contacts.address || contacts.cityRegion
                        ? `${contacts.address}${contacts.cityRegion ? ` · ${contacts.cityRegion}` : ''}`
                        : 'Endereço oficial editável no Painel Administrativo'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 mt-0.5 shrink-0" style={{ color: brand.accentColor }} />
                  <div>
                    <p className="font-semibold">Telefone</p>
                    <p className="opacity-80 tabular-nums">
                      {contacts.phone || 'A definir no Painel Administrativo'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: brand.accentColor }}
                  />
                  <div>
                    <p className="font-semibold">WhatsApp Oficial</p>
                    {directWhatsApp ? (
                      <a
                        href={directWhatsApp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline tabular-nums"
                        style={{ color: brand.primaryColor }}
                      >
                        {contacts.whatsappNumber}
                      </a>
                    ) : (
                      <p className="opacity-80">A definir no Painel Administrativo</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 mt-0.5 shrink-0" style={{ color: brand.accentColor }} />
                  <div>
                    <p className="font-semibold">Correio Eletrónico</p>
                    {contacts.email ? (
                      <a
                        href={`mailto:${contacts.email}`}
                        className="opacity-85 hover:underline"
                      >
                        {contacts.email}
                      </a>
                    ) : (
                      <p className="opacity-80">A definir no Painel Administrativo</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Instagram
                    className="w-4 h-4 mt-0.5 shrink-0"
                    style={{ color: brand.roseColor }}
                  />
                  <div>
                    <p className="font-semibold">Instagram Oficial</p>
                    {contacts.instagramUrl ? (
                      <a
                        href={contacts.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium underline"
                        style={{ color: brand.primaryColor }}
                      >
                        {contacts.instagramHandle || '@villavalrosa'}
                      </a>
                    ) : (
                      <p className="opacity-80">{contacts.instagramHandle || '@villavalrosa'}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div
              className="pt-6 border-t space-y-4"
              style={{ borderColor: `${brand.accentColor}2E` }}
            >
              <h2 className="font-display text-2xl font-medium" style={{ color: brand.textColor }}>
                Horários
              </h2>
              <div className="space-y-2 text-sm opacity-85 tabular-nums">
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: brand.accentColor }} />
                  <span>
                    Receção:{' '}
                    <strong style={{ color: brand.textColor }}>
                      {contacts.receptionHours || 'Atendimento via WhatsApp'}
                    </strong>
                  </span>
                </p>
                <p>
                  Check-in:{' '}
                  <strong style={{ color: brand.textColor }}>
                    {contacts.checkInTime || 'Sob consulta'}
                  </strong>
                  {' · '}
                  Check-out:{' '}
                  <strong style={{ color: brand.textColor }}>
                    {contacts.checkOutTime || 'Sob consulta'}
                  </strong>
                </p>
                <p>
                  Restaurante:{' '}
                  <strong style={{ color: brand.textColor }}>
                    {restaurant.hours || 'Sob consulta'}
                  </strong>
                </p>
                {contacts.poolHours && (
                  <p>
                    Piscina: <strong style={{ color: brand.textColor }}>{contacts.poolHours}</strong>
                  </p>
                )}
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenRoomBooking}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white rounded hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: brand.primaryColor }}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Reservar Quarto</span>
              </button>
              <button
                type="button"
                onClick={onOpenTableBooking}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded border hover:opacity-85 cursor-pointer"
                style={{
                  color: brand.primaryColor,
                  borderColor: `${brand.accentColor}80`,
                  backgroundColor: brand.backgroundColor,
                }}
              >
                <Utensils className="w-3.5 h-3.5" style={{ color: brand.roseColor }} />
                <span>Reservar Mesa</span>
              </button>
            </div>
          </div>

          {/* Interactive Google Map */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div
              className="flex-1 min-h-[420px] rounded-lg overflow-hidden border bg-[#F3E5CE]"
              style={{ borderColor: `${brand.accentColor}45` }}
            >
              <iframe
                title={`Mapa oficial do ${institutional.name}`}
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full min-h-[420px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {contacts.googleMapsShareUrl && (
              <div
                className="flex items-center justify-between gap-4 p-4 rounded-lg border"
                style={{
                  backgroundColor: brand.beigeColor,
                  borderColor: `${brand.accentColor}45`,
                }}
              >
                <span className="text-xs sm:text-sm opacity-85">
                  Aceda à ficha oficial e direções diretas no Google Maps.
                </span>
                <a
                  href={contacts.googleMapsShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white rounded hover:opacity-90 shrink-0"
                  style={{ backgroundColor: brand.accentColor }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Abrir no Google Maps</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
