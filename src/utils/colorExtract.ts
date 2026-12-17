export interface ExtractedBrandPalette {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  footerBgColor: string;
  swatches: string[];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function darkenHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return rgbToHex(r * factor, g * factor, b * factor);
}

function getSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === 0) return 0;
  return (max - min) / max;
}

function getLuminance(r: number, g: number, b: number): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export async function extractPaletteFromImageUrl(
  imageUrl: string
): Promise<ExtractedBrandPalette | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 64;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 120) continue;
          const lum = getLuminance(r, g, b);
          // Skip pure white or near-pure white background pixels
          if (lum > 0.94) continue;

          // Quantize into 24-step buckets
          const qr = Math.round(r / 24) * 24;
          const qg = Math.round(g / 24) * 24;
          const qb = Math.round(b / 24) * 24;
          const key = `${qr},${qg},${qb}`;
          const existing = buckets.get(key);
          if (existing) {
            existing.r += r;
            existing.g += g;
            existing.b += b;
            existing.count += 1;
          } else {
            buckets.set(key, { r, g, b, count: 1 });
          }
        }

        const sorted = Array.from(buckets.values())
          .map((bucket) => {
            const avgR = bucket.r / bucket.count;
            const avgG = bucket.g / bucket.count;
            const avgB = bucket.b / bucket.count;
            return {
              hex: rgbToHex(avgR, avgG, avgB),
              r: avgR,
              g: avgG,
              b: avgB,
              count: bucket.count,
              sat: getSaturation(avgR, avgG, avgB),
              lum: getLuminance(avgR, avgG, avgB),
            };
          })
          .sort((a, b) => b.count - a.count);

        if (sorted.length === 0) {
          resolve(null);
          return;
        }

        const swatches = sorted.slice(0, 6).map((c) => c.hex);

        // Primary: darkest rich dominant color for high contrast buttons/headers
        const darkCandidate =
          sorted.find((c) => c.lum >= 0.08 && c.lum <= 0.45) || sorted[0];
        const primaryColor =
          darkCandidate.lum > 0.5 ? darkenHex(darkCandidate.hex, 0.55) : darkCandidate.hex;

        // Accent: most saturated distinct color not identical to primary
        const accentCandidate =
          sorted
            .filter((c) => c.hex !== darkCandidate.hex && c.lum > 0.18 && c.lum < 0.78)
            .sort((a, b) => b.sat - a.sat)[0] || sorted[Math.min(1, sorted.length - 1)];

        const accentColor = accentCandidate ? accentCandidate.hex : '#9E6B55';
        const secondaryColor = sorted[1]?.hex || darkenHex(primaryColor, 1.25);
        const footerBgColor = darkenHex(primaryColor, 0.72);

        resolve({
          primaryColor,
          secondaryColor,
          accentColor,
          footerBgColor,
          swatches,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}
