import type { BrandTheme } from '../types/resort.ts';

interface ResortLogoProps {
  brand: BrandTheme;
  name: string;
  onDark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ResortLogo({ brand, name, onDark = false, size = 'sm' }: ResortLogoProps) {
  if (brand.logoUrl) {
    return (
      <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
        <img
          src={brand.logoUrl}
          alt={brand.logoAlt || name}
          referrerPolicy="no-referrer"
          className={`${size === 'lg' ? 'h-14' : size === 'md' ? 'h-11' : 'h-9'} w-auto max-w-[160px] object-contain`}
        />
        <span
          className={`font-display ${size === 'lg' ? 'text-2xl' : 'text-xl'} font-semibold tracking-tight ${
            onDark ? 'text-white' : ''
          }`}
          style={!onDark ? { color: brand.textColor } : undefined}
        >
          {name}
        </span>
      </span>
    );
  }

  const gold = onDark ? '#E2B45A' : brand.accentColor || '#B88428';
  const brown = onDark ? '#FAF0DF' : brand.primaryColor || '#543114';
  const rose = brand.roseColor || '#E34D95';
  const heightClass = size === 'lg' ? 'h-16' : size === 'md' ? 'h-12' : 'h-10 sm:h-11';

  return (
    <span className="inline-flex items-center whitespace-nowrap shrink-0" aria-label={name}>
      <svg
        viewBox="0 0 280 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${heightClass} w-auto`}
        role="img"
        aria-label={name}
      >
        {/* Two Golden Palm Trees rising from golden ground hill */}
        <path
          d="M14 82C22 77 36 77 44 82H14Z"
          fill={gold}
        />
        {/* Left Palm Trunk */}
        <path
          d="M27 80C26 65 23 50 18 38C20 38 22 39 23 41C27 53 30 66 30 80H27Z"
          fill={gold}
        />
        {/* Right Taller Palm Trunk */}
        <path
          d="M31 80C32 62 35 45 43 29C45 30 46 31 46 33C39 48 36 63 35 80H31Z"
          fill={gold}
        />
        {/* Left Palm Fronds */}
        <g fill={gold}>
          <path d="M19 38C12 34 6 35 2 38C7 37 13 38 19 40Z" />
          <path d="M19 38C11 38 5 42 2 47C7 43 13 41 19 40Z" />
          <path d="M19 38C14 43 10 49 9 54C12 49 16 44 20 40Z" />
          <path d="M20 37C15 31 11 26 6 24C12 27 16 32 20 37Z" />
          <path d="M20 37C20 30 19 24 16 20C20 25 22 31 21 37Z" />
          <path d="M21 38C26 32 32 29 37 29C31 32 26 35 21 39Z" />
        </g>
        {/* Right Palm Fronds */}
        <g fill={gold}>
          <path d="M44 30C37 24 30 23 24 25C30 25 37 27 43 31Z" />
          <path d="M44 30C39 22 35 16 31 13C36 17 41 23 44 29Z" />
          <path d="M45 30C45 22 45 15 43 10C46 16 47 23 46 30Z" />
          <path d="M45 30C51 24 58 21 65 21C58 24 51 27 46 31Z" />
          <path d="M45 31C53 29 61 31 67 35C60 33 53 32 45 32Z" />
          <path d="M45 32C52 35 58 40 62 46C57 41 51 36 44 33Z" />
        </g>

        {/* "VILLA" Centered Above VALROSA */}
        <text
          x="146"
          y="33"
          textAnchor="middle"
          fill={brown}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="16"
          fontWeight="700"
          letterSpacing="5.5"
        >
          VILLA
        </text>

        {/* "VALR" */}
        <text
          x="52"
          y="71"
          fill={brown}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="41"
          fontWeight="600"
          letterSpacing="-0.5"
        >
          VALR
        </text>

        {/* Crescent "O" cradling the Pink Rose */}
        <path
          d="M178 43C165 43 156 52 156 62.5C156 72.5 164.5 79 175.5 79C182 79 187.5 76.2 190 71.5C187 74.5 182.5 76.2 177.5 76.2C168.5 76.2 162.5 70 162.5 61.5C162.5 52.5 168.5 45.8 177 45.8C181.2 45.8 184.5 47 187 49C185 45.2 181.8 43 178 43Z"
          fill={gold}
        />
        {/* Pink Rose Flower inside O */}
        <g transform="translate(167, 45)">
          {/* Outer petals */}
          <path
            d="M14 28C7 26 2 20 3 13C7 15 11 19 14 28Z"
            fill={rose}
          />
          <path
            d="M15 28C23 26 28 20 27 13C23 15 19 19 15 28Z"
            fill={rose}
          />
          <path
            d="M14.5 27C8 23 6 14 10 8C13 11 14 18 14.5 27Z"
            fill="#EE6EAA"
          />
          <path
            d="M14.5 27C21 23 23 14 19 8C16 11 15 18 14.5 27Z"
            fill="#D83B84"
          />
          {/* Inner rose spiral */}
          <ellipse cx="14.5" cy="11.5" rx="5.5" ry="4.5" fill={rose} />
          <path
            d="M11 11.5C11 9.5 12.8 8.2 14.8 8.4C16.8 8.6 18 10 17.6 11.8C17.2 13.4 15.2 14 13.5 13.4C12.3 13 12 11.6 13.2 10.9C14.2 10.3 15.4 10.8 15.5 11.8"
            stroke="#FFF0F7"
            strokeWidth="1.15"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* "SA" */}
        <text
          x="196"
          y="71"
          fill={brown}
          fontFamily="'Cormorant Garamond', Georgia, serif"
          fontSize="41"
          fontWeight="600"
          letterSpacing="-0.5"
        >
          SA
        </text>

        {/* Flanked lines and "R E S O R T" */}
        <line x1="66" y1="87" x2="104" y2="87" stroke={gold} strokeWidth="1.2" />
        <text
          x="152"
          y="90.5"
          textAnchor="middle"
          fill={brown}
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="10"
          fontWeight="600"
          letterSpacing="5.5"
        >
          RESORT
        </text>
        <line x1="200" y1="87" x2="238" y2="87" stroke={gold} strokeWidth="1.2" />
      </svg>
    </span>
  );
}
