import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  Palette,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  DishItem,
  GalleryCategory,
  GalleryItem,
  ResortData,
  RoomAvailability,
  RoomItem,
  TestimonialItem,
} from '../types/resort.ts';
import { extractPaletteFromImageUrl, type ExtractedBrandPalette } from '../utils/colorExtract.ts';
import { SafeImage } from './SafeImage.tsx';

interface AdminPanelProps {
  data: ResortData;
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  onDataUpdated: (next: ResortData) => void;
  onExitAdmin: () => void;
}

type AdminTab =
  | 'overview'
  | 'brand'
  | 'about'
  | 'rooms'
  | 'restaurant'
  | 'gallery'
  | 'contacts';

interface AdminStatus {
  configured: boolean;
  envControlled: boolean;
  authenticated: boolean;
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler ficheiro.'));
    reader.readAsDataURL(file);
  });
}

export function AdminPanel({
  data,
  adminToken,
  onTokenChange,
  onDataUpdated,
  onExitAdmin,
}: AdminPanelProps) {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [draft, setDraft] = useState<ResortData>(data);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [extractedPalette, setExtractedPalette] = useState<ExtractedBrandPalette | null>(null);
  const [categoriesInput, setCategoriesInput] = useState(data.restaurant.categories.join(', '));

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdFeedback, setPwdFeedback] = useState('');

  useEffect(() => {
    setDraft(data);
    setCategoriesInput(data.restaurant.categories.join(', '));
  }, [data]);

  const fetchStatus = async (token: string | null) => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = (await res.json()) as AdminStatus;
      setStatus(json);
      if (token && !json.authenticated) {
        onTokenChange(null);
      }
    } catch {
      setStatus({ configured: true, envControlled: false, authenticated: false });
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    void fetchStatus(adminToken);
  }, [adminToken]);

  useEffect(() => {
    if (draft.brand.logoUrl) {
      void extractPaletteFromImageUrl(draft.brand.logoUrl).then((pal) => {
        setExtractedPalette(pal);
      });
    } else {
      setExtractedPalette(null);
    }
  }, [draft.brand.logoUrl]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.trim().length < 6) {
      setAuthError('A palavra-chave deve ter pelo menos 6 caracteres.');
      return;
    }
    if (passwordInput.trim() !== confirmPasswordInput.trim()) {
      setAuthError('As palavras-chave não coincidem.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.trim() }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Não foi possível ativar o acesso.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      onTokenChange(json.token);
    } catch {
      setAuthError('Erro de ligação ao servidor.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passwordInput.trim()) {
      setAuthError('Introduza a palavra-chave.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.trim() }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Palavra-chave inválida.');
        return;
      }
      setPasswordInput('');
      onTokenChange(json.token);
    } catch {
      setAuthError('Erro de ligação ao servidor.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    onTokenChange(null);
  };

  const uploadImage = async (file: File, key: string): Promise<string | null> => {
    if (!adminToken) return null;
    setUploadingKey(key);
    setSaveMessage(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ dataUrl }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        setSaveMessage({
          type: 'err',
          text: json.error || 'Erro ao carregar a imagem.',
        });
        return null;
      }
      return json.url;
    } catch {
      setSaveMessage({ type: 'err', text: 'Falha ao enviar a imagem.' });
      return null;
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async () => {
    if (!adminToken) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const nextPayload: ResortData = {
        ...draft,
        restaurant: {
          ...draft.restaurant,
          categories: categoriesInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        },
      };
      const res = await fetch('/api/admin/resort', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(nextPayload),
      });
      const json = (await res.json()) as ResortData & { error?: string };
      if (!res.ok) {
        if (res.status === 401) {
          onTokenChange(null);
        }
        setSaveMessage({ type: 'err', text: json.error || 'Erro ao guardar alterações.' });
        return;
      }
      onDataUpdated(json);
      setSaveMessage({ type: 'ok', text: 'Alterações guardadas e publicadas no website.' });
    } catch {
      setSaveMessage({ type: 'err', text: 'Erro de comunicação ao guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setPwdFeedback('');
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword: currentPwd, newPassword: newPwd }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setPwdFeedback(json.error || 'Não foi possível atualizar a palavra-chave.');
        return;
      }
      setCurrentPwd('');
      setNewPwd('');
      setPwdFeedback('Palavra-chave atualizada com sucesso.');
    } catch {
      setPwdFeedback('Erro de ligação.');
    }
  };

  // Auth Gate UI
  if (statusLoading) {
    return (
      <div className="py-24 text-center text-sm text-stone-500">
        A verificar estado de acesso administrativo...
      </div>
    );
  }

  if (!adminToken || !status?.authenticated) {
    const needsClaim = status && !status.configured;

    return (
      <div className="py-16 sm:py-24 px-4">
        <div className="max-w-md mx-auto rounded-xl border border-stone-200 bg-white p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-stone-500">
              <ShieldCheck className="w-4 h-4" />
              <span>Área Reservada</span>
            </div>
            <h1 className="font-display text-3xl font-medium text-stone-900">
              {needsClaim
                ? 'Configurar Acesso Administrativo'
                : 'Painel Administrativo Villa Valrosa'}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              {needsClaim
                ? 'Defina a palavra-chave inicial de administrador para gerir o logótipo, fotografias, quartos, menu do restaurante e contactos.'
                : 'Introduza a palavra-chave de acesso para editar os conteúdos oficiais do resort.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {needsClaim ? (
            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nova palavra-chave de administrador
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Confirmar palavra-chave
                </label>
                <input
                  type="password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Repita a palavra-chave"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 text-sm font-medium text-white rounded-lg hover:opacity-90 disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: data.brand.primaryColor }}
              >
                {authSubmitting ? 'A ativar...' : 'Ativar Painel Administrativo'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Palavra-chave de acesso
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Introduza a palavra-chave"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 text-sm font-medium text-white rounded-lg hover:opacity-90 disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: data.brand.primaryColor }}
              >
                {authSubmitting ? 'A autenticar...' : 'Entrar no Painel'}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-stone-200 text-center">
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              Voltar ao website público
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Checklist of official configuration readiness
  const checklist = [
    { label: 'Identidade Visual Oficial (Logótipo & Paleta de Cores)', ok: Boolean(draft.brand.primaryColor && draft.brand.accentColor && draft.brand.roseColor) },
    { label: 'Número oficial de WhatsApp configurado', ok: Boolean(draft.contacts.whatsappNumber) },
    { label: 'Telefone & Morada oficial definidos', ok: Boolean(draft.contacts.phone && draft.contacts.address) },
    { label: 'Tarifas dos quartos configuradas', ok: draft.rooms.some((r) => Boolean(r.priceAmount)) },
    { label: 'Horário & Preços do Restaurante definidos', ok: Boolean(draft.restaurant.hours) && draft.restaurant.dishes.some((d) => Boolean(d.priceAmount)) },
  ];

  const TABS: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Resumo' },
    { id: 'brand', label: 'Logótipo & Cores' },
    { id: 'about', label: 'Institucional' },
    { id: 'rooms', label: 'Quartos' },
    { id: 'restaurant', label: 'Restaurante' },
    { id: 'gallery', label: 'Galeria' },
    { id: 'contacts', label: 'Contactos & Segurança' },
  ];

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Top Bar */}
        <div className="p-6 rounded-xl border border-stone-200 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-stone-500 font-semibold">
              Gestão Oficial · {draft.institutional.name}
            </p>
            <h1 className="font-display text-3xl font-medium text-stone-900">
              Painel Administrativo
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-lg hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: draft.brand.primaryColor }}
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'A guardar...' : 'Guardar Alterações'}</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="px-4 py-2.5 text-xs font-medium rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              Ver Website
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Terminar Sessão</span>
            </button>
          </div>
        </div>

        {saveMessage && (
          <div
            className={`p-4 rounded-lg border text-sm flex items-center gap-2 ${
              saveMessage.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {saveMessage.type === 'ok' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-stone-200/70">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'bg-white shadow-sm text-stone-900' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 p-6 rounded-xl border border-stone-200 bg-white space-y-5">
              <h2 className="font-display text-2xl font-medium text-stone-900">
                Configuração dos Materiais Oficiais
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                Para manter a autenticidade institucional do Resort Villa Valrosa, nenhum dado
                fictício (preços, telefone ou morada inventada) foi forçado. Utilize os separadores
                acima para carregar o logótipo oficial, as fotografias reais e completar os campos
                abaixo:
              </p>
              <ul className="divide-y divide-stone-200 border-t border-b border-stone-200">
                {checklist.map((item, idx) => (
                  <li key={idx} className="py-3.5 flex items-center justify-between text-sm">
                    <span className="text-stone-800">{item.label}</span>
                    <span
                      className={`text-xs font-semibold ${
                        item.ok ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.ok ? 'Configurado' : 'Pendente'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 p-6 rounded-xl border border-stone-200 bg-white space-y-4">
              <h2 className="font-display text-2xl font-medium text-stone-900">
                Resumo Atual
              </h2>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
                  <dt className="text-xs text-stone-500">Quartos</dt>
                  <dd className="text-2xl font-semibold tabular-nums mt-1">{draft.rooms.length}</dd>
                </div>
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
                  <dt className="text-xs text-stone-500">Pratos no Menu</dt>
                  <dd className="text-2xl font-semibold tabular-nums mt-1">
                    {draft.restaurant.dishes.length}
                  </dd>
                </div>
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
                  <dt className="text-xs text-stone-500">Fotos na Galeria</dt>
                  <dd className="text-2xl font-semibold tabular-nums mt-1">
                    {draft.gallery.length}
                  </dd>
                </div>
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200">
                  <dt className="text-xs text-stone-500">Testemunhos</dt>
                  <dd className="text-2xl font-semibold tabular-nums mt-1">
                    {draft.testimonials.length}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* TAB 2: Logo, Palette & Hero */}
        {activeTab === 'brand' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 p-6 rounded-xl border border-stone-200 bg-white space-y-6">
              <h2 className="font-display text-2xl font-medium text-stone-900">
                Logótipo Oficial &amp; Extração de Identidade
              </h2>

              <div className="p-5 rounded-lg border border-stone-200 bg-stone-50 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-32 h-24 rounded border border-stone-200 bg-white flex items-center justify-center p-2 overflow-hidden shrink-0">
                  {draft.brand.logoUrl ? (
                    <img
                      src={draft.brand.logoUrl}
                      alt={draft.brand.logoAlt}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-stone-400 text-center">Sem logótipo</span>
                  )}
                </div>
                <div className="space-y-3 flex-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white rounded-lg cursor-pointer hover:opacity-90"
                    style={{ backgroundColor: draft.brand.primaryColor }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingKey === 'logo' ? 'A carregar...' : 'Carregar Logótipo Oficial'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadImage(file, 'logo');
                        if (url) {
                          setDraft((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, logoUrl: url },
                          }));
                        }
                      }}
                    />
                  </label>
                  {draft.brand.logoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: { ...prev.brand, logoUrl: '' },
                        }))
                      }
                      className="block text-xs text-red-700 hover:underline cursor-pointer"
                    >
                      Remover logótipo carregado
                    </button>
                  )}
                </div>
              </div>

              {/* Extracted Palette from Logo */}
              {extractedPalette && (
                <div className="p-4 rounded-lg border border-stone-200 bg-stone-50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-800 flex items-center gap-1.5">
                      <Palette className="w-4 h-4" />
                      Cores detetadas no logótipo
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            primaryColor: extractedPalette.primaryColor,
                            secondaryColor: extractedPalette.secondaryColor,
                            accentColor: extractedPalette.accentColor,
                            footerBgColor: extractedPalette.footerBgColor,
                          },
                        }))
                      }
                      className="px-3 py-1.5 text-xs font-medium text-white rounded cursor-pointer"
                      style={{ backgroundColor: extractedPalette.primaryColor }}
                    >
                      Aplicar Paleta do Logótipo ao Website
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {extractedPalette.swatches.map((hex) => (
                      <div key={hex} className="flex items-center gap-1.5 text-xs text-stone-700">
                        <span
                          className="w-5 h-5 rounded border border-stone-300"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="font-mono">{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Manual Brand Colors */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {(
                  [
                    ['primaryColor', 'Castanho-Escuro (Principal)'],
                    ['secondaryColor', 'Castanho Secundário'],
                    ['accentColor', 'Dourado (Destaque)'],
                    ['roseColor', 'Rosa (Flor do Logótipo)'],
                    ['beigeColor', 'Bege (Faixas)'],
                    ['backgroundColor', 'Creme (Fundo Geral)'],
                    ['surfaceColor', 'Cartões / Superfície'],
                    ['textColor', 'Cor do Texto'],
                    ['footerBgColor', 'Rodapé'],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field} className="block space-y-1.5">
                    <span className="text-xs font-medium text-stone-700">{label}</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={draft.brand[field]}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, [field]: e.target.value },
                          }))
                        }
                        className="w-9 h-9 rounded border border-stone-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={draft.brand[field]}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, [field]: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-stone-300"
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Hero Configuration */}
            <div className="lg:col-span-6 p-6 rounded-xl border border-stone-200 bg-white space-y-5">
              <h2 className="font-display text-2xl font-medium text-stone-900">
                Imagem &amp; Texto de Destaque (Hero)
              </h2>

              <div className="space-y-3">
                <div className="aspect-[16/9] rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
                  <SafeImage
                    src={draft.institutional.heroImageUrl}
                    alt="Hero atual"
                    className="w-full h-full object-cover"
                  />
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingKey === 'hero' ? 'A carregar...' : 'Carregar Fotografia Principal'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImage(file, 'hero');
                      if (url) {
                        setDraft((prev) => ({
                          ...prev,
                          institutional: { ...prev.institutional, heroImageUrl: url },
                        }));
                      }
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Vídeo de Destaque no Hero (URL .mp4 opcional)
                </label>
                <input
                  type="text"
                  value={draft.institutional.heroVideoUrl}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      institutional: { ...prev.institutional, heroVideoUrl: e.target.value },
                    }))
                  }
                  placeholder="/assets/aistudio/...mp4"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nome do Resort
                </label>
                <input
                  type="text"
                  value={draft.institutional.name}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      institutional: { ...prev.institutional, name: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Slogan / Subtítulo institucional
                </label>
                <input
                  type="text"
                  value={draft.institutional.tagline}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      institutional: { ...prev.institutional, tagline: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Título principal (Hero)
                </label>
                <input
                  type="text"
                  value={draft.institutional.heroTitle}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      institutional: { ...prev.institutional, heroTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Descrição de boas-vindas
                </label>
                <textarea
                  rows={3}
                  value={draft.institutional.heroSubtitle}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      institutional: { ...prev.institutional, heroSubtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Institutional / About */}
        {activeTab === 'about' && (
          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-6">
            <h2 className="font-display text-2xl font-medium text-stone-900">
              Informações Institucionais — Sobre o Resort
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Apresentação Institucional
                  </label>
                  <textarea
                    rows={4}
                    value={draft.institutional.aboutSummary}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        institutional: { ...prev.institutional, aboutSummary: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    História do Resort
                  </label>
                  <textarea
                    rows={4}
                    value={draft.institutional.history}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        institutional: { ...prev.institutional, history: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Filosofia e Identidade
                  </label>
                  <textarea
                    rows={4}
                    value={draft.institutional.philosophy}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        institutional: { ...prev.institutional, philosophy: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Experiência Oferecida aos Hóspedes
                  </label>
                  <textarea
                    rows={4}
                    value={draft.institutional.experience}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        institutional: { ...prev.institutional, experience: e.target.value },
                      }))
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-36 aspect-[4/3] rounded overflow-hidden border border-stone-200 shrink-0">
                  <SafeImage
                    src={draft.institutional.aboutImageUrl}
                    alt="Sobre o resort"
                    className="w-full h-full object-cover"
                  />
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-100 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingKey === 'about'
                      ? 'A carregar...'
                      : 'Substituir Fotografia Institucional'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImage(file, 'about');
                      if (url) {
                        setDraft((prev) => ({
                          ...prev,
                          institutional: { ...prev.institutional, aboutImageUrl: url },
                        }));
                      }
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Vídeo Institucional / Vista Aérea (URL .mp4 opcional)
                </label>
                <input
                  type="text"
                  value={draft.institutional.aboutVideoUrl}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      institutional: { ...prev.institutional, aboutVideoUrl: e.target.value },
                    }))
                  }
                  placeholder="/assets/aistudio/...mp4"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-stone-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Rooms */}
        {activeTab === 'rooms' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-medium text-stone-900">
                Gestão de Quartos, Tarifas &amp; Disponibilidade
              </h2>
              <button
                type="button"
                onClick={() => {
                  const newRoom: RoomItem = {
                    id: `room-${Date.now()}`,
                    name: 'Nova Acomodação',
                    category: 'Alojamento',
                    description: 'Descrição oficial do quarto.',
                    amenities: ['Ar condicionado', 'Wi-Fi', 'Casa de banho privativa'],
                    priceAmount: '',
                    currency: 'AOA',
                    pricePeriod: 'por noite',
                    availability: 'available',
                    maxGuests: 2,
                    featured: true,
                    imageUrl: draft.institutional.heroImageUrl,
                  };
                  setDraft((prev) => ({ ...prev, rooms: [newRoom, ...prev.rooms] }));
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white rounded-lg cursor-pointer"
                style={{ backgroundColor: draft.brand.primaryColor }}
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Quarto</span>
              </button>
            </div>

            <div className="space-y-6">
              {draft.rooms.map((room, idx) => (
                <div
                  key={room.id}
                  className="p-6 rounded-xl border border-stone-200 bg-white grid grid-cols-1 lg:grid-cols-12 gap-6"
                >
                  <div className="lg:col-span-3 space-y-3">
                    <div className="aspect-[4/3] rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
                      <SafeImage
                        src={room.imageUrl}
                        alt={room.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-100 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === room.id ? 'A carregar...' : 'Carregar Foto Real'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadImage(file, room.id);
                          if (url) {
                            setDraft((prev) => {
                              const next = [...prev.rooms];
                              next[idx] = { ...next[idx], imageUrl: url };
                              return { ...prev, rooms: next };
                            });
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="lg:col-span-9 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Nome do Quarto
                        </label>
                        <input
                          type="text"
                          value={room.name}
                          onChange={(e) => {
                            const next = [...draft.rooms];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setDraft((prev) => ({ ...prev, rooms: next }));
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Categoria
                        </label>
                        <input
                          type="text"
                          value={room.category}
                          onChange={(e) => {
                            const next = [...draft.rooms];
                            next[idx] = { ...next[idx], category: e.target.value };
                            setDraft((prev) => ({ ...prev, rooms: next }));
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Disponibilidade Informativa
                        </label>
                        <select
                          value={room.availability}
                          onChange={(e) => {
                            const next = [...draft.rooms];
                            next[idx] = {
                              ...next[idx],
                              availability: e.target.value as RoomAvailability,
                            };
                            setDraft((prev) => ({ ...prev, rooms: next }));
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                        >
                          <option value="available">Disponível</option>
                          <option value="limited">Disponibilidade Limitada</option>
                          <option value="on_request">Sob Consulta</option>
                          <option value="unavailable">Indisponível</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Preço (vazio = Sob consulta)
                        </label>
                        <input
                          type="text"
                          value={room.priceAmount}
                          placeholder="Ex.: 45000"
                          onChange={(e) => {
                            const next = [...draft.rooms];
                            next[idx] = { ...next[idx], priceAmount: e.target.value };
                            setDraft((prev) => ({ ...prev, rooms: next }));
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Moeda
                        </label>
                        <input
                          type="text"
                          value={room.currency}
                          placeholder="AOA / USD / EUR"
                          onChange={(e) => {
                            const next = [...draft.rooms];
                            next[idx] = { ...next[idx], currency: e.target.value };
                            setDraft((prev) => ({ ...prev, rooms: next }));
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Lotação Máxima
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={room.maxGuests}
                          onChange={(e) => {
                            const next = [...draft.rooms];
                            next[idx] = {
                              ...next[idx],
                              maxGuests: Number(e.target.value) || 2,
                            };
                            setDraft((prev) => ({ ...prev, rooms: next }));
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                        />
                      </div>
                      <div className="flex items-end pb-2">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={room.featured}
                            onChange={(e) => {
                              const next = [...draft.rooms];
                              next[idx] = { ...next[idx], featured: e.target.checked };
                              setDraft((prev) => ({ ...prev, rooms: next }));
                            }}
                          />
                          <span>Destacar na página inicial</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Descrição
                      </label>
                      <textarea
                        rows={2}
                        value={room.description}
                        onChange={(e) => {
                          const next = [...draft.rooms];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setDraft((prev) => ({ ...prev, rooms: next }));
                        }}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                          Comodidades (separadas por vírgula)
                        </label>
                        <input
                          type="text"
                          value={room.amenities.join(', ')}
                          onChange={(e) => {
                            const next = [...draft.rooms];
                            next[idx] = {
                              ...next[idx],
                              amenities: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            setDraft((prev) => ({ ...prev, rooms: next }));
                          }}
                          className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            rooms: prev.rooms.filter((r) => r.id !== room.id),
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Restaurant & Menu */}
        {activeTab === 'restaurant' && (
          <div className="space-y-8">
            <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
              <h2 className="font-display text-2xl font-medium text-stone-900">
                Configuração Geral do Restaurante
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Nome do Restaurante
                  </label>
                  <input
                    type="text"
                    value={draft.restaurant.name}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        restaurant: { ...prev.restaurant, name: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Horário de Funcionamento
                  </label>
                  <input
                    type="text"
                    value={draft.restaurant.hours}
                    placeholder="Ex.: Todos os dias · 12:00 - 23:00"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        restaurant: { ...prev.restaurant, hours: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Descrição Gastronómica
                  </label>
                  <textarea
                    rows={3}
                    value={draft.restaurant.description}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        restaurant: { ...prev.restaurant, description: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Ambiente &amp; Categorias (separadas por vírgula)
                  </label>
                  <textarea
                    rows={2}
                    value={draft.restaurant.ambiance}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        restaurant: { ...prev.restaurant, ambiance: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 mb-2"
                  />
                  <input
                    type="text"
                    value={categoriesInput}
                    onChange={(e) => setCategoriesInput(e.target.value)}
                    placeholder="Entradas, Pratos Principais, Sobremesas, Bebidas & Vinhos"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="flex items-center gap-4">
                  <div className="w-28 aspect-[4/3] rounded overflow-hidden border border-stone-200 shrink-0">
                    <SafeImage
                      src={draft.restaurant.heroImageUrl}
                      alt="Sala do restaurante"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-100 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Foto da Sala</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadImage(file, 'rest-hero');
                        if (url) {
                          setDraft((prev) => ({
                            ...prev,
                            restaurant: { ...prev.restaurant, heroImageUrl: url },
                          }));
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-28 aspect-[4/3] rounded overflow-hidden border border-stone-200 shrink-0">
                    <SafeImage
                      src={draft.restaurant.secondaryImageUrl}
                      alt="Prato em destaque"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-100 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Foto Gastronómica</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadImage(file, 'rest-sec');
                        if (url) {
                          setDraft((prev) => ({
                            ...prev,
                            restaurant: { ...prev.restaurant, secondaryImageUrl: url },
                          }));
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Menu Dishes */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-medium text-stone-900">
                  Pratos &amp; Preçário do Menu
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const cats = categoriesInput
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const newDish: DishItem = {
                      id: `dish-${Date.now()}`,
                      name: 'Novo Prato',
                      category: cats[0] || 'Pratos da Terra & Peixe',
                      description: '',
                      priceAmount: '',
                      currency: 'AOA',
                      dietaryNote: '',
                      featured: false,
                      imageUrl: '',
                    };
                    setDraft((prev) => ({
                      ...prev,
                      restaurant: {
                        ...prev.restaurant,
                        dishes: [newDish, ...prev.restaurant.dishes],
                      },
                    }));
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white rounded-lg cursor-pointer"
                  style={{ backgroundColor: draft.brand.primaryColor }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Prato</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.restaurant.dishes.map((dish, idx) => (
                  <div
                    key={dish.id}
                    className="p-5 rounded-xl border border-stone-200 bg-white grid grid-cols-1 md:grid-cols-12 gap-5"
                  >
                    <div className="md:col-span-3 space-y-2">
                      <div className="aspect-[4/3] rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
                        <SafeImage
                          src={dish.imageUrl}
                          alt={dish.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded border border-stone-300 hover:bg-stone-100 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingKey === dish.id ? 'A carregar...' : 'Foto do Prato'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = await uploadImage(file, dish.id);
                            if (url) {
                              setDraft((prev) => {
                                const dishes = [...prev.restaurant.dishes];
                                dishes[idx] = { ...dishes[idx], imageUrl: url };
                                return {
                                  ...prev,
                                  restaurant: { ...prev.restaurant, dishes },
                                };
                              });
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="md:col-span-9 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-stone-700 mb-1">
                            Nome do Prato
                          </label>
                          <input
                            type="text"
                            value={dish.name}
                            onChange={(e) => {
                              const dishes = [...draft.restaurant.dishes];
                              dishes[idx] = { ...dishes[idx], name: e.target.value };
                              setDraft((prev) => ({
                                ...prev,
                                restaurant: { ...prev.restaurant, dishes },
                              }));
                            }}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-stone-700 mb-1">
                            Categoria
                          </label>
                          <input
                            type="text"
                            value={dish.category}
                            onChange={(e) => {
                              const dishes = [...draft.restaurant.dishes];
                              dishes[idx] = { ...dishes[idx], category: e.target.value };
                              setDraft((prev) => ({
                                ...prev,
                                restaurant: { ...prev.restaurant, dishes },
                              }));
                            }}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-stone-700 mb-1">
                            Preço ({dish.currency})
                          </label>
                          <input
                            type="text"
                            value={dish.priceAmount}
                            placeholder="Sob consulta"
                            onChange={(e) => {
                              const dishes = [...draft.restaurant.dishes];
                              dishes[idx] = { ...dishes[idx], priceAmount: e.target.value };
                              setDraft((prev) => ({
                                ...prev,
                                restaurant: { ...prev.restaurant, dishes },
                              }));
                            }}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-stone-700 mb-1">
                            Descrição
                          </label>
                          <input
                            type="text"
                            value={dish.description}
                            onChange={(e) => {
                              const dishes = [...draft.restaurant.dishes];
                              dishes[idx] = { ...dishes[idx], description: e.target.value };
                              setDraft((prev) => ({
                                ...prev,
                                restaurant: { ...prev.restaurant, dishes },
                              }));
                            }}
                            className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={dish.dietaryNote}
                            placeholder="Nota (ex.: Sem glúten)"
                            onChange={(e) => {
                              const dishes = [...draft.restaurant.dishes];
                              dishes[idx] = { ...dishes[idx], dietaryNote: e.target.value };
                              setDraft((prev) => ({
                                ...prev,
                                restaurant: { ...prev.restaurant, dishes },
                              }));
                            }}
                            className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                restaurant: {
                                  ...prev.restaurant,
                                  dishes: prev.restaurant.dishes.filter((d) => d.id !== dish.id),
                                },
                              }))
                            }
                            className="p-2 text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer shrink-0"
                            aria-label="Remover prato"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: Gallery */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl border border-stone-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-medium text-stone-900">
                  Galeria Fotográfica do Resort
                </h2>
                <p className="text-sm text-stone-600">
                  Carregue fotografias reais dos quartos, restaurante, piscina e zonas exteriores.
                </p>
              </div>
              <label
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white rounded-lg cursor-pointer shrink-0"
                style={{ backgroundColor: draft.brand.primaryColor }}
              >
                <ImageIcon className="w-4 h-4" />
                <span>
                  {uploadingKey === 'gallery-new'
                    ? 'A carregar...'
                    : 'Carregar Nova Fotografia'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadImage(file, 'gallery-new');
                    if (url) {
                      const item: GalleryItem = {
                        id: `gal-${Date.now()}`,
                        title: file.name.replace(/\.[^.]+$/, ''),
                        caption: '',
                        category: 'exteriores',
                        imageUrl: url,
                      };
                      setDraft((prev) => ({
                        ...prev,
                        gallery: [item, ...prev.gallery],
                      }));
                    }
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {draft.gallery.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-stone-200 bg-white overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-stone-100">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-3 flex-1">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const next = [...draft.gallery];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setDraft((prev) => ({ ...prev, gallery: next }));
                      }}
                      placeholder="Título da fotografia"
                      className="w-full px-3 py-1.5 text-sm rounded border border-stone-300"
                    />
                    <input
                      type="text"
                      value={item.caption}
                      onChange={(e) => {
                        const next = [...draft.gallery];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        setDraft((prev) => ({ ...prev, gallery: next }));
                      }}
                      placeholder="Legenda opcional"
                      className="w-full px-3 py-1.5 text-xs rounded border border-stone-300"
                    />
                    <input
                      type="text"
                      value={item.videoUrl || ''}
                      onChange={(e) => {
                        const next = [...draft.gallery];
                        next[idx] = { ...next[idx], videoUrl: e.target.value };
                        setDraft((prev) => ({ ...prev, gallery: next }));
                      }}
                      placeholder="URL de vídeo .mp4 (opcional)"
                      className="w-full px-3 py-1.5 text-xs rounded border border-stone-300"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={item.category}
                        onChange={(e) => {
                          const next = [...draft.gallery];
                          next[idx] = {
                            ...next[idx],
                            category: e.target.value as GalleryCategory,
                          };
                          setDraft((prev) => ({ ...prev, gallery: next }));
                        }}
                        className="px-2.5 py-1.5 text-xs rounded border border-stone-300"
                      >
                        <option value="piscina">Piscina</option>
                        <option value="restaurante">Restaurante</option>
                        <option value="exteriores">Áreas Exteriores</option>
                        <option value="eventos">Eventos &amp; Música</option>
                        <option value="quartos">Quartos</option>
                        <option value="outros">Identidade &amp; Outros</option>
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            gallery: prev.gallery.filter((g) => g.id !== item.id),
                          }))
                        }
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                        aria-label="Remover fotografia"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: Contacts, Hours, Testimonials & Security */}
        {activeTab === 'contacts' && (
          <div className="space-y-8">
            <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-6">
              <h2 className="font-display text-2xl font-medium text-stone-900">
                Contactos Oficiais, WhatsApp, Horários &amp; Mapa
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    WhatsApp Oficial (com indicativo)
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.whatsappNumber}
                    placeholder="Ex.: +244 936 872 009"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, whatsappNumber: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Telefone Principal
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.phone}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, phone: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    E-mail Oficial
                  </label>
                  <input
                    type="email"
                    value={draft.contacts.email}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, email: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Morada / Localização
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.address}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, address: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Cidade / Região
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.cityRegion}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, cityRegion: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Pesquisa / Coordenadas Google Maps
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.googleMapsEmbedQuery}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, googleMapsEmbedQuery: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Link Oficial Google Maps
                  </label>
                  <input
                    type="url"
                    value={draft.contacts.googleMapsShareUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, googleMapsShareUrl: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Link Instagram Oficial
                  </label>
                  <input
                    type="url"
                    value={draft.contacts.instagramUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, instagramUrl: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Utilizador Instagram
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.instagramHandle}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, instagramHandle: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2 border-t border-stone-200">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Check-in</label>
                  <input
                    type="text"
                    value={draft.contacts.checkInTime}
                    placeholder="Ex.: A partir das 15:00"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, checkInTime: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Check-out
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.checkOutTime}
                    placeholder="Ex.: Até às 12:00"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, checkOutTime: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Horário da Receção
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.receptionHours}
                    placeholder="Ex.: 08:00 - 22:00"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, receptionHours: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Horário da Piscina
                  </label>
                  <input
                    type="text"
                    value={draft.contacts.poolHours}
                    placeholder="Ex.: 09:00 - 20:00"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contacts: { ...prev.contacts, poolHours: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* Testimonials Manager */}
            <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-medium text-stone-900">
                  Testemunhos de Hóspedes
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const item: TestimonialItem = {
                      id: `test-${Date.now()}`,
                      author: '',
                      origin: '',
                      stayContext: '',
                      quote: '',
                    };
                    setDraft((prev) => ({
                      ...prev,
                      testimonials: [item, ...prev.testimonials],
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white rounded-lg cursor-pointer"
                  style={{ backgroundColor: draft.brand.primaryColor }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Testemunho</span>
                </button>
              </div>

              {draft.testimonials.length === 0 ? (
                <p className="text-sm text-stone-500">
                  Sem testemunhos adicionados. Publique apenas avaliações reais de hóspedes.
                </p>
              ) : (
                <div className="space-y-4">
                  {draft.testimonials.map((t, idx) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-lg border border-stone-200 bg-stone-50 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={t.author}
                          placeholder="Nome do hóspede"
                          onChange={(e) => {
                            const next = [...draft.testimonials];
                            next[idx] = { ...next[idx], author: e.target.value };
                            setDraft((prev) => ({ ...prev, testimonials: next }));
                          }}
                          className="px-3 py-1.5 text-sm rounded border border-stone-300 bg-white"
                        />
                        <input
                          type="text"
                          value={t.origin}
                          placeholder="Cidade / Origem"
                          onChange={(e) => {
                            const next = [...draft.testimonials];
                            next[idx] = { ...next[idx], origin: e.target.value };
                            setDraft((prev) => ({ ...prev, testimonials: next }));
                          }}
                          className="px-3 py-1.5 text-sm rounded border border-stone-300 bg-white"
                        />
                        <input
                          type="text"
                          value={t.stayContext}
                          placeholder="Estadia / Restaurante"
                          onChange={(e) => {
                            const next = [...draft.testimonials];
                            next[idx] = { ...next[idx], stayContext: e.target.value };
                            setDraft((prev) => ({ ...prev, testimonials: next }));
                          }}
                          className="px-3 py-1.5 text-sm rounded border border-stone-300 bg-white"
                        />
                      </div>
                      <div className="flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={t.quote}
                          placeholder="Comentário verificado do cliente..."
                          onChange={(e) => {
                            const next = [...draft.testimonials];
                            next[idx] = { ...next[idx], quote: e.target.value };
                            setDraft((prev) => ({ ...prev, testimonials: next }));
                          }}
                          className="flex-1 px-3 py-1.5 text-sm rounded border border-stone-300 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              testimonials: prev.testimonials.filter((x) => x.id !== t.id),
                            }))
                          }
                          className="p-2 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                          aria-label="Remover testemunho"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Password update */}
            {!status.envControlled && (
              <form
                onSubmit={handlePasswordChange}
                className="p-6 rounded-xl border border-stone-200 bg-white space-y-4 max-w-xl"
              >
                <h2 className="font-display text-xl font-medium text-stone-900 flex items-center gap-2">
                  <KeyRound className="w-4 h-4" />
                  <span>Alterar Palavra-Chave de Acesso</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                    placeholder="Palavra-chave atual"
                    className="px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                  <input
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Nova palavra-chave"
                    className="px-3 py-2 text-sm rounded-lg border border-stone-300"
                  />
                </div>
                {pwdFeedback && <p className="text-xs text-stone-700">{pwdFeedback}</p>}
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-100 cursor-pointer"
                >
                  Atualizar Palavra-Chave
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
