export type RoomAvailability = 'available' | 'limited' | 'on_request' | 'unavailable';

export type GalleryCategory =
  | 'quartos'
  | 'restaurante'
  | 'piscina'
  | 'exteriores'
  | 'eventos'
  | 'outros';

export interface BrandTheme {
  logoUrl: string;
  logoAlt: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  roseColor: string;
  backgroundColor: string;
  beigeColor: string;
  surfaceColor: string;
  textColor: string;
  footerBgColor: string;
}

export interface InstitutionalInfo {
  name: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  aboutSummary: string;
  aboutImageUrl: string;
  aboutVideoUrl: string;
  history: string;
  philosophy: string;
  experience: string;
  highlights: Array<{
    id: string;
    index: string;
    title: string;
    description: string;
  }>;
}

export interface RoomItem {
  id: string;
  name: string;
  category: string;
  description: string;
  amenities: string[];
  priceAmount: string;
  currency: string;
  pricePeriod: string;
  availability: RoomAvailability;
  maxGuests: number;
  featured: boolean;
  imageUrl: string;
}

export interface DishItem {
  id: string;
  name: string;
  category: string;
  description: string;
  priceAmount: string;
  currency: string;
  dietaryNote: string;
  featured: boolean;
  imageUrl: string;
}

export interface RestaurantInfo {
  name: string;
  subtitle: string;
  description: string;
  ambiance: string;
  hours: string;
  dressCode: string;
  heroImageUrl: string;
  secondaryImageUrl: string;
  categories: string[];
  dishes: DishItem[];
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  imageUrl: string;
  videoUrl?: string;
}

export interface TestimonialItem {
  id: string;
  author: string;
  origin: string;
  stayContext: string;
  quote: string;
}

export interface ContactInfo {
  address: string;
  cityRegion: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  googleMapsShareUrl: string;
  googleMapsEmbedQuery: string;
  checkInTime: string;
  checkOutTime: string;
  receptionHours: string;
  poolHours: string;
}

export interface ResortData {
  seedVersion?: number;
  brand: BrandTheme;
  institutional: InstitutionalInfo;
  rooms: RoomItem[];
  restaurant: RestaurantInfo;
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  contacts: ContactInfo;
  updatedAt: string;
}
