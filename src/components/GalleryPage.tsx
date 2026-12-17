import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import type { GalleryCategory, GalleryItem, ResortData } from '../types/resort.ts';
import { SafeImage } from './SafeImage.tsx';

interface GalleryPageProps {
  data: ResortData;
}

const CATEGORY_LABELS: Record<'all' | GalleryCategory, string> = {
  all: 'Todos os Espaços',
  piscina: 'Piscina',
  restaurante: 'Restaurante',
  exteriores: 'Áreas Exteriores',
  eventos: 'Eventos & Música',
  quartos: 'Quartos',
  outros: 'Identidade & Outros',
};

export function GalleryPage({ data }: GalleryPageProps) {
  const { brand, gallery } = data;
  const [filter, setFilter] = useState<'all' | GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered: GalleryItem[] =
    filter === 'all' ? gallery : gallery.filter((g) => g.category === filter);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const activeMedia = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b"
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
              <span>Fotografias &amp; Vídeos Reais</span>
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl font-medium"
              style={{ color: brand.textColor }}
            >
              Galeria Villa Valrosa
            </h1>
            <p className="opacity-80">
              Explore a piscina, a esplanada, a gastronomia, os eventos ao vivo e a vista aérea do
              resort.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg"
            style={{ backgroundColor: brand.beigeColor }}
          >
            {(Object.keys(CATEGORY_LABELS) as Array<'all' | GalleryCategory>).map((key) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setFilter(key);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active ? 'bg-white shadow-sm font-semibold' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ color: active ? brand.primaryColor : brand.textColor }}
                >
                  {CATEGORY_LABELS[key]}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            className="py-16 text-center opacity-75 border rounded-lg bg-white"
            style={{ borderColor: `${brand.accentColor}38` }}
          >
            Sem registos publicados nesta categoria.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group text-left rounded-lg overflow-hidden border cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: brand.surfaceColor,
                  borderColor: `${brand.accentColor}38`,
                }}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#E9DAC0]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 vv-ease group-hover:scale-[1.03]"
                  />
                  {item.videoUrl && (
                    <span
                      className="absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md"
                      style={{ backgroundColor: `${brand.primaryColor}E6` }}
                      aria-label="Reproduzir vídeo"
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </span>
                  )}
                </div>
                <div className="p-5 space-y-1">
                  <p
                    className="text-xs font-medium"
                    style={{ color: brand.accentColor }}
                  >
                    {CATEGORY_LABELS[item.category]}
                  </p>
                  <h2 className="font-display text-xl font-medium" style={{ color: brand.textColor }}>
                    {item.title}
                  </h2>
                  {item.caption && (
                    <p className="text-xs opacity-75 line-clamp-2">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox supporting both Photos and Videos */}
      {activeMedia && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#1B0E05]/92 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeMedia.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
            aria-label="Fechar visualização"
          >
            <X className="w-5 h-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length)
                }
                className="absolute left-4 sm:left-6 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
                aria-label="Item anterior"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % filtered.length)}
                className="absolute right-4 sm:right-6 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
                aria-label="Item seguinte"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl w-full space-y-4">
            <div className="max-h-[75vh] overflow-hidden rounded-lg flex items-center justify-center bg-black">
              {activeMedia.videoUrl ? (
                <video
                  key={activeMedia.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  poster={activeMedia.imageUrl}
                  className="max-h-[75vh] w-full object-contain"
                >
                  <source src={activeMedia.videoUrl} type="video/mp4" />
                </video>
              ) : (
                <SafeImage
                  src={activeMedia.imageUrl}
                  alt={activeMedia.title}
                  className="max-h-[75vh] w-auto object-contain"
                />
              )}
            </div>
            <div className="text-center text-white space-y-1">
              <p className="font-display text-2xl">{activeMedia.title}</p>
              {activeMedia.caption && (
                <p className="text-sm text-[#F3E5CE]">{activeMedia.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
