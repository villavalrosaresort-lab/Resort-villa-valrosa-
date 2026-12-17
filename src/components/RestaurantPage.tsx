import { useState } from 'react';
import { Clock, Sparkles, Utensils } from 'lucide-react';
import type { ResortData } from '../types/resort.ts';
import { formatPriceDisplay } from '../utils/whatsapp.ts';
import { SafeImage } from './SafeImage.tsx';

interface RestaurantPageProps {
  data: ResortData;
  onOpenTableBooking: () => void;
}

export function RestaurantPage({ data, onOpenTableBooking }: RestaurantPageProps) {
  const { brand, restaurant } = data;
  const allCategories = ['Todos', ...restaurant.categories];
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  const filteredDishes =
    selectedCategory === 'Todos'
      ? restaurant.dishes
      : restaurant.dishes.filter((d) => d.category === selectedCategory);

  return (
    <div className="py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Restaurant Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p
              className="text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
              style={{ color: brand.accentColor }}
            >
              <span
                className="w-4 h-px inline-block"
                style={{ backgroundColor: brand.roseColor }}
                aria-hidden="true"
              />
              <span>Experiência Gastronómica</span>
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl font-medium leading-[1.1]"
              style={{ color: brand.textColor, textWrap: 'balance' }}
            >
              {restaurant.name}
            </h1>
            {restaurant.subtitle && (
              <p className="font-display text-xl italic" style={{ color: brand.secondaryColor }}>
                {restaurant.subtitle}
              </p>
            )}
            <p className="opacity-85 leading-relaxed">{restaurant.description}</p>

            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-t border-b text-sm"
              style={{ borderColor: `${brand.accentColor}38` }}
            >
              <div className="space-y-1">
                <p
                  className="text-xs uppercase tracking-widest flex items-center gap-1.5"
                  style={{ color: brand.secondaryColor }}
                >
                  <Clock className="w-3.5 h-3.5" style={{ color: brand.accentColor }} />
                  <span>Horários de Funcionamento</span>
                </p>
                <p className="font-medium tabular-nums" style={{ color: brand.textColor }}>
                  {restaurant.hours || 'A definir no painel administrativo'}
                </p>
              </div>
              <div className="space-y-1">
                <p
                  className="text-xs uppercase tracking-widest flex items-center gap-1.5"
                  style={{ color: brand.secondaryColor }}
                >
                  <Sparkles className="w-3.5 h-3.5" style={{ color: brand.roseColor }} />
                  <span>Ambiente &amp; Serviço</span>
                </p>
                <p className="font-medium" style={{ color: brand.textColor }}>
                  {restaurant.dressCode || 'Casual elegante'}
                </p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={onOpenTableBooking}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium text-white rounded hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: brand.primaryColor }}
              >
                <Utensils className="w-4 h-4" />
                <span>Reservar Mesa</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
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
                alt={`Pratos do ${restaurant.name}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Ambiance note */}
        {restaurant.ambiance && (
          <div
            className="p-6 sm:p-8 rounded-lg border flex flex-col md:flex-row md:items-center justify-between gap-6"
            style={{
              backgroundColor: brand.beigeColor,
              borderColor: `${brand.accentColor}45`,
            }}
          >
            <div className="space-y-1 max-w-3xl">
              <h2 className="font-display text-2xl font-medium" style={{ color: brand.textColor }}>
                O Ambiente à Mesa
              </h2>
              <p className="text-sm opacity-85 leading-relaxed">{restaurant.ambiance}</p>
            </div>
            <button
              type="button"
              onClick={onOpenTableBooking}
              className="px-5 py-2.5 text-xs font-medium rounded border hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              style={{
                color: brand.primaryColor,
                borderColor: `${brand.accentColor}80`,
                backgroundColor: brand.surfaceColor,
              }}
            >
              Solicitar Reserva de Mesa
            </button>
          </div>
        )}

        {/* Menu Gastronómico */}
        <section className="space-y-8">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b"
            style={{ borderColor: `${brand.accentColor}38` }}
          >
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
                <span>Ementa Oficial</span>
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium" style={{ color: brand.textColor }}>
                Menu Gastronómico
              </h2>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-lg"
              style={{ backgroundColor: brand.beigeColor }}
            >
              {allCategories.map((cat) => {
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
          </div>

          {filteredDishes.length === 0 ? (
            <div
              className="py-14 text-center opacity-75 border rounded-lg bg-white"
              style={{ borderColor: `${brand.accentColor}38` }}
            >
              Nenhum prato cadastrado nesta categoria. Utilize o Painel Administrativo para adicionar
              os itens oficiais da carta.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredDishes.map((dish) => (
                <article
                  key={dish.id}
                  className="flex flex-col sm:flex-row gap-5 p-5 rounded-lg border"
                  style={{
                    backgroundColor: brand.surfaceColor,
                    borderColor: `${brand.accentColor}38`,
                  }}
                >
                  <div className="w-full sm:w-40 aspect-[4/3] sm:aspect-square rounded-md overflow-hidden bg-[#E9DAC0] shrink-0">
                    <SafeImage
                      src={dish.imageUrl}
                      alt={dish.name}
                      className="w-full h-full object-cover"
                      fallbackTitle={dish.name}
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div
                        className="flex items-center gap-2 text-xs font-medium"
                        style={{ color: brand.secondaryColor }}
                      >
                        <span>{dish.category}</span>
                        {dish.dietaryNote && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span style={{ color: brand.accentColor }}>{dish.dietaryNote}</span>
                          </>
                        )}
                      </div>
                      <h3
                        className="font-display text-2xl font-medium"
                        style={{ color: brand.textColor }}
                      >
                        {dish.name}
                      </h3>
                      <p className="text-sm opacity-80 leading-relaxed">{dish.description}</p>
                    </div>

                    <div
                      className="pt-2 border-t flex items-center justify-between"
                      style={{ borderColor: `${brand.accentColor}24` }}
                    >
                      <span
                        className="text-sm font-semibold tabular-nums"
                        style={{ color: brand.primaryColor }}
                      >
                        {formatPriceDisplay(dish.priceAmount, dish.currency)}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
