import type { ResortData } from '../src/types/resort.ts';

export const CURRENT_SEED_VERSION = 2;

export const DEFAULT_RESORT_DATA: ResortData = {
  seedVersion: CURRENT_SEED_VERSION,
  brand: {
    logoUrl: '',
    logoAlt: 'Logótipo Oficial Villa Valrosa Resort',
    // Exact palette extracted from the official Villa Valrosa Resort logo:
    // Castanho-escuro (#543114), Dourado (#B88428), Bege (#F1E2CA), Creme (#FDF9F2), Rosa (#E34D95)
    primaryColor: '#543114',
    secondaryColor: '#7A4C21',
    accentColor: '#B88428',
    roseColor: '#E34D95',
    backgroundColor: '#FDF9F2',
    beigeColor: '#F3E5CE',
    surfaceColor: '#FFFFFF',
    textColor: '#3B210C',
    footerBgColor: '#351D0A',
  },
  institutional: {
    name: 'Villa Valrosa Resort',
    tagline: 'O melhor espaço para relaxar, desfrutar e criar boas memórias',
    heroTitle: 'Elegância, Natureza e Lazer no Villa Valrosa Resort',
    heroSubtitle:
      'Localizado em Zango 2, Zona Industrial, o Villa Valrosa Resort combina piscina ao ar livre, restaurante gastronómico, noites de música ao vivo e acomodações acolhedoras.',
    heroImageUrl: '/assets/aistudio/unnamed__1__49603c3f.jpg',
    heroVideoUrl: '/assets/aistudio/SnapTik.Net_7696114822286495008_hd_173118be.mp4',
    aboutSummary:
      'O Villa Valrosa Resort é um espaço concebido para proporcionar tranquilidade, convívio e conforto. Com uma ampla piscina rodeada por palmeiras e cascata em pedra natural, esplanada ao pôr do sol, gastronomia tradicional e contemporânea, e programação de eventos ao vivo, oferece experiências memoráveis para famílias, casais e encontros empresariais.',
    aboutImageUrl: '/assets/aistudio/transferir_218f1ade.jpeg',
    aboutVideoUrl: '/assets/aistudio/videoplayback__1__176cb55d.mp4',
    history:
      'Localizado no Zango 2, Zona Industrial (por trás das bombas Sonangol), o Villa Valrosa Resort afirma-se como um refúgio de lazer e hospitalidade em Luanda, reunindo espaços exteriores amplos, piscina panorâmica e atendimento próximo.',
    philosophy:
      'A nossa filosofia une serenidade, hospitalidade atenta e celebração dos bons momentos — refletida no simbolismo das palmeiras douradas e da rosa que identificam a nossa marca.',
    experience:
      'Desfrute de dias soalheiros à beira da piscina, refeições servidas na esplanada ao entardecer, noites iluminadas com música ao vivo e estadias tranquilas pensadas para o seu descanso.',
    highlights: [
      {
        id: 'hl-1',
        index: '01',
        title: 'Piscina & Zona de Lazer',
        description:
          'Ampla piscina com cascata em pedra natural, iluminação noturna, espreguiçadeiras e guarda-sóis de palha para relaxar ao longo de todo o dia.',
      },
      {
        id: 'hl-2',
        index: '02',
        title: 'Restaurante & Esplanada',
        description:
          'Pratos da cozinha angolana e internacional — do tradicional cacusso grelhado às pizzas artesanais e cocktails à beira da piscina.',
      },
      {
        id: 'hl-3',
        index: '03',
        title: 'Eventos & Noites ao Vivo',
        description:
          'Programação cultural e musical num ambiente exclusivo ao ar livre, ideal para celebrações especiais e momentos entre amigos.',
      },
      {
        id: 'hl-4',
        index: '04',
        title: 'Alojamento & Reservas Diretas',
        description:
          'Acomodações confortáveis com atendimento personalizado via WhatsApp para confirmação rápida de disponibilidade.',
      },
    ],
  },
  rooms: [
    {
      id: 'room-1',
      name: 'Quarto Villa Valrosa',
      category: 'Alojamento',
      description:
        'Acomodação confortável preparada para estadias tranquilas no Villa Valrosa Resort, com acesso às áreas da piscina e esplanada. As fotografias reais dos interiores e a tarifa oficial podem ser atualizadas diretamente no Painel Administrativo.',
      amenities: [
        'Cama de casal',
        'Casa de banho privativa',
        'Ar condicionado',
        'Acesso à piscina e áreas de lazer',
        'Serviço de restaurante disponível',
      ],
      priceAmount: '',
      currency: 'AOA',
      pricePeriod: 'por noite',
      availability: 'on_request',
      maxGuests: 2,
      featured: true,
      imageUrl: '/assets/aistudio/unnamed__1__49603c3f.jpg',
    },
    {
      id: 'room-2',
      name: 'Suíte Villa Valrosa',
      category: 'Suíte',
      description:
        'Acomodação ampla para casais ou famílias que procuram maior privacidade e conforto junto às zonas de lazer do resort. Configure a descrição detalhada, fotografias dos quartos e preçário no Painel Administrativo.',
      amenities: [
        'Cama King',
        'Zona de estar',
        'Casa de banho privativa',
        'Ar condicionado',
        'Acesso à piscina e esplanada',
      ],
      priceAmount: '',
      currency: 'AOA',
      pricePeriod: 'por noite',
      availability: 'on_request',
      maxGuests: 3,
      featured: true,
      imageUrl: '/assets/aistudio/transferir_218f1ade.jpeg',
    },
  ],
  restaurant: {
    name: 'Restaurante Villa Valrosa',
    subtitle: 'Sabores da Terra, Cozinha na Brasa e Esplanada à Beira da Piscina',
    description:
      'O Restaurante Villa Valrosa oferece uma experiência gastronómica variada servida na sala ou na esplanada junto à piscina. Desde o clássico Cacusso grelhado e pratos completos da casa até pizzas artesanais, hambúrgueres e cocktails ao pôr do sol.',
    ambiance:
      'Ambiente acolhedor ao ar livre junto à piscina e zona coberta em deck de madeira, com iluminação quente ao entardecer e serviço para grupos, famílias e eventos.',
    hours: '',
    dressCode: 'Casual elegante',
    heroImageUrl: '/assets/aistudio/transferir_218f1ade.jpeg',
    secondaryImageUrl: '/assets/aistudio/VidSaver.App_901941221_17890337793689308_1763776120096951611_n_13a853ee.jpg',
    categories: [
      'Pratos da Terra & Peixe',
      'Carnes & Grelhados',
      'Pizzas & Snacks',
      'Cocktails & Bebidas',
    ],
    dishes: [
      {
        id: 'dish-cacusso',
        name: 'Cacusso Grelhado à Villa Valrosa',
        category: 'Pratos da Terra & Peixe',
        description:
          'O prato da terra que não pode faltar: cacusso inteiro grelhado com sementes de sésamo, servido com legumes salteados, batata-doce e limão.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Especialidade da Casa',
        featured: true,
        imageUrl:
          '/assets/aistudio/VidSaver.App_906286761_17890337838689308_3778812976488241925_n_8f38e2f7.jpg',
      },
      {
        id: 'dish-peixe-piscina',
        name: 'Posta de Peixe Grelhado com Batatas',
        category: 'Pratos da Terra & Peixe',
        description:
          'Peixe fresco grelhado servido com batatas cozidas douradas, legumes salteados em azeite e ervas aromáticas.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Servido junto à piscina',
        featured: true,
        imageUrl:
          '/assets/aistudio/VidSaver.App_901941221_17890337793689308_1763776120096951611_n_13a853ee.jpg',
      },
      {
        id: 'dish-frango-completo',
        name: 'Frango Grelhado Completo da Casa',
        category: 'Carnes & Grelhados',
        description:
          'Frango grelhado acompanhado de arroz solto, feijão preto, farofa crocante, couve refogada, banana-pão frita e batata frita.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Prato Completo',
        featured: true,
        imageUrl:
          '/assets/aistudio/VidSaver.App_897383689_17890337748689308_9095487559559992992_n_c7a13e58.jpg',
      },
      {
        id: 'dish-febras',
        name: 'Bifinhos Grelhados com Chips de Batata-Doce',
        category: 'Carnes & Grelhados',
        description:
          'Bifinhos grelhados servidos com rodelas crocantes de batata-doce, banana frita, arroz branco, farofa, couve e feijão preto.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Sugestão do Chef',
        featured: false,
        imageUrl:
          '/assets/aistudio/VidSaver.App_905597775_17890337781689308_2133503237361645452_n_9441b6d8.jpg',
      },
      {
        id: 'dish-frango-panado',
        name: 'Frango Panado Crocante com Arroz de Feijão',
        category: 'Carnes & Grelhados',
        description:
          'Pedaços de frango panado dourado, acompanhados de arroz de feijão temperado e salada fresca de pepino, tomate e cebola.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Tradicional',
        featured: false,
        imageUrl:
          '/assets/aistudio/VidSaver.App_901838861_17890337802689308_9141609497348460578_n_1a215658.jpg',
      },
      {
        id: 'dish-pizza',
        name: 'Pizza Artesanal da Esplanada',
        category: 'Pizzas & Snacks',
        description:
          'Pizza acabada de sair do forno servida em tábua de madeira, ideal para partilhar junto à piscina.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Para partilhar',
        featured: true,
        imageUrl:
          '/assets/aistudio/VidSaver.App_903823934_17890337757689308_7040678881254357557_n_09707834.jpg',
      },
      {
        id: 'dish-burger',
        name: 'Hambúrguer Artesanal com Chips',
        category: 'Pizzas & Snacks',
        description:
          'Hambúrguer suculento em pão brioche tostado, acompanhado de rodelas crocantes de batata temperadas com ervas.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Snack & Jantar',
        featured: false,
        imageUrl: '/assets/aistudio/unnamed_130705b3.png',
      },
      {
        id: 'dish-cocktail',
        name: 'Cocktail Sunset Villa Valrosa',
        category: 'Cocktails & Bebidas',
        description:
          'Cocktail refrescante servido em taça de balão à beira da piscina ao pôr do sol.',
        priceAmount: '',
        currency: 'AOA',
        dietaryNote: 'Bar da Piscina',
        featured: true,
        imageUrl: '/assets/aistudio/unnamed__2__efb3d37b.jpg',
      },
    ],
  },
  gallery: [
    {
      id: 'gal-pool-sunset',
      title: 'Piscina ao Pôr do Sol',
      caption: 'Vista da piscina principal com cascata de pedra natural e área de espreguiçadeiras.',
      category: 'piscina',
      imageUrl: '/assets/aistudio/unnamed__1__49603c3f.jpg',
    },
    {
      id: 'gal-pool-night-video',
      title: 'Ambiente Noturno na Piscina',
      caption: 'Iluminação noturna da piscina, palmeiras e zona de convívio ao ar livre.',
      category: 'piscina',
      imageUrl: '/assets/aistudio/unnamed__1__49603c3f.jpg',
      videoUrl: '/assets/aistudio/SnapTik.Net_7696114822286495008_hd_173118be.mp4',
    },
    {
      id: 'gal-aerial-video',
      title: 'Vista Aérea Villa Valrosa Resort',
      caption: 'Perspetiva aérea do complexo, piscina iluminada e esplanada noturna.',
      category: 'exteriores',
      imageUrl: '/assets/aistudio/transferir_218f1ade.jpeg',
      videoUrl: '/assets/aistudio/videoplayback__1__176cb55d.mp4',
    },
    {
      id: 'gal-terrace',
      title: 'Esplanada & Deck de Madeira',
      caption: 'Zona de refeições e descanso ao entardecer junto à piscina.',
      category: 'exteriores',
      imageUrl: '/assets/aistudio/transferir_218f1ade.jpeg',
    },
    {
      id: 'gal-cacusso',
      title: 'Cacusso Grelhado à Villa Valrosa',
      caption: 'Prato emblemático da gastronomia servida no restaurante do resort.',
      category: 'restaurante',
      imageUrl:
        '/assets/aistudio/VidSaver.App_906286761_17890337838689308_3778812976488241925_n_8f38e2f7.jpg',
    },
    {
      id: 'gal-peixe-vinho',
      title: 'Almoço junto à Piscina',
      caption: 'Peixe grelhado acompanhado de vinho tinto com vista para a cascata.',
      category: 'restaurante',
      imageUrl:
        '/assets/aistudio/VidSaver.App_901941221_17890337793689308_1763776120096951611_n_13a853ee.jpg',
    },
    {
      id: 'gal-pizza',
      title: 'Pizza Artesanal na Esplanada',
      caption: 'Momentos de convívio e partilha à beira da piscina.',
      category: 'restaurante',
      imageUrl:
        '/assets/aistudio/VidSaver.App_903823934_17890337757689308_7040678881254357557_n_09707834.jpg',
    },
    {
      id: 'gal-cocktail',
      title: 'Sunset Cocktail na Piscina',
      caption: 'Bebidas frescas servidas ao fim de tarde no Villa Valrosa.',
      category: 'piscina',
      imageUrl: '/assets/aistudio/unnamed__2__efb3d37b.jpg',
    },
    {
      id: 'gal-musica-vivo',
      title: 'Música ao Vivo à Noite',
      caption: 'Espetáculos e noites temáticas junto à piscina iluminada.',
      category: 'eventos',
      imageUrl:
        '/assets/aistudio/VidSaver.App_659080345_17854947141689308_3787186211371688195_n.jpg_fe8618cd.webp',
    },
    {
      id: 'gal-eventos-1',
      title: 'Eventos & Receções Oficiais',
      caption: 'Convidados no espaço de eventos com identidade visual Villa Valrosa Resort.',
      category: 'eventos',
      imageUrl:
        '/assets/aistudio/VidSaver.App_659561683_17854947132689308_589959126863231140_n.jpg_6a35ff26.webp',
    },
    {
      id: 'gal-brand-card',
      title: 'Identidade Oficial Villa Valrosa Resort',
      caption: 'Zango 2, Zona Industrial — O melhor espaço para relaxar, desfrutar e criar boas memórias.',
      category: 'outros',
      imageUrl:
        '/assets/aistudio/VidSaver.App_904215207_17890337784689308_5382790400877276497_n_5e8bba07.jpg',
    },
  ],
  testimonials: [],
  contacts: {
    address: 'Zango 2, Zona Industrial (por trás das bombas Sonangol)',
    cityRegion: 'Luanda, Angola',
    phone: '+244 936 872 009',
    whatsappNumber: '+244 936 872 009',
    email: 'villavalrosaresort@gmail.com',
    instagramHandle: '@villavalrosa',
    instagramUrl: 'https://www.instagram.com/villavalrosa?evlk=cXZ5amQ5cm5qczFl',
    googleMapsShareUrl: 'https://share.google/bpGPGHnL6ZvlXong3',
    googleMapsEmbedQuery: 'Villa Valrosa Resort, Zango 2, Luanda, Angola',
    checkInTime: '',
    checkOutTime: '',
    receptionHours: '',
    poolHours: '',
  },
  updatedAt: new Date().toISOString(),
};
