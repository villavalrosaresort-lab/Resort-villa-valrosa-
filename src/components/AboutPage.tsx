import { Calendar, Utensils } from 'lucide-react';
import type { ResortData } from '../types/resort.ts';
import { SafeImage } from './SafeImage.tsx';

interface AboutPageProps {
  data: ResortData;
  onOpenRoomBooking: () => void;
  onOpenTableBooking: () => void;
}

export function AboutPage({ data, onOpenRoomBooking, onOpenTableBooking }: AboutPageProps) {
  const { brand, institutional, gallery } = data;
  const secondaryPhotos = gallery.filter((g) => !g.videoUrl).slice(0, 3);

  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Intro Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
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
            <h1
              className="font-display text-4xl sm:text-5xl font-medium leading-[1.1]"
              style={{ color: brand.textColor, textWrap: 'balance' }}
            >
              {institutional.name}
            </h1>
            <p className="text-base sm:text-lg opacity-85 leading-relaxed max-w-prose">
              {institutional.aboutSummary}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenRoomBooking}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white rounded hover:opacity-90 transition-opacity cursor-pointer"
                style={{ backgroundColor: brand.primaryColor }}
              >
                <Calendar className="w-4 h-4" />
                <span>Reservar Estadia</span>
              </button>
              <button
                type="button"
                onClick={onOpenTableBooking}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded border hover:opacity-85 transition-opacity cursor-pointer"
                style={{
                  color: brand.primaryColor,
                  borderColor: `${brand.accentColor}80`,
                  backgroundColor: brand.surfaceColor,
                }}
              >
                <Utensils className="w-4 h-4" style={{ color: brand.roseColor }} />
                <span>Reservar Mesa</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              className="aspect-[4/3] lg:h-full rounded-lg overflow-hidden border bg-[#351D0A]"
              style={{ borderColor: `${brand.accentColor}45` }}
            >
              {institutional.aboutVideoUrl ? (
                <video
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={institutional.aboutImageUrl}
                  className="w-full h-full object-cover"
                >
                  <source src={institutional.aboutVideoUrl} type="video/mp4" />
                </video>
              ) : (
                <SafeImage
                  src={institutional.aboutImageUrl}
                  alt={`Espaços do ${institutional.name}`}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>
        </div>

        {/* Institutional Pillars: History, Philosophy, Experience */}
        <div
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 sm:p-10 rounded-lg border"
          style={{
            backgroundColor: brand.surfaceColor,
            borderColor: `${brand.accentColor}40`,
          }}
        >
          <article className="space-y-3">
            <p
              className="text-xs uppercase tracking-widest font-semibold"
              style={{ color: brand.accentColor }}
            >
              01 · Localização &amp; História
            </p>
            <h2 className="font-display text-2xl font-medium" style={{ color: brand.textColor }}>
              Origem &amp; Trajetória
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">{institutional.history}</p>
          </article>

          <article className="space-y-3">
            <p
              className="text-xs uppercase tracking-widest font-semibold"
              style={{ color: brand.roseColor }}
            >
              02 · Identidade
            </p>
            <h2 className="font-display text-2xl font-medium" style={{ color: brand.textColor }}>
              Filosofia de Hospitalidade
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">{institutional.philosophy}</p>
          </article>

          <article className="space-y-3">
            <p
              className="text-xs uppercase tracking-widest font-semibold"
              style={{ color: brand.accentColor }}
            >
              03 · Vivência
            </p>
            <h2 className="font-display text-2xl font-medium" style={{ color: brand.textColor }}>
              Experiência Oferecida
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">{institutional.experience}</p>
          </article>
        </div>

        {/* Real Photographs Strip */}
        {secondaryPhotos.length > 0 && (
          <div className="space-y-6">
            <h2 className="font-display text-3xl font-medium" style={{ color: brand.textColor }}>
              Espaços &amp; Atmosfera Real
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {secondaryPhotos.map((photo) => (
                <figure
                  key={photo.id}
                  className="rounded-lg overflow-hidden border"
                  style={{
                    backgroundColor: brand.surfaceColor,
                    borderColor: `${brand.accentColor}40`,
                  }}
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="p-4 space-y-1">
                    <p className="font-display text-lg font-medium" style={{ color: brand.textColor }}>
                      {photo.title}
                    </p>
                    <p className="text-xs opacity-75">{photo.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
