import React, { useState, useRef } from 'react';
import {
  X,
  Palette,
  Check,
  ChevronDown,
  ChevronUp,
  PenTool,
  Share2,
  Upload,
  Download,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { BrandStyleConfig, AppColorsConfig, SocialPlatformId, SocialAccount } from '../types';
import {
  VISUAL_STYLES,
  COLOR_PALETTES,
  SOCIAL_ASPECT_RATIOS,
  SIGNATURE_FONTS,
  SOCIAL_PLATFORMS,
  DEFAULT_BRAND_STYLE,
  TYPOGRAPHY_STYLES,
  APP_VERSION,
  getActiveSocialAccounts,
  normalizeBrandStyle,
} from '../data/presets';
import { SocialIcon } from './SocialIcon';

interface BrandKitModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandStyle: BrandStyleConfig;
  setBrandStyle: React.Dispatch<React.SetStateAction<BrandStyleConfig>>;
  darkMode: boolean;
  appColors: AppColorsConfig;
}

const RATIO_GROUPS = Array.from(new Set(SOCIAL_ASPECT_RATIOS.map(r => r.group)));
const TYPOGRAPHY_GROUPS = Array.from(new Set(TYPOGRAPHY_STYLES.map(t => t.group)));
const SELECTABLE_SOCIAL_PLATFORMS = SOCIAL_PLATFORMS.filter(p => p.id !== 'none');

