import { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage.tsx';
import { AdminPanel } from './components/AdminPanel.tsx';
import { ContactsPage } from './components/ContactsPage.tsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.tsx';
import { Footer } from './components/Footer.tsx';
import { GalleryPage } from './components/GalleryPage.tsx';
import { Header, type ActivePage } from './components/Header.tsx';
import { HomePage } from './components/HomePage.tsx';
import { RestaurantPage } from './components/RestaurantPage.tsx';
import { RoomBookingModal } from './components/RoomBookingModal.tsx';
import { RoomsPage } from './components/RoomsPage.tsx';
import { TableBookingModal } from './components/TableBookingModal.tsx';
import type { ResortData, RoomItem } from './types/resort.ts';

function parsePageFromHash(): ActivePage {
  const clean = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (
    clean === 'about' ||
    clean === 'rooms' ||
    clean === 'restaurant' ||
    clean === 'gallery' ||
    clean === 'contacts' ||
    clean === 'admin'
  ) {
    return clean;
  }
  return 'home';
}

export default function App() {
  const [data, setData] = useState<ResortData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activePage, setActivePage] = useState<ActivePage>(() => parsePageFromHash());

  // Admin token stored strictly in React memory
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<RoomItem | null>(null);
  const [tableModalOpen, setTableModalOpen] = useState(false);

  const loadResortData = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/resort');
      if (!res.ok) throw new Error('Falha ao carregar dados');
      const json = (await res.json()) as ResortData;
      setData(json);
    } catch {
      setLoadError('Não foi possível carregar os dados do Resort Villa Valrosa.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadResortData();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parsePageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Sync dynamic brand CSS variables & SEO document metadata
  useEffect(() => {
    if (!data) return;
    const root = document.documentElement;
    root.style.setProperty('--vv-primary', data.brand.primaryColor);
    root.style.setProperty('--vv-secondary', data.brand.secondaryColor);
    root.style.setProperty('--vv-accent', data.brand.accentColor);
    root.style.setProperty('--vv-rose', data.brand.roseColor || '#E34D95');
    root.style.setProperty('--vv-bg', data.brand.backgroundColor);
    root.style.setProperty('--vv-beige', data.brand.beigeColor || '#F3E5CE');
    root.style.setProperty('--vv-surface', data.brand.surfaceColor);
    root.style.setProperty('--vv-text', data.brand.textColor);
    root.style.setProperty('--vv-footer-bg', data.brand.footerBgColor);

    const pageTitles: Record<ActivePage, string> = {
      home: `${data.institutional.name} – Lazer, Gastronomia & Alojamento`,
      about: `Sobre o Resort – ${data.institutional.name}`,
      rooms: `Quartos e Acomodações – ${data.institutional.name}`,
      restaurant: `${data.restaurant.name} – ${data.institutional.name}`,
      gallery: `Galeria – ${data.institutional.name}`,
      contacts: `Contactos & Localização – ${data.institutional.name}`,
      admin: `Painel Administrativo – ${data.institutional.name}`,
    };
    document.title = pageTitles[activePage];
  }, [data, activePage]);

  const navigate = (page: ActivePage) => {
    setActivePage(page);
    window.location.hash = page === 'home' ? '' : `#/${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRoomBooking = (room?: RoomItem) => {
    setSelectedRoomForBooking(room || null);
    setRoomModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF9F2] text-[#3B210C]">
        <div className="text-center space-y-2">
          <p className="font-display text-3xl font-medium">Villa Valrosa Resort</p>
          <p className="text-xs tracking-widest uppercase text-[#7A4C21]">
            A carregar experiência...
          </p>
        </div>
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF9F2] p-6">
        <div className="max-w-md text-center space-y-4">
          <h1 className="font-display text-3xl text-[#3B210C]">Villa Valrosa Resort</h1>
          <p className="text-sm text-[#7A4C21]">{loadError}</p>
          <button
            type="button"
            onClick={loadResortData}
            className="px-5 py-2.5 text-sm font-medium text-white bg-[#543114] rounded-lg cursor-pointer"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: data.brand.backgroundColor,
        color: data.brand.textColor,
      }}
    >
      <Header
        brand={data.brand}
        resortName={data.institutional.name}
        activePage={activePage}
        onNavigate={navigate}
        onOpenRoomBooking={() => openRoomBooking()}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            data={data}
            onNavigate={navigate}
            onOpenRoomBooking={openRoomBooking}
            onOpenTableBooking={() => setTableModalOpen(true)}
          />
        )}
        {activePage === 'about' && (
          <AboutPage
            data={data}
            onOpenRoomBooking={() => openRoomBooking()}
            onOpenTableBooking={() => setTableModalOpen(true)}
          />
        )}
        {activePage === 'rooms' && (
          <RoomsPage data={data} onOpenRoomBooking={openRoomBooking} />
        )}
        {activePage === 'restaurant' && (
          <RestaurantPage
            data={data}
            onOpenTableBooking={() => setTableModalOpen(true)}
          />
        )}
        {activePage === 'gallery' && <GalleryPage data={data} />}
        {activePage === 'contacts' && (
          <ContactsPage
            data={data}
            onOpenRoomBooking={() => openRoomBooking()}
            onOpenTableBooking={() => setTableModalOpen(true)}
          />
        )}
        {activePage === 'admin' && (
          <AdminPanel
            data={data}
            adminToken={adminToken}
            onTokenChange={setAdminToken}
            onDataUpdated={setData}
            onExitAdmin={() => navigate('home')}
          />
        )}
      </main>

      <Footer
        data={data}
        onNavigate={navigate}
        onOpenRoomBooking={() => openRoomBooking()}
        onOpenTableBooking={() => setTableModalOpen(true)}
      />

      {activePage !== 'admin' && (
        <FloatingWhatsApp
          data={data}
          onOpenRoomBooking={() => openRoomBooking()}
          onOpenTableBooking={() => setTableModalOpen(true)}
        />
      )}

      <RoomBookingModal
        open={roomModalOpen}
        data={data}
        initialRoom={selectedRoomForBooking}
        onClose={() => setRoomModalOpen(false)}
      />

      <TableBookingModal
        open={tableModalOpen}
        data={data}
        onClose={() => setTableModalOpen(false)}
      />
    </div>
  );
}
