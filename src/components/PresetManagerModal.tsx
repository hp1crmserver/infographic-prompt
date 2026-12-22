import React, { useState, useRef } from 'react';
import { X, Bookmark, Plus, Trash2, Check, Sparkles, Search, Download, Upload, AlertCircle } from 'lucide-react';
import {
  PresetTemplate,
  BrandStyleConfig,
  AppColorsConfig,
  EngineSelection,
  FormSettingsSnapshot,
  PresetSelectionPayload,
} from '../types';
import { PRESET_TEMPLATES, APP_VERSION, normalizeBrandStyle, IMAGE_ENGINES } from '../data/presets';

interface CustomPresetItem {
  id: string;
  name: string;
  brandStyle: BrandStyleConfig;
  topic: string;
  category?: string;
  customInstructions?: string;
  sampleElements?: string;
  selectedEngine?: EngineSelection;
  slideCount?: number;
}

interface PresetManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: PresetTemplate | PresetSelectionPayload) => void;
  currentBrandStyle: BrandStyleConfig;
  currentFormSettings: FormSettingsSnapshot;
  darkMode: boolean;
  appColors: AppColorsConfig;
}

export const PresetManagerModal: React.FC<PresetManagerModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  currentBrandStyle,
  currentFormSettings,
  darkMode,
  appColors,
}) => {
  const [customPresets, setCustomPresets] = useState<CustomPresetItem[]>(() => {
    try {
      const saved = localStorage.getItem('infographic_custom_presets');
      const parsed = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item): item is CustomPresetItem => Boolean(item && typeof item === 'object' && item.brandStyle))
        .map((item) => ({
          ...item,
          name: String(item.name || 'Preset'),
          topic: String(item.topic || ''),
          brandStyle: normalizeBrandStyle(item.brandStyle),
        }));
    } catch {
      return [];
    }
  });

  const [newPresetName, setNewPresetName] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setStatusFeedback({ type, text });
    setTimeout(() => setStatusFeedback(null), 3500);
  };

  const persistPresets = (updated: CustomPresetItem[]) => {
    setCustomPresets(updated);
    try {
      localStorage.setItem('infographic_custom_presets', JSON.stringify(updated));
    } catch {}
  };

  const templateCategories = ['All', ...Array.from(new Set(PRESET_TEMPLATES.map(t => t.category)))];

  const filteredTemplates = PRESET_TEMPLATES.filter((t) => {
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      (t.brandStyle.styleName || '').toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleSaveCurrentAsPreset = () => {
    if (!newPresetName.trim()) return;
    const syncedBrandStyle = normalizeBrandStyle({
      ...currentBrandStyle,
      aspectRatio: currentFormSettings.aspectRatio || currentBrandStyle.aspectRatio || '',
    });
    const item: CustomPresetItem = {
      id: 'custom-' + Date.now(),
      name: newPresetName.trim(),
      brandStyle: syncedBrandStyle,
      topic: currentFormSettings.topic,
      category: currentFormSettings.category,
      customInstructions: currentFormSettings.customInstructions,
      sampleElements: currentFormSettings.additionalElements,
      selectedEngine: currentFormSettings.selectedEngine,
      slideCount: currentFormSettings.slideCount,
    };
    persistPresets([item, ...customPresets]);
    setNewPresetName('');
    showFeedback('success', 'Preset guardado con todas las variables actuales.');
  };

  const handleDeleteCustom = (id: string) => {
    persistPresets(customPresets.filter(p => p.id !== id));
  };

  const downloadJsonFile = (payload: unknown, filename: string) => {
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportSinglePreset = (preset: CustomPresetItem | PresetTemplate) => {
    const isTemplate = 'sampleTopic' in preset;
    const payload = isTemplate
      ? {
          app: 'InfographicPrompt Studio Pro',
          version: APP_VERSION,
          exportedAt: new Date().toISOString(),
          presets: [
            {
              id: preset.id,
              name: preset.name,
              brandStyle: normalizeBrandStyle(preset.brandStyle),
              topic: preset.sampleTopic,
              category: preset.category,
              sampleElements: preset.sampleElements,
            },
          ],
        }
      : {
          app: 'InfographicPrompt Studio Pro',
          version: APP_VERSION,
          exportedAt: new Date().toISOString(),
          presets: [
            {
              ...preset,
              brandStyle: normalizeBrandStyle(preset.brandStyle),
            },
          ],
        };

    const slug = preset.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
    downloadJsonFile(payload, `preset-${slug || 'infographic'}.json`);
    showFeedback('success', `Preset "${preset.name}" exportado en JSON.`);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);

      let rawItems: any[] = [];
      if (Array.isArray(parsed)) {
        rawItems = parsed;
      } else if (parsed && Array.isArray(parsed.presets)) {
        rawItems = parsed.presets;
      } else if (parsed && typeof parsed === 'object' && parsed.brandStyle) {
        rawItems = [parsed];
      } else {
        throw new Error('Formato JSON no reconocido. Debe contener presets o brandStyle.');
      }

      const validEngines = new Set<string>(['all', ...IMAGE_ENGINES.map(e => e.id)]);
      const normalized: CustomPresetItem[] = rawItems
        .filter(item => item && typeof item === 'object' && item.brandStyle)
        .map((item, idx) => ({
          id: `imported-${Date.now()}-${idx}`,
          name: String(item.name || item.title || `Preset Importado ${idx + 1}`),
          brandStyle: normalizeBrandStyle(item.brandStyle),
          topic: String(item.topic || item.sampleTopic || ''),
          category: item.category ? String(item.category) : '',
          customInstructions: item.customInstructions ? String(item.customInstructions) : '',
          sampleElements: item.sampleElements
            ? String(item.sampleElements)
            : item.additionalElements
              ? String(item.additionalElements)
              : '',
          selectedEngine:
            typeof item.selectedEngine === 'string' && validEngines.has(item.selectedEngine)
              ? (item.selectedEngine as EngineSelection)
              : 'all',
          slideCount:
            typeof item.slideCount === 'number' && item.slideCount >= 1 && item.slideCount <= 10
              ? Math.round(item.slideCount)
              : 1,
        }));

      if (normalized.length === 0) {
        throw new Error('El archivo JSON no contiene presets válidos.');
      }

      persistPresets([...normalized, ...customPresets]);
      showFeedback('success', `Se importaron ${normalized.length} preset(s) correctamente.`);
    } catch (err: any) {
      showFeedback('error', err?.message || 'Error al leer el archivo JSON.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border ${
        darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      } p-6 sm:p-8`}>

        {/* Visible Top-Right Close Button */}
        <button
          onClick={onClose}
          aria-label="Cerrar ventana"
          title="Cerrar ventana"
          className={`absolute top-4 right-4 z-10 p-2 rounded-xl border transition-colors cursor-pointer shadow-sm ${
            darkMode
              ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white'
              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
          }`}
        >
          <X className="w-5 h-5" />
        </button>
        
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 pr-12 border-b border-slate-700/50">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <Bookmark className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Templates & Custom Presets ({PRESET_TEMPLATES.length} Expert Templates)</h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Carga plantillas expertas, guarda tus presets, importa desde JSON o descarga cada preset individualmente.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Import JSON button */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
              title="Importar presets desde archivo JSON"
            >
              <Upload className="w-3.5 h-3.5 text-sky-500" />
              <span>Importar JSON</span>
            </button>
          </div>
        </div>

        {/* Status Feedback Banner */}
        {statusFeedback && (
          <div
            className={`mt-4 px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              statusFeedback.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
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

        {/* Save Current Preset Section */}
        <div className={`mt-5 p-4 rounded-xl border ${darkMode ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}>
          <h3 className="text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" style={{ color: appColors.primary }} /> Save Current Settings as Preset
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              placeholder="e.g. My SaaS Brand Q3 Style"
              className={`flex-1 px-3.5 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
              }`}
            />
            <button
              onClick={handleSaveCurrentAsPreset}
              disabled={!newPresetName.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center space-x-1 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Save Preset</span>
            </button>
          </div>
        </div>

        {/* Custom Presets List */}
        {customPresets.length > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">Your Saved Presets ({customPresets.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {customPresets.map((p) => (
                <div
                  key={p.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                    darkMode ? 'border-slate-800 bg-slate-800/60' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="overflow-hidden mr-2">
                    <h4 className="font-semibold text-sm truncate">{p.name}</h4>
                    <p className={`text-xs truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {p.brandStyle.styleName || 'Estilo personalizado'}
                      {p.brandStyle.aspectRatio ? ` · ${p.brandStyle.aspectRatio}` : ''}
                      {p.category ? ` · ${p.category}` : ''}
                      {p.selectedEngine && p.selectedEngine !== 'all' ? ` · ${p.selectedEngine}` : ''}
                      {p.slideCount && p.slideCount > 1 ? ` · ${p.slideCount} slides` : ''}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <button
                      onClick={() => {
                        onSelectPreset({
                          name: p.name,
                          brandStyle: p.brandStyle,
                          sampleTopic: p.topic,
                          category: p.category,
                          sampleElements: p.sampleElements,
                          customInstructions: p.customInstructions,
                          selectedEngine: p.selectedEngine,
                          slideCount: p.slideCount || 1,
                          isCustomPreset: true,
                        });
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: appColors.primary }}
                    >
                      Load
                    </button>
                    <button
                      onClick={() => handleExportSinglePreset(p)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        darkMode ? 'text-emerald-400 hover:bg-emerald-500/10' : 'text-emerald-600 hover:bg-emerald-50'
                      }`}
                      title="Exportar este preset a JSON"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCustom(p.id)}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete preset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Built-in Expert Templates + Search & Category Filter */}
        <div className="mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider">
              Expert Infographic Templates ({filteredTemplates.length})
            </h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className={`pl-8 pr-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`px-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                {templateCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredTemplates.map((tmpl) => (
              <div
                key={tmpl.id}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                  darkMode ? 'border-slate-800 bg-slate-800/40 hover:bg-slate-800/80' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 truncate">
                      {tmpl.category}
                    </span>
                    <span className={`text-[10px] font-mono shrink-0 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {tmpl.brandStyle.aspectRatio}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm">{tmpl.name}</h4>
                  <p className={`text-xs mt-1 line-clamp-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {tmpl.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-700/30 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex -space-x-1 shrink-0">
                      {(tmpl.brandStyle.colors || []).slice(0, 4).map((c, idx) => (
                        <span key={idx} className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <span className={`text-[11px] truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {tmpl.brandStyle.styleName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleExportSinglePreset(tmpl)}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        darkMode ? 'border-slate-700 text-emerald-400 hover:bg-slate-800' : 'border-slate-200 text-emerald-600 hover:bg-slate-100'
                      }`}
                      title="Exportar plantilla a JSON"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        onSelectPreset(tmpl);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