export const BrandKitModal: React.FC<BrandKitModalProps> = ({
  isOpen,
  onClose,
  brandStyle,
  setBrandStyle,
  darkMode,
  appColors,
}) => {
  const [customColorInput, setCustomColorInput] = useState('');
  const [isVisualStyleExpanded, setIsVisualStyleExpanded] = useState(false);
  const [draftPlatform, setDraftPlatform] = useState<SocialPlatformId>('none');
  const [draftHandle, setDraftHandle] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const activeSocialAccounts = getActiveSocialAccounts(brandStyle);
  const editableSocialAccounts: SocialAccount[] =
    Array.isArray(brandStyle.socialAccounts) && brandStyle.socialAccounts.length > 0
      ? brandStyle.socialAccounts
      : activeSocialAccounts;
  const selectedRatioMeta = SOCIAL_ASPECT_RATIOS.find(r => r.value === brandStyle.aspectRatio);
  const selectedTypoMeta = TYPOGRAPHY_STYLES.find(t => t.value === brandStyle.typography);
  const selectedSigFontMeta = SIGNATURE_FONTS.find(f => f.id === (brandStyle.signatureFont || SIGNATURE_FONTS[0].id));
  const draftSocialMeta = SOCIAL_PLATFORMS.find(p => p.id === draftPlatform);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setStatusFeedback({ type, text });
    setTimeout(() => setStatusFeedback(null), 3500);
  };

  const applySocialAccounts = (accounts: SocialAccount[], baseStyle: BrandStyleConfig = brandStyle): BrandStyleConfig => {
    const cleaned = accounts
      .filter(acc => acc.platform !== 'none' && acc.handle.trim() !== '')
      .map(acc => ({ ...acc, handle: acc.handle.trim() }));
    const updated: BrandStyleConfig = {
      ...baseStyle,
      socialAccounts: cleaned,
      socialPlatform: cleaned[0]?.platform || 'none',
      socialHandle: cleaned[0]?.handle || '',
    };
    setBrandStyle(updated);
    return updated;
  };

  const commitDraftSocialAccount = (baseStyle: BrandStyleConfig = brandStyle): BrandStyleConfig => {
    if (draftPlatform !== 'none' && draftHandle.trim()) {
      const current = getActiveSocialAccounts(baseStyle);
      const nextAccount: SocialAccount = {
        id: `social-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        platform: draftPlatform,
        handle: draftHandle.trim(),
      };
      setDraftHandle('');
      setDraftPlatform('none');
      return applySocialAccounts([...current, nextAccount], baseStyle);
    }
    return baseStyle;
  };

  const handleAddSocialAccount = () => {
    if (draftPlatform === 'none' || !draftHandle.trim()) return;
    commitDraftSocialAccount();
  };

  const handleUpdateSocialAccountHandle = (id: string, newHandle: string) => {
    const updated = editableSocialAccounts.map(acc =>
      acc.id === id ? { ...acc, handle: newHandle } : acc
    );
    const firstValid = updated.find(acc => acc.handle.trim() !== '');
    setBrandStyle(prev => ({
      ...prev,
      socialAccounts: updated,
      socialPlatform: firstValid?.platform || 'none',
      socialHandle: firstValid?.handle.trim() || '',
    }));
  };

  const handleRemoveSocialAccount = (id: string) => {
    const updated = editableSocialAccounts.filter(acc => acc.id !== id);
    applySocialAccounts(updated);
  };

  const handleAddColor = () => {
    if (customColorInput && brandStyle.colors.length < 6) {
      setBrandStyle({
        ...brandStyle,
        colors: [...brandStyle.colors, customColorInput],
      });
      setCustomColorInput('');
    }
  };

  const handleRemoveColor = (index: number) => {
    setBrandStyle({
      ...brandStyle,
      colors: brandStyle.colors.filter((_, i) => i !== index),
    });
  };

  const handleExportBrandJson = () => {
    const committed = commitDraftSocialAccount();
    const normalized = normalizeBrandStyle(committed);
    const payload = {
      app: 'InfographicPrompt Studio Pro',
      version: APP_VERSION,
      type: 'brand-identity',
      exportedAt: new Date().toISOString(),
      brandStyle: normalized,
    };

    const rawName = normalized.brandName || normalized.styleName || 'brand-identity';
    const slug = rawName.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brand-identity-${slug || 'studio'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showFeedback('success', 'Brand Identity exportado en JSON correctamente.');
  };

  const handleImportBrandJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);

      let rawBrandStyle: unknown = null;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        if ('brandStyle' in parsed && parsed.brandStyle && typeof parsed.brandStyle === 'object') {
          rawBrandStyle = parsed.brandStyle;
        } else if ('presets' in parsed && Array.isArray(parsed.presets) && parsed.presets[0]?.brandStyle) {
          rawBrandStyle = parsed.presets[0].brandStyle;
        } else {
          const brandKeys = [
            'brandName',
            'styleName',
            'visualStyle',
            'colors',
            'typography',
            'aspectRatio',
            'tone',
            'complexity',
            'signatureText',
            'socialAccounts',
            'socialPlatform',
          ];
          if (brandKeys.some(k => k in parsed)) {
            rawBrandStyle = parsed;
          }
        }
      } else if (Array.isArray(parsed) && parsed[0]?.brandStyle) {
        rawBrandStyle = parsed[0].brandStyle;
      }

      if (!rawBrandStyle || typeof rawBrandStyle !== 'object') {
        throw new Error('Formato JSON no reconocido. Debe incluir una configuración de Brand Identity válida.');
      }

      const imported = normalizeBrandStyle(rawBrandStyle);
      setBrandStyle(imported);
      setDraftPlatform('none');
      setDraftHandle('');
      showFeedback('success', 'Brand Identity importado y aplicado correctamente.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error al leer el archivo JSON.';
      showFeedback('error', message);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSaveAndClose = () => {
    commitDraftSocialAccount();
    onClose();
  };

  const handleResetBrandKit = () => {
    setBrandStyle(DEFAULT_BRAND_STYLE);
    setDraftPlatform('none');
    setDraftHandle('');
    showFeedback('success', 'Brand Kit restablecido.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border ${
        darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      } p-6 sm:p-8`}>

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-700/50">
          <div className="flex items-center space-x-3">
            <div
              className="p-2.5 rounded-xl border shrink-0"
              style={{
                backgroundColor: `${appColors.primary}15`,
                color: appColors.primary,
                borderColor: `${appColors.primary}30`,
              }}
            >
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Brand Identity & Style Studio</h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Configure visual art styles, signature, social accounts, colors, and ratios for all AI engines.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportBrandJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
              title="Importar Brand Identity desde JSON"
            >
              <Upload className="w-3.5 h-3.5 text-sky-500" />
              <span>Importar JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportBrandJson}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
              title="Exportar Brand Identity a JSON"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              <span>Exportar JSON</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className={`p-2 rounded-lg transition-colors cursor-pointer ${darkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Feedback Banner */}
        {statusFeedback && (
          <div
            className={`mt-4 px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
              statusFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}
          >
            {statusFeedback.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusFeedback.text}</span>
          </div>
        )}

        {/* Form Content */}
        <div className="mt-6 space-y-6">

          {/* Brand Name / Watermark */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Brand Name / Watermark Tag
            </label>
            <input
              type="text"
              value={brandStyle.brandName}
              onChange={(e) => setBrandStyle({ ...brandStyle, brandName: e.target.value })}
              placeholder="e.g. Acme Corp, DataPulse"
              className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                darkMode ? 'bg-slate-800/80 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>

          {/* Collapsible Visual Art Style Selection (Autocolapsable) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider">
                Visual Art Style ({VISUAL_STYLES.length} estilos disponibles)
              </label>
              <span className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {isVisualStyleExpanded ? 'Selecciona uno para colapsar' : 'Clic para desplegar estilos'}
              </span>
            </div>

            <div className={`rounded-xl border overflow-hidden transition-all ${
              darkMode ? 'border-slate-700/80 bg-slate-800/40' : 'border-slate-200 bg-slate-50'
            }`}>
              {/* Accordion Header / Current Selection */}
              <button
                type="button"
                onClick={() => setIsVisualStyleExpanded(prev => !prev)}
                className={`w-full p-3.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                  darkMode ? 'hover:bg-slate-800/80' : 'hover:bg-slate-100'
                }`}
              >
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: brandStyle.styleName ? appColors.primary : '#94a3b8' }}
                    />
                    <span className="font-semibold text-sm">
                      {brandStyle.styleName || 'Sin estilo seleccionado (Opcional)'}
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 line-clamp-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {brandStyle.visualStyle || 'Haz clic para desplegar y elegir un estilo visual...'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 text-xs font-medium" style={{ color: appColors.primary }}>
                  <span>{isVisualStyleExpanded ? 'Ocultar' : 'Cambiar'}</span>
                  {isVisualStyleExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {/* Expandable Grid of 18 Visual Styles */}
              {isVisualStyleExpanded && (
                <div className={`p-3 border-t max-h-72 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${
                  darkMode ? 'border-slate-700/60 bg-slate-900/60' : 'border-slate-200 bg-white'
                }`}>
                  {VISUAL_STYLES.map((style) => {
                    const isSelected = brandStyle.styleName === style.name || brandStyle.visualStyle.includes(style.name);
                    return (
                      <div
                        key={style.id}
                        onClick={() => {
                          setBrandStyle({
                            ...brandStyle,
                            styleName: style.name,
                            visualStyle: style.desc,
                          });
                          setIsVisualStyleExpanded(false);
                        }}
                        className={`cursor-pointer p-3 rounded-xl border transition-all ${
                          isSelected
                            ? ''
                            : darkMode ? 'border-slate-800 bg-slate-800/50 hover:bg-slate-800' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                        }`}
                        style={isSelected ? {
                          borderColor: appColors.primary,
                          backgroundColor: `${appColors.primary}15`,
                        } : undefined}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs sm:text-sm">{style.name}</span>
                          {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: appColors.primary }} />}
                        </div>
                        <p className={`text-[11px] mt-1 line-clamp-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {style.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Signature & Signature Font */}
          <div className={`p-4 rounded-xl border space-y-3 ${
            darkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5" style={{ color: appColors.primary }} />
                <span>Firma de Autoría & Fuente de Firma</span>
              </label>
              {brandStyle.signatureText && (
                <span className={`text-xs px-2.5 py-0.5 rounded border ${
                  darkMode ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200 text-slate-800'
                } ${selectedSigFontMeta?.previewClass || ''}`}>
                  {brandStyle.signatureText}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-[11px] mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Texto de la Firma (Opcional)
                </label>
                <input
                  type="text"
                  value={brandStyle.signatureText || ''}
                  onChange={(e) => setBrandStyle({ ...brandStyle, signatureText: e.target.value })}
                  placeholder="e.g. By Juan Estrada · © Studio"
                  className={`w-full px-3 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>
              <div>
                <label className={`block text-[11px] mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Tipo de Fuente de la Firma
                </label>
                <select
                  value={brandStyle.signatureFont || ''}
                  onChange={(e) => setBrandStyle({ ...brandStyle, signatureFont: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                >
                  <option value="">Seleccionar fuente de firma...</option>
                  {SIGNATURE_FONTS.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Multiple Social Network Accounts & Icons */}
          <div className={`p-4 rounded-xl border space-y-3 ${
            darkMode ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5" style={{ color: appColors.secondary }} />
                <span>Red Social, Icono y Cuenta a Incorporar</span>
              </label>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded-md border"
                style={{
                  backgroundColor: `${appColors.secondary}15`,
                  borderColor: `${appColors.secondary}35`,
                  color: appColors.secondary,
                }}
              >
                {activeSocialAccounts.length} {activeSocialAccounts.length === 1 ? 'red agregada' : 'redes agregadas'}
              </span>
            </div>

            <p className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Selecciona una plataforma, escribe tu usuario y haz clic en <strong>Agregar</strong> para incorporar una o varias redes sociales.
            </p>

            {/* Platform Picker */}
            <div className="flex flex-wrap gap-1.5">
              {SELECTABLE_SOCIAL_PLATFORMS.map((plat) => {
                const isSelected = draftPlatform === plat.id;
                const alreadyAdded = activeSocialAccounts.some(a => a.platform === plat.id);
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => setDraftPlatform(isSelected ? 'none' : plat.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? 'text-white'
                        : darkMode ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                    style={isSelected ? {
                      backgroundColor: appColors.secondary,
                      borderColor: appColors.secondary,
                    } : alreadyAdded ? {
                      borderColor: `${appColors.secondary}60`,
                    } : undefined}
                  >
                    <SocialIcon platform={plat.id} className="w-3.5 h-3.5" />
                    <span>{plat.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Draft Input + Add Button */}
            {draftPlatform !== 'none' && (
              <div className="space-y-1.5">
                <label className={`block text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Cuenta / Handle de {draftSocialMeta?.name}
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <div className="absolute left-3 top-2.5 text-slate-400">
                      <SocialIcon platform={draftPlatform} className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={draftHandle}
                      onChange={(e) => setDraftHandle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSocialAccount();
                        }
                      }}
                      placeholder={draftSocialMeta?.placeholder || '@tu_cuenta'}
                      className={`w-full pl-9 pr-4 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSocialAccount}
                    disabled={!draftHandle.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white disabled:opacity-40 transition-all cursor-pointer shrink-0"
                    style={{ backgroundColor: appColors.secondary }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar</span>
                  </button>
                </div>
              </div>
            )}

            {/* List of Added Social Accounts */}
            {editableSocialAccounts.length > 0 && (
              <div className="space-y-2 pt-1">
                {editableSocialAccounts.map((acc) => {
                  const meta = SOCIAL_PLATFORMS.find(p => p.id === acc.platform);
                  return (
                    <div
                      key={acc.id}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border ${
                        darkMode ? 'bg-slate-900/70 border-slate-700/80' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0"
                        style={{
                          backgroundColor: `${appColors.secondary}18`,
                          color: appColors.secondary,
                        }}
                      >
                        <SocialIcon platform={acc.platform} className="w-3.5 h-3.5" />
                        <span>{meta?.name || acc.platform}</span>
                      </div>
                      <input
                        type="text"
                        value={acc.handle}
                        onChange={(e) => handleUpdateSocialAccountHandle(acc.id, e.target.value)}
                        onBlur={(e) => {
                          if (!e.target.value.trim()) {
                            handleRemoveSocialAccount(acc.id);
                          }
                        }}
                        className={`flex-1 min-w-0 px-2.5 py-1 rounded-lg text-xs border focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
                          darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSocialAccount(acc.id)}
                        title="Eliminar red social"
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                          darkMode ? 'text-slate-400 hover:bg-red-500/15 hover:text-red-400' : 'text-slate-400 hover:bg-red-50 hover:text-red-500'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Color Palettes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Color Palette Presets
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {COLOR_PALETTES.map((pal) => (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() => setBrandStyle({ ...brandStyle, colors: pal.colors })}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    darkMode ? 'border-slate-800 bg-slate-800/50 hover:bg-slate-800' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate mr-2">{pal.name}</span>
                  <div className="flex -space-x-1 shrink-0">
                    {pal.colors.map((c, idx) => (
                      <span
                        key={idx}
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Active Colors */}
            <div className="mt-3">
              <span className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Active Brand Palette (Click to remove, or add custom Hex):
              </span>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                {brandStyle.colors.map((c, i) => (
                  <div
                    key={i}
                    onClick={() => handleRemoveColor(i)}
                    className="group cursor-pointer flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border border-slate-700/50 text-xs font-mono"
                    style={{ backgroundColor: `${c}22`, color: c }}
                    title="Click to remove"
                  >
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c }} />
                    <span>{c}</span>
                    <X className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))}

                {brandStyle.colors.length < 6 && (
                  <div className="flex items-center space-x-1">
                    <input
                      type="color"
                      value={customColorInput || '#3B82F6'}
                      onChange={(e) => setCustomColorInput(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                    />
                    <input
                      type="text"
                      value={customColorInput}
                      onChange={(e) => setCustomColorInput(e.target.value)}
                      placeholder="#HEX"
                      className={`w-20 px-2 py-1 text-xs rounded border ${darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'}`}
                    />
                    <button
                      type="button"
                      onClick={handleAddColor}
                      className="px-2.5 py-1 rounded text-white text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: appColors.primary }}
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Typography & All Social Media Aspect Ratios */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                Typography Style ({TYPOGRAPHY_STYLES.length} estilos)
              </label>
              <select
                value={brandStyle.typography}
                onChange={(e) => setBrandStyle({ ...brandStyle, typography: e.target.value })}
                className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="">Seleccionar tipografía...</option>
                {brandStyle.typography &&
                  !TYPOGRAPHY_STYLES.some(t => t.value === brandStyle.typography) && (
                    <option value={brandStyle.typography}>{brandStyle.typography}</option>
                  )}
                {TYPOGRAPHY_GROUPS.map((group) => (
                  <optgroup key={group} label={group}>
                    {TYPOGRAPHY_STYLES.filter(t => t.group === group).map((typo) => (
                      <option key={typo.value} value={typo.value}>
                        {typo.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {brandStyle.typography && (
                <div
                  className={`mt-2 p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                    darkMode ? 'bg-slate-800/60 border-slate-700/80 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="min-w-0">
                    <span className={`text-[10px] uppercase tracking-wider block ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Vista previa tipográfica
                    </span>
                    <p
                      className="text-sm truncate mt-0.5"
                      style={selectedTypoMeta?.previewStyle || { fontFamily: 'sans-serif', fontWeight: 700 }}
                    >
                      Infografía 2026 · +85% Datos
                    </p>
                  </div>
                  <span
                    className="text-xs px-2 py-1 rounded-lg border shrink-0"
                    style={{
                      borderColor: `${appColors.primary}40`,
                      backgroundColor: `${appColors.primary}15`,
                      color: appColors.primary,
                      ...(selectedTypoMeta?.previewStyle || { fontWeight: 700 }),
                    }}
                  >
                    Aa Bb 123
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                Default Social Media & Image Ratio
              </label>
              <select
                value={brandStyle.aspectRatio}
                onChange={(e) => setBrandStyle({ ...brandStyle, aspectRatio: e.target.value })}
                className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="">Sin especificar / Automático</option>
                {RATIO_GROUPS.map((group) => (
                  <optgroup key={group} label={group}>
                    {SOCIAL_ASPECT_RATIOS.filter(r => r.group === group).map((ratio) => (
                      <option key={ratio.value} value={ratio.value}>
                        {ratio.label} — {ratio.dimensions}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {selectedRatioMeta && (
                <p className={`text-[11px] mt-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {selectedRatioMeta.platforms}
                </p>
              )}
            </div>
          </div>

          {/* Complexity & Tone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                Data Complexity & Detail Density
              </label>
              <select
                value={brandStyle.complexity}
                onChange={(e) => setBrandStyle({ ...brandStyle, complexity: e.target.value as BrandStyleConfig['complexity'] })}
                className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="Minimal">Minimal (Clean, whitespace-focused)</option>
                <option value="Balanced">Balanced (Standard professional charts & cards)</option>
                <option value="Data-Dense">Data-Dense (Comprehensive dashboard, multiple metrics)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
                Tone & Atmosphere
              </label>
              <input
                type="text"
                value={brandStyle.tone}
                onChange={(e) => setBrandStyle({ ...brandStyle, tone: e.target.value })}
                placeholder="e.g. Authoritative, Inspiring, Playful"
                className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800/80 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-slate-700/50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleResetBrandKit}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              darkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-600 hover:bg-slate-100'
            }`}
          >
            Limpiar Brand Kit
          </button>
          <button
            type="button"
            onClick={handleSaveAndClose}
            className="px-6 py-2.5 rounded-xl text-white font-semibold text-sm shadow-lg transition-all cursor-pointer"
            style={{
              backgroundImage: `linear-gradient(135deg, ${appColors.primary}, ${appColors.secondary})`,
            }}
          >
            Save & Apply Brand Kit
          </button>
        </div>

      </div>
    </div>
  );
};

