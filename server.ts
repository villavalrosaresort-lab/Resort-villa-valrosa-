import crypto from 'node:crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { CURRENT_SEED_VERSION, DEFAULT_RESORT_DATA } from './server/defaultData.ts';
import type { ResortData } from './src/types/resort.ts';

dotenv.config();

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const RESORT_FILE = path.resolve(DATA_DIR, 'resort-data.json');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const revokedTokens = new Set<string>();

interface StoredAuth {
  salt: string;
  hash: string;
  claimedAt: string;
}

function readJsonFile<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath: string, payload: unknown): void {
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function getResortData(): ResortData {
  const saved = readJsonFile<ResortData>(RESORT_FILE);
  if (!saved || (saved.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
    writeJsonAtomic(RESORT_FILE, DEFAULT_RESORT_DATA);
    return DEFAULT_RESORT_DATA;
  }
  return {
    ...DEFAULT_RESORT_DATA,
    ...saved,
    brand: { ...DEFAULT_RESORT_DATA.brand, ...(saved.brand || {}) },
    institutional: { ...DEFAULT_RESORT_DATA.institutional, ...(saved.institutional || {}) },
    restaurant: { ...DEFAULT_RESORT_DATA.restaurant, ...(saved.restaurant || {}) },
    contacts: { ...DEFAULT_RESORT_DATA.contacts, ...(saved.contacts || {}) },
  };
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getStoredAuth(): StoredAuth | null {
  return readJsonFile<StoredAuth>(AUTH_FILE);
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifySecretEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createAdminToken(): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp, nonce })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!verifySecretEqual(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return '';
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Sessão administrativa inválida ou expirada.' });
    return;
  }
  next();
}

function sanitizeImageUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeVideoUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeExternalUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeText(val: unknown, maxLen = 2000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeColor(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

function detectImageExtension(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded images safely with path confinement
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(rawName)) {
      res.status(404).end();
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(resolved);
  });

  // Public resort data
  app.get('/api/resort', (_req: Request, res: Response) => {
    res.json(getResortData());
  });

  // Admin auth status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envPasscode = getEnvPasscode();
    const stored = getStoredAuth();
    const configured = Boolean(envPasscode || stored);
    const token = extractBearerToken(req);
    res.json({
      configured,
      envControlled: Boolean(envPasscode),
      authenticated: verifyAdminToken(token),
    });
  });

  // First-run admin password claim (only when env passcode is unset and no hash claimed yet)
  app.post('/api/admin/claim', (req: Request, res: Response) => {
    if (getEnvPasscode()) {
      res.status(403).json({
        error: 'A palavra-chave de administrador está definida pela configuração do servidor.',
      });
      return;
    }
    if (getStoredAuth()) {
      res.status(409).json({
        error: 'O acesso administrativo já foi ativado. Inicie sessão com a sua palavra-chave.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        error: 'A palavra-chave deve ter entre 6 e 128 caracteres.',
      });
      return;
    }
    const { salt, hash } = hashPassword(password);
    writeJsonAtomic(AUTH_FILE, {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    });
    const token = createAdminToken();
    res.json({ token });
  });

  // Admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password) {
      res.status(400).json({ error: 'Introduza a palavra-chave de acesso.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    if (envPasscode) {
      if (!verifySecretEqual(password, envPasscode)) {
        res.status(401).json({ error: 'Palavra-chave incorreta.' });
        return;
      }
      res.json({ token: createAdminToken() });
      return;
    }

    const stored = getStoredAuth();
    if (!stored) {
      res.status(400).json({
        error: 'Acesso ainda não configurado. Defina a palavra-chave inicial.',
      });
      return;
    }

    const { hash } = hashPassword(password, stored.salt);
    if (!verifySecretEqual(hash, stored.hash)) {
      res.status(401).json({ error: 'Palavra-chave incorreta.' });
      return;
    }

    res.json({ token: createAdminToken() });
  });

  // Admin logout
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) revokedTokens.add(token);
    res.json({ ok: true });
  });

  // Admin change password (only when not env-controlled)
  app.post('/api/admin/password', requireAdmin, (req: Request, res: Response) => {
    if (getEnvPasscode()) {
      res.status(403).json({
        error: 'A palavra-chave é gerida pela variável de ambiente ADMIN_PASSCODE.',
      });
      return;
    }
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'A nova palavra-chave deve ter entre 6 e 128 caracteres.' });
      return;
    }
    const stored = getStoredAuth();
    if (!stored) {
      res.status(400).json({ error: 'Credencial não encontrada.' });
      return;
    }
    const check = hashPassword(currentPassword, stored.salt);
    if (!verifySecretEqual(check.hash, stored.hash)) {
      res.status(401).json({ error: 'Palavra-chave atual incorreta.' });
      return;
    }
    const updated = hashPassword(newPassword);
    writeJsonAtomic(AUTH_FILE, {
      salt: updated.salt,
      hash: updated.hash,
      claimedAt: new Date().toISOString(),
    });
    res.json({ ok: true });
  });

  // Admin image upload (PNG / JPG / WEBP, verified by magic bytes)
  app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({
        error: 'Formato inválido. Carregue uma imagem PNG, JPG ou WebP.',
      });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'A imagem deve ter até 5 MB.' });
      return;
    }
    const ext = detectImageExtension(buffer);
    if (!ext) {
      res.status(400).json({
        error: 'O ficheiro não corresponde a uma imagem PNG, JPG ou WebP válida.',
      });
      return;
    }
    const filename = `${crypto.randomUUID()}.${ext}`;
    const dest = path.resolve(UPLOADS_DIR, filename);
    if (!dest.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Caminho inválido.' });
      return;
    }
    fs.writeFileSync(dest, buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  // Update resort data
  app.put('/api/admin/resort', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Partial<ResortData>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Dados inválidos.' });
      return;
    }

    const current = getResortData();

    const sanitized: ResortData = {
      seedVersion: CURRENT_SEED_VERSION,
      brand: {
        logoUrl: sanitizeImageUrl(body.brand?.logoUrl),
        logoAlt: sanitizeText(body.brand?.logoAlt, 140) || current.brand.logoAlt,
        primaryColor: sanitizeColor(body.brand?.primaryColor, current.brand.primaryColor),
        secondaryColor: sanitizeColor(body.brand?.secondaryColor, current.brand.secondaryColor),
        accentColor: sanitizeColor(body.brand?.accentColor, current.brand.accentColor),
        roseColor: sanitizeColor(body.brand?.roseColor, current.brand.roseColor),
        backgroundColor: sanitizeColor(body.brand?.backgroundColor, current.brand.backgroundColor),
        beigeColor: sanitizeColor(body.brand?.beigeColor, current.brand.beigeColor),
        surfaceColor: sanitizeColor(body.brand?.surfaceColor, current.brand.surfaceColor),
        textColor: sanitizeColor(body.brand?.textColor, current.brand.textColor),
        footerBgColor: sanitizeColor(body.brand?.footerBgColor, current.brand.footerBgColor),
      },
      institutional: {
        name: sanitizeText(body.institutional?.name, 120) || current.institutional.name,
        tagline: sanitizeText(body.institutional?.tagline, 200),
        heroTitle: sanitizeText(body.institutional?.heroTitle, 200) || current.institutional.heroTitle,
        heroSubtitle: sanitizeText(body.institutional?.heroSubtitle, 600),
        heroImageUrl: sanitizeImageUrl(body.institutional?.heroImageUrl) || current.institutional.heroImageUrl,
        heroVideoUrl: sanitizeVideoUrl(body.institutional?.heroVideoUrl),
        aboutSummary: sanitizeText(body.institutional?.aboutSummary, 1500),
        aboutImageUrl: sanitizeImageUrl(body.institutional?.aboutImageUrl) || current.institutional.aboutImageUrl,
        aboutVideoUrl: sanitizeVideoUrl(body.institutional?.aboutVideoUrl),
        history: sanitizeText(body.institutional?.history, 2500),
        philosophy: sanitizeText(body.institutional?.philosophy, 2000),
        experience: sanitizeText(body.institutional?.experience, 2000),
        highlights: Array.isArray(body.institutional?.highlights)
          ? body.institutional.highlights.slice(0, 8).map((h, idx) => ({
              id: sanitizeText(h.id, 60) || `hl-${idx + 1}`,
              index: sanitizeText(h.index, 12) || String(idx + 1).padStart(2, '0'),
              title: sanitizeText(h.title, 120),
              description: sanitizeText(h.description, 400),
            }))
          : current.institutional.highlights,
      },
      rooms: Array.isArray(body.rooms)
        ? body.rooms.slice(0, 40).map((r, idx) => ({
            id: sanitizeText(r.id, 60) || `room-${idx + 1}`,
            name: sanitizeText(r.name, 120),
            category: sanitizeText(r.category, 80) || 'Alojamento',
            description: sanitizeText(r.description, 1500),
            amenities: Array.isArray(r.amenities)
              ? r.amenities.map((a) => sanitizeText(a, 80)).filter(Boolean).slice(0, 20)
              : [],
            priceAmount: sanitizeText(r.priceAmount, 40),
            currency: sanitizeText(r.currency, 10) || 'AOA',
            pricePeriod: sanitizeText(r.pricePeriod, 40) || 'por noite',
            availability:
              r.availability === 'available' ||
              r.availability === 'limited' ||
              r.availability === 'on_request' ||
              r.availability === 'unavailable'
                ? r.availability
                : 'on_request',
            maxGuests: Math.max(1, Math.min(20, Number(r.maxGuests) || 2)),
            featured: Boolean(r.featured),
            imageUrl: sanitizeImageUrl(r.imageUrl) || current.institutional.heroImageUrl,
          }))
        : current.rooms,
      restaurant: {
        name: sanitizeText(body.restaurant?.name, 120) || current.restaurant.name,
        subtitle: sanitizeText(body.restaurant?.subtitle, 200),
        description: sanitizeText(body.restaurant?.description, 2000),
        ambiance: sanitizeText(body.restaurant?.ambiance, 1000),
        hours: sanitizeText(body.restaurant?.hours, 200),
        dressCode: sanitizeText(body.restaurant?.dressCode, 100),
        heroImageUrl: sanitizeImageUrl(body.restaurant?.heroImageUrl) || current.restaurant.heroImageUrl,
        secondaryImageUrl:
          sanitizeImageUrl(body.restaurant?.secondaryImageUrl) || current.restaurant.secondaryImageUrl,
        categories: Array.isArray(body.restaurant?.categories)
          ? body.restaurant.categories.map((c) => sanitizeText(c, 60)).filter(Boolean).slice(0, 20)
          : current.restaurant.categories,
        dishes: Array.isArray(body.restaurant?.dishes)
          ? body.restaurant.dishes.slice(0, 80).map((d, idx) => ({
              id: sanitizeText(d.id, 60) || `dish-${idx + 1}`,
              name: sanitizeText(d.name, 120),
              category: sanitizeText(d.category, 60) || 'Pratos da Terra & Peixe',
              description: sanitizeText(d.description, 800),
              priceAmount: sanitizeText(d.priceAmount, 40),
              currency: sanitizeText(d.currency, 10) || 'AOA',
              dietaryNote: sanitizeText(d.dietaryNote, 80),
              featured: Boolean(d.featured),
              imageUrl: sanitizeImageUrl(d.imageUrl),
            }))
          : current.restaurant.dishes,
      },
      gallery: Array.isArray(body.gallery)
        ? body.gallery
            .slice(0, 100)
            .map((g, idx) => ({
              id: sanitizeText(g.id, 60) || `gal-${idx + 1}`,
              title: sanitizeText(g.title, 120),
              caption: sanitizeText(g.caption, 300),
              category:
                g.category === 'quartos' ||
                g.category === 'restaurante' ||
                g.category === 'piscina' ||
                g.category === 'exteriores' ||
                g.category === 'eventos' ||
                g.category === 'outros'
                  ? g.category
                  : 'outros',
              imageUrl: sanitizeImageUrl(g.imageUrl),
              videoUrl: sanitizeVideoUrl(g.videoUrl),
            }))
            .filter((g) => Boolean(g.imageUrl))
        : current.gallery,
      testimonials: Array.isArray(body.testimonials)
        ? body.testimonials.slice(0, 30).map((t, idx) => ({
            id: sanitizeText(t.id, 60) || `test-${idx + 1}`,
            author: sanitizeText(t.author, 100),
            origin: sanitizeText(t.origin, 100),
            stayContext: sanitizeText(t.stayContext, 100),
            quote: sanitizeText(t.quote, 800),
          }))
        : current.testimonials,
      contacts: {
        address: sanitizeText(body.contacts?.address, 250),
        cityRegion: sanitizeText(body.contacts?.cityRegion, 150),
        phone: sanitizeText(body.contacts?.phone, 50),
        whatsappNumber: sanitizeText(body.contacts?.whatsappNumber, 40),
        email: sanitizeText(body.contacts?.email, 120),
        instagramHandle: sanitizeText(body.contacts?.instagramHandle, 80),
        instagramUrl: sanitizeExternalUrl(body.contacts?.instagramUrl),
        googleMapsShareUrl: sanitizeExternalUrl(body.contacts?.googleMapsShareUrl),
        googleMapsEmbedQuery: sanitizeText(body.contacts?.googleMapsEmbedQuery, 200),
        checkInTime: sanitizeText(body.contacts?.checkInTime, 60),
        checkOutTime: sanitizeText(body.contacts?.checkOutTime, 60),
        receptionHours: sanitizeText(body.contacts?.receptionHours, 120),
        poolHours: sanitizeText(body.contacts?.poolHours, 120),
      },
      updatedAt: new Date().toISOString(),
    };

    writeJsonAtomic(RESORT_FILE, sanitized);
    res.json(sanitized);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Resort Villa Valrosa server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
