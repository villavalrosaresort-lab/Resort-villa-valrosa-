import { Instagram, Lock, MapPin, Mail, Phone } from 'lucide-react';
import type { ResortData } from '../types/resort.ts';
import type { ActivePage } from './Header.tsx';
import { ResortLogo } from './ResortLogo.tsx';

interface FooterProps {
  data: ResortData;
  onNavigate: (page: ActivePage) => void;
  onOpenRoomBooking: () => void;
  onOpenTableBooking: () => void;
}

export function Footer({
  data,
  onNavigate,
  onOpenRoomBooking,
  onOpenTableBooking,
}: FooterProps) {
  const { brand, institutional, contacts } = data;

  return (
    <footer
      className="text-[#F3E5CE] border-t"
      style={{
        backgroundColor: brand.footerBgColor,
        borderColor: `${brand.accentColor}40`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Institutional Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <ResortLogo brand={brand} name={institutional.name} onDark size="md" />
            <p className="text-sm text-[#EADBC4]/85 leading-relaxed max-w-md">
              {institutional.tagline || institutional.aboutSummary}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2">
              {contacts.instagramUrl && (
                <a
                  href={contacts.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#F3E5CE] hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" style={{ color: brand.roseColor }} />
                  <span>{contacts.instagramHandle || '@villavalrosa'}</span>
                </a>
              )}
              {contacts.googleMapsShareUrl && (
                <a
                  href={contacts.googleMapsShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#F3E5CE] hover:text-white transition-colors"
                >
                  <MapPin className="w-4 h-4" style={{ color: brand.accentColor }} />
                  <span>Google Maps</span>
                </a>
              )}
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-lg font-medium text-[#FDF9F2]">Navegação</h3>
            <ul className="space-y-2 text-sm text-[#EADBC4]/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Página Inicial
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sobre o Resort
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('rooms')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Quartos e Acomodações
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('restaurant')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Restaurante
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Galeria
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contacts')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contactos &amp; Localização
                </button>
              </li>
            </ul>
          </div>

          {/* Bookings & Direct Contacts */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-display text-lg font-medium text-[#FDF9F2]">
              Reservas &amp; Contactos
            </h3>
            <div className="space-y-2 text-sm text-[#EADBC4]/85">
              {contacts.address && (
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: brand.accentColor }} />
                  <span>
                    {contacts.address}
                    {contacts.cityRegion ? `, ${contacts.cityRegion}` : ''}
                  </span>
                </p>
              )}
              {contacts.phone && (
                <p className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-4 h-4 shrink-0" style={{ color: brand.accentColor }} />
                  <span>{contacts.phone}</span>
                </p>
              )}
              {contacts.email && (
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 shrink-0" style={{ color: brand.accentColor }} />
                  <a
                    href={`mailto:${contacts.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {contacts.email}
                  </a>
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="button"
                onClick={onOpenRoomBooking}
                className="px-4 py-2 text-xs font-medium text-white rounded transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: brand.accentColor }}
              >
                Reservar Quarto
              </button>
              <button
                type="button"
                onClick={onOpenTableBooking}
                className="px-4 py-2 text-xs font-medium text-[#FDF9F2] border rounded hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
                style={{ borderColor: `${brand.accentColor}80` }}
              >
                Reservar Mesa
              </button>
            </div>
          </div>
        </div>

        <div
          className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EADBC4]/70"
          style={{ borderColor: `${brand.accentColor}2E` }}
        >
          <p>
            © {new Date().getFullYear()} {institutional.name}. Todos os direitos reservados.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 text-[#EADBC4]/70 hover:text-white transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Painel Administrativo</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
