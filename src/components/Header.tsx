import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { BrandTheme } from '../types/resort.ts';
import { ResortLogo } from './ResortLogo.tsx';

export type ActivePage =
  | 'home'
  | 'about'
  | 'rooms'
  | 'restaurant'
  | 'gallery'
  | 'contacts'
  | 'admin';

interface HeaderProps {
  brand: BrandTheme;
  resortName: string;
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenRoomBooking: () => void;
}

const NAV_ITEMS: Array<{ id: ActivePage; label: string }> = [
  { id: 'about', label: 'O Resort' },
  { id: 'rooms', label: 'Quartos' },
  { id: 'restaurant', label: 'Restaurante' },
  { id: 'gallery', label: 'Galeria' },
  { id: 'contacts', label: 'Contactos' },
];

export function Header({
  brand,
  resortName,
  activePage,
  onNavigate,
  onOpenRoomBooking,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: ActivePage) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: `${brand.backgroundColor}F2`,
        borderColor: `${brand.accentColor}33`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-6">
        {/* Zone 1: Official Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 rounded cursor-pointer whitespace-nowrap shrink-0"
          aria-label={`Ir para a página inicial de ${resortName}`}
        >
          <ResortLogo brand={brand} name={resortName} size="sm" />
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  isActive ? 'font-semibold' : 'opacity-75 hover:opacity-100'
                }`}
                style={{ color: isActive ? brand.primaryColor : brand.textColor }}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${brand.accentColor}, ${brand.roseColor})`,
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenRoomBooking}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white rounded transition-opacity duration-200 hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: brand.primaryColor,
              border: `1px solid ${brand.accentColor}66`,
            }}
          >
            Reservar Quarto
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded border cursor-pointer"
            style={{
              borderColor: `${brand.accentColor}45`,
              color: brand.primaryColor,
              backgroundColor: brand.surfaceColor,
            }}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 py-5 space-y-2"
          style={{
            backgroundColor: brand.backgroundColor,
            borderColor: `${brand.accentColor}33`,
          }}
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="w-full text-left px-3 py-2.5 rounded text-sm font-medium cursor-pointer"
            style={
              activePage === 'home'
                ? { backgroundColor: brand.beigeColor, color: brand.primaryColor, fontWeight: 600 }
                : { color: brand.textColor }
            }
          >
            Início
          </button>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="w-full text-left px-3 py-2.5 rounded text-sm font-medium cursor-pointer"
              style={
                activePage === item.id
                  ? { backgroundColor: brand.beigeColor, color: brand.primaryColor, fontWeight: 600 }
                  : { color: brand.textColor }
              }
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenRoomBooking();
              }}
              className="w-full px-4 py-3 text-sm font-medium text-white rounded cursor-pointer"
              style={{ backgroundColor: brand.primaryColor }}
            >
              Reservar Quarto
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
