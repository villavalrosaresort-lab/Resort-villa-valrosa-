import { ArrowRight, Calendar, Clock, Instagram, MapPin, Play, Utensils } from 'lucide-react';
import type { ResortData, RoomItem } from '../types/resort.ts';
import { formatPriceDisplay } from '../utils/whatsapp.ts';
import type { ActivePage } from './Header.tsx';
import { SafeImage } from './SafeImage.tsx';

interface HomePageProps {
  data: ResortData;
  onNavigate: (page: ActivePage) => void;
  onOpenRoomBooking: (room?: RoomItem) => void;
  onOpenTableBooking: () => void;
}

const AVAILABILITY_LABELS: Record<RoomItem['availability'], string> = {
  available: 'Disponível',
  limited: 'Disponibilidade Limitada',
  on_request: 'Sob Consulta',
  unavailable: 'Temporariamente Indisponível',
};

export function HomePage({
  data,
  onNavigate,
  onOpenRoomBooking,
  onOpenTableBooking,
}: HomePageProps) {
  const { brand, institutional, rooms, restaurant, gallery, testimonials, contacts } = data;

  const featuredRooms = rooms.filter((r) => r.featured).slice(0, 3);
  const displayRooms = featuredRooms.length > 0 ? featuredRooms : rooms.slice(0, 3);
  const previewGallery = gallery.slice(0, 5);
  const featuredDishes = restaurant.dishes.filter((d) => d.featured).slice(0, 4);

  const mapQuery = encodeURIComponent(
    contacts.googleMapsEmbedQuery || contacts.address || institutional.name
  );

  return (
    <div>
      {/* 1. Cinematic Hero (Real Night Pool Video + Fallback Photo) */}
      <section
        className="relative min-h-[78vh] flex items-end overflow-hidden"
        style={{ backgroundColor: brand.footerBgColor }}
      >
        {institutional.heroVideoUrl ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={institutional.heroImageUrl}
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={institutional.heroVideoUrl} type="video/mp4" />
          </video>
        ) : (
          <SafeImage
            src={institutional.heroImageUrl}
            alt={`${institutional.name} — Vista principal`}
            className="absolute inset-0 w-full h-full object-cover"
            fallbackTitle={institutional.name}
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#241306]/92 via-[#2F1808]/45 to-black/25"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-5 text-[#FDF9F2]">
            {institutional.tagline && (
              <div className="flex items-center gap-3">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: brand.roseColor }}
                  aria-hidden="true"
                />
                <p className="text-xs sm:text-sm tracking-widest uppercase text-[#F3E5CE] font-medium">
                  {institutional.tagline}
                </p>
              </div>
            )}
            <h1
              className="font-display font-medium leading-[1.06] tracking-tight text-white"
              style={{
                fontSize: 'clamp(2.25rem, 4.4vw, 4.1rem)',
                textWrap: 'balance',
              }}
            >
              {institutional.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#F3E5CE]/95 leading-relaxed max-w-2xl">
              {institutional.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <button
                type="button"
                onClick={() => onOpenRoomBooking()}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-white rounded transition-opacity duration-200 hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                style={{ backgroundColor: brand.accentColor }}
              >
                <Calendar className="w-4 h-4" />
                <span>Reservar Quarto</span>
              </button>
              <button
                type="button"
                onClick={onOpenTableBooking}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-white border bg-[#351D0A]/55 backdrop-blur-sm rounded hover:bg-[#351D0A]/80 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
                style={{ borderColor: `${brand.accentColor}99` }}
              >
                <Utensils className="w-4 h-4" style={{ color: brand.roseColor }} />
                <span>Reservar Mesa</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Operational Utility Strip (Beige Accent Band) */}
      <section
        className="border-b"
        style={{
          backgroundColor: brand.beigeColor,
          borderColor: `${brand.accentColor}40`,
        }}
        aria-label="Informações operacionais"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div className="space-y-1">
              <p
                className="text-xs uppercase tracking-widest font-semibold"
                style={{ color: brand.secondaryColor }}
              >
                Localização Oficial
              </p>
              <p className="text-sm font-medium" style={{ color: brand.textColor }}>
                {contacts.address || contacts.cityRegion}
              </p>
            </div>
            <div className="space-y-1">
              <p
                className="text-xs uppercase tracking-widest font-semibold"
                style={{ color: brand.secondaryColor }}
              >
                WhatsApp &amp; Telefone
              </p>
              <p className="text-sm font-medium tabular-nums" style={{ color: brand.textColor }}>
                {contacts.phone || contacts.whatsappNumber}
              </p>
            </div>
            <div className="space-y-1">
              <p
                className="text-xs uppercase tracking-widest font-semibold"
                style={{ color: brand.secondaryColor }}
              >
                Restaurante &amp; Piscina
              </p>
              <p className="text-sm font-medium tabular-nums" style={{ color: brand.textColor }}>
                {restaurant.hours || 'Reservas diretas via WhatsApp'}
              </p>
            </div>
            <div className="space-y-1">
              <p
                className="text-xs uppercase tracking-widest font-semibold"
                style={{ color: brand.secondaryColor }}
              >
                Atendimento Direto
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contacts')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline cursor-pointer"
                style={{ color: brand.primaryColor }}
              >
                <span>Ver contactos e mapa</span>
                <ArrowRight className="w-3.5 h-3.5" style={{ color: brand.roseColor }} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Institutional Presentation & Resort Highlights */}
      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p
                  className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
                  style={{ color: brand.accentColor }}
                >
                  <span
                    className="w-4 h-px inline-block"
                    style={{ backgroundColor: brand.roseColor }}
                    aria-hidden="true"
                  />
                  <span>Sobre o Resort</span>
                </p>
                <h2
                  className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.12]"
                  style={{ color: brand.textColor, textWrap: 'balance' }}
                >
                  O melhor espaço para relaxar, desfrutar e criar boas memórias
                </h2>
                <p className="leading-relaxed max-w-xl opacity-85" style={{ color: brand.textColor }}>
                  {institutional.aboutSummary}
                </p>
              </div>

              <div
                className="divide-y border-t border-b"
                style={{ borderColor: `${brand.accentColor}35` }}
              >
                {institutional.highlights.map((hl) => (
                  <div
                    key={hl.id}
                    className="py-4 flex gap-4 items-start"
                    style={{ borderColor: `${brand.accentColor}26` }}
                  >
                    <span
                      className="font-display text-xl font-semibold tabular-nums shrink-0 mt-0.5"
                      style={{ color: brand.accentColor }}
                    >
                      {hl.index}.
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-base font-semibold" style={{ color: brand.textColor }}>
                        {hl.title}
                      </h3>
                      <p className="text-sm opacity-80 leading-relaxed" style={{ color: brand.textColor }}>
                        {hl.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold hover:underline cursor-pointer"
                  style={{ color: brand.primaryColor }}
                >
                  <span>Conhecer a história e filosofia do resort</span>
                  <ArrowRight className="w-4 h-4" style={{ color: brand.roseColor }} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div
                className="h-full min-h-[380px] rounded-lg overflow-hidden border"
                style={{ borderColor: `${brand.accentColor}45` }}
              >
                <SafeImage
                  src={institutional.aboutImageUrl}
                  alt={`Esplanada e piscina do ${institutional.name}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Rooms */}
      <section
        className="py-20 sm:py-24 border-t"
        style={{
          backgroundColor: brand.surfaceColor,
          borderColor: `${brand.accentColor}33`,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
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
                <span>Quartos e Acomodações</span>
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-medium leading-tight"
                style={{ color: brand.textColor, textWrap: 'balance' }}
              >
                Acomodações em destaque
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="inline-flex items-center gap-2 text-sm font-semibold hover:underline cursor-pointer shrink-0"
              style={{ color: brand.primaryColor }}
            >
              <span>Explorar todos os quartos</span>
              <ArrowRight className="w-4 h-4" style={{ color: brand.roseColor }} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayRooms.map((room) => (
              <article
                key={room.id}
                className="flex flex-col justify-between rounded-lg overflow-hidden border transition-transform duration-300 vv-ease hover:-translate-y-0.5"
                style={{
                  backgroundColor: brand.backgroundColor,
                  borderColor: `${brand.accentColor}40`,
                }}
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#E9DAC0]">
                    <SafeImage
                      src={room.imageUrl}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div
                      className="flex items-center gap-2 text-xs font-medium"
                      style={{ color: brand.secondaryColor }}
                    >
                      <span>{room.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Até {room.maxGuests} hóspedes</span>
                      <span aria-hidden="true">·</span>
                      <span>{AVAILABILITY_LABELS[room.availability]}</span>
                    </div>
                    <h3
                      className="font-display text-2xl font-medium"
                      style={{ color: brand.textColor }}
                    >
                      {room.name}
                    </h3>
                    <p className="text-sm opacity-80 leading-relaxed line-clamp-3">
                      {room.description}
                    </p>
                  </div>
                </div>

                <div
                  className="px-6 pb-6 pt-3 border-t flex items-center justify-between gap-4"
                  style={{ borderColor: `${brand.accentColor}2E` }}
                >
                  <div>
                    <p
                      className="text-[11px] uppercase tracking-wider"
                      style={{ color: brand.secondaryColor }}
                    >
                      Tarifa
                    </p>
                    <p
                      className="text-sm font-semibold tabular-nums"
                      style={{ color: brand.textColor }}
                    >
                      {formatPriceDisplay(room.priceAmount, room.currency, room.pricePeriod)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenRoomBooking(room)}
                    className="px-4 py-2.5 text-xs font-medium text-white rounded transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                    style={{ backgroundColor: brand.primaryColor }}
                  >
                    Reservar Quarto
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Restaurant Feature */}
      <section className="py-20 sm:py-24 border-t" style={{ borderColor: `${brand.accentColor}33` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div
                className="aspect-[4/3] sm:aspect-auto sm:h-full rounded-lg overflow-hidden border"
                style={{ borderColor: `${brand.accentColor}40` }}
              >
                <SafeImage
                  src={restaurant.heroImageUrl}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                className="aspect-[4/3] sm:aspect-auto sm:h-full rounded-lg overflow-hidden border"
                style={{ borderColor: `${brand.accentColor}40` }}
              >
                <SafeImage
                  src={restaurant.secondaryImageUrl}
                  alt={`Gastronomia do ${restaurant.name}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <p
                className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
                style={{ color: brand.accentColor }}
              >
                <span
                  className="w-4 h-px inline-block"
                  style={{ backgroundColor: brand.roseColor }}
                  aria-hidden="true"
                />
                <span>Gastronomia</span>
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-medium leading-tight"
                style={{ color: brand.textColor, textWrap: 'balance' }}
              >
                {restaurant.name}
              </h2>
              <p className="opacity-85 leading-relaxed">{restaurant.description}</p>
              <div
                className="py-3 border-t border-b space-y-2 text-sm opacity-85"
                style={{ borderColor: `${brand.accentColor}35` }}
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: brand.accentColor }} />
                  <span>
                    Horário:{' '}
                    <strong className="font-medium tabular-nums" style={{ color: brand.textColor }}>
                      {restaurant.hours || 'A definir no painel administrativo'}
                    </strong>
                  </span>
                </div>
                {restaurant.ambiance && <p>{restaurant.ambiance}</p>}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenTableBooking}
                  className="px-5 py-3 text-sm font-medium text-white rounded transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: brand.primaryColor }}
                >
                  Reservar Mesa
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('restaurant')}
                  className="px-5 py-3 text-sm font-medium rounded border hover:opacity-85 transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    color: brand.primaryColor,
                    borderColor: `${brand.accentColor}80`,
                    backgroundColor: brand.surfaceColor,
                  }}
                >
                  Ver Menu do Restaurante
                </button>
              </div>
            </div>
          </div>

          {featuredDishes.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
              {featuredDishes.map((dish) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => onNavigate('restaurant')}
                  className="group text-left rounded-lg overflow-hidden border cursor-pointer"
                  style={{
                    backgroundColor: brand.surfaceColor,
                    borderColor: `${brand.accentColor}38`,
                  }}
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#E9DAC0]">
                    <SafeImage
                      src={dish.imageUrl}
                      alt={dish.name}
                      className="w-full h-full object-cover transition-transform duration-500 vv-ease group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <p
                      className="text-[11px] uppercase tracking-wider font-medium"
                      style={{ color: brand.accentColor }}
                    >
                      {dish.category}
                    </p>
                    <p
                      className="font-display text-lg font-medium line-clamp-1"
                      style={{ color: brand.textColor }}
                    >
                      {dish.name}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Gallery Preview */}
      <section
        className="py-20 sm:py-24 border-t"
        style={{
          backgroundColor: brand.beigeColor,
          borderColor: `${brand.accentColor}35`,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p
                className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
                style={{ color: brand.accentColor }}
              >
                <span
                  className="w-4 h-px inline-block"
                  style={{ backgroundColor: brand.roseColor }}
                  aria-hidden="true"
                />
                <span>Instalações, Piscina &amp; Eventos</span>
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-medium"
                style={{ color: brand.textColor }}
              >
                Galeria do Resort
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="inline-flex items-center gap-2 text-sm font-semibold hover:underline cursor-pointer shrink-0"
              style={{ color: brand.primaryColor }}
            >
              <span>Abrir galeria completa</span>
              <ArrowRight className="w-4 h-4" style={{ color: brand.roseColor }} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {previewGallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('gallery')}
                className={`group text-left rounded-lg overflow-hidden border cursor-pointer ${
                  idx === 0 ? 'sm:col-span-2 lg:col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
                }`}
                style={{ borderColor: `${brand.accentColor}45` }}
              >
                <div className="relative w-full h-full">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 vv-ease group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#241306]/85 via-black/15 to-transparent flex items-end justify-between p-5 gap-3">
                    <div className="text-white">
                      <p className="font-display text-xl font-medium">{item.title}</p>
                      <p className="text-xs text-[#F3E5CE]/90 line-clamp-1">{item.caption}</p>
                    </div>
                    {item.videoUrl && (
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: `${brand.accentColor}E6` }}
                        aria-label="Contém vídeo"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      <section className="py-20 sm:py-24 border-t" style={{ borderColor: `${brand.accentColor}33` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p
              className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
              style={{ color: brand.accentColor }}
            >
              <span
                className="w-4 h-px inline-block"
                style={{ backgroundColor: brand.roseColor }}
                aria-hidden="true"
              />
              <span>Experiência dos Hóspedes</span>
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-medium"
              style={{ color: brand.textColor }}
            >
              Hospitalidade reconhecida
            </h2>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="p-7 rounded-lg border flex flex-col justify-between space-y-6"
                  style={{
                    backgroundColor: brand.surfaceColor,
                    borderColor: `${brand.accentColor}38`,
                  }}
                >
                  <p className="font-display text-xl italic leading-relaxed" style={{ color: brand.textColor }}>
                    “{t.quote}”
                  </p>
                  <footer
                    className="text-xs pt-4 border-t opacity-80"
                    style={{ borderColor: `${brand.accentColor}26`, color: brand.secondaryColor }}
                  >
                    <span className="font-semibold" style={{ color: brand.textColor }}>
                      {t.author}
                    </span>
                    {t.origin && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{t.origin}</span>
                      </>
                    )}
                    {t.stayContext && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>{t.stayContext}</span>
                      </>
                    )}
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div
              className="p-8 sm:p-10 rounded-lg border grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              style={{
                backgroundColor: brand.surfaceColor,
                borderColor: `${brand.accentColor}40`,
              }}
            >
              <div className="lg:col-span-8 space-y-3">
                <p
                  className="font-display text-2xl sm:text-3xl italic leading-snug"
                  style={{ color: brand.textColor }}
                >
                  “Cada momento no {institutional.name} é preparado com atenção genuína para
                  celebrar a tranquilidade, a boa mesa e a convivência.”
                </p>
                <p className="text-sm opacity-75" style={{ color: brand.textColor }}>
                  Acompanhe os eventos recentes e novidades no nosso Instagram oficial ou consulte a
                  ficha no Google Maps.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                {contacts.googleMapsShareUrl && (
                  <a
                    href={contacts.googleMapsShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded border hover:opacity-85 transition-opacity"
                    style={{
                      color: brand.primaryColor,
                      borderColor: `${brand.accentColor}70`,
                      backgroundColor: brand.backgroundColor,
                    }}
                  >
                    <MapPin className="w-4 h-4" style={{ color: brand.accentColor }} />
                    <span>Ver no Google Maps</span>
                  </a>
                )}
                {contacts.instagramUrl && (
                  <a
                    href={contacts.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded border hover:opacity-85 transition-opacity"
                    style={{
                      color: brand.primaryColor,
                      borderColor: `${brand.roseColor}60`,
                      backgroundColor: brand.backgroundColor,
                    }}
                  >
                    <Instagram className="w-4 h-4" style={{ color: brand.roseColor }} />
                    <span>@villavalrosa</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. Contacts & Map Preview */}
      <section
        className="py-20 sm:py-24 border-t"
        style={{
          backgroundColor: brand.surfaceColor,
          borderColor: `${brand.accentColor}33`,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <div className="space-y-2">
                <p
                  className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
                  style={{ color: brand.accentColor }}
                >
                  <span
                    className="w-4 h-px inline-block"
                    style={{ backgroundColor: brand.roseColor }}
                    aria-hidden="true"
                  />
                  <span>Localização &amp; Contactos</span>
                </p>
                <h2
                  className="font-display text-3xl sm:text-4xl font-medium"
                  style={{ color: brand.textColor }}
                >
                  Venha nos visitar
                </h2>
              </div>

              <div className="space-y-3 text-sm" style={{ color: brand.textColor }}>
                <p>
                  <span className="font-semibold">Morada: </span>
                  {contacts.address}
                  {contacts.cityRegion ? ` · ${contacts.cityRegion}` : ''}
                </p>
                <p className="tabular-nums">
                  <span className="font-semibold">Telefone: </span>
                  {contacts.phone || 'A atualizar no painel'}
                </p>
                <p className="tabular-nums">
                  <span className="font-semibold">WhatsApp Oficial: </span>
                  {contacts.whatsappNumber || 'A atualizar no painel'}
                </p>
                <p>
                  <span className="font-semibold">E-mail: </span>
                  {contacts.email || 'A atualizar no painel'}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('contacts')}
                  className="px-5 py-2.5 text-sm font-medium text-white rounded hover:opacity-90 transition-opacity cursor-pointer"
                  style={{ backgroundColor: brand.primaryColor }}
                >
                  Página de Contactos
                </button>
                {contacts.googleMapsShareUrl && (
                  <a
                    href={contacts.googleMapsShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded border hover:opacity-85 transition-opacity"
                    style={{
                      color: brand.primaryColor,
                      borderColor: `${brand.accentColor}80`,
                      backgroundColor: brand.backgroundColor,
                    }}
                  >
                    <MapPin className="w-4 h-4" style={{ color: brand.accentColor }} />
                    <span>Abrir Google Maps</span>
                  </a>
                )}
              </div>
            </div>

            <div
              className="lg:col-span-7 min-h-[340px] rounded-lg overflow-hidden border bg-[#F3E5CE]"
              style={{ borderColor: `${brand.accentColor}45` }}
            >
              <iframe
                title={`Mapa de localização do ${institutional.name}`}
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full min-h-[340px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
