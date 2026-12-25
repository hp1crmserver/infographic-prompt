import React, { useState, useEffect } from 'react';
import { Sparkles, Wand2, Globe, Maximize2, Cpu, Users, UserX, Plus, RotateCcw, Layers, Minus } from 'lucide-react';
import { BrandStyleConfig, EngineSelection, AppColorsConfig } from '../types';
import {
  SOCIAL_ASPECT_RATIOS,
  IMAGE_ENGINES,
  INFOGRAPHIC_CATEGORIES,
  ADDITIONAL_ELEMENT_SUGGESTIONS,
  NO_PEOPLE_DIRECTIVE,
  hasNoPeopleDirective,
  getActiveSocialAccounts,
} from '../data/presets';
import { SocialIcon } from './SocialIcon';

interface PromptInputSectionProps {
  onGenerate: (
    topic: string,
    category: string,
    customInstructions: string,
    aspectRatio: string,
    selectedEngine: EngineSelection,
    additionalElements: string,
    slideCount: number
  ) => void;
  isLoading: boolean;
  brandStyle: BrandStyleConfig;
  setBrandStyle: React.Dispatch<React.SetStateAction<BrandStyleConfig>>;
  darkMode: boolean;
  appColors: AppColorsConfig;
  topic: string;
  setTopic: React.Dispatch<React.SetStateAction<string>>;
  category: string;
  setCategory: React.Dispatch<React.SetStateAction<string>>;
  customInstructions: string;
  setCustomInstructions: React.Dispatch<React.SetStateAction<string>>;
  additionalElements: string;
  setAdditionalElements: React.Dispatch<React.SetStateAction<string>>;
  aspectRatio: string;
  setAspectRatio: React.Dispatch<React.SetStateAction<string>>;
  selectedEngine: EngineSelection;
  setSelectedEngine: React.Dispatch<React.SetStateAction<EngineSelection>>;
  slideCount: number;
  setSlideCount: React.Dispatch<React.SetStateAction<number>>;
}

const RATIO_GROUPS = Array.from(new Set(SOCIAL_ASPECT_RATIOS.map(r => r.group)));

export const PromptInputSection: React.FC<PromptInputSectionProps> = ({
  onGenerate,
  isLoading,
  brandStyle,
  setBrandStyle,
  darkMode,
  appColors,
  topic,
  setTopic,
  category,
  setCategory,
  customInstructions,
  setCustomInstructions,
  additionalElements,
  setAdditionalElements,
  aspectRatio,
  setAspectRatio,
  selectedEngine,
  setSelectedEngine,
  slideCount,
  setSlideCount,
}) => {
  useEffect(() => {
    setAspectRatio(brandStyle.aspectRatio || '');
  }, [brandStyle.aspectRatio, setAspectRatio]);

  const handleRatioChange = (newRatio: string) => {
    setAspectRatio(newRatio);
    setBrandStyle(prev => ({ ...prev, aspectRatio: newRatio }));
  };

  const isNoPeopleActive = hasNoPeopleDirective(additionalElements);

  const handleToggleNoPeople = () => {
    setAdditionalElements(prev => {
      if (hasNoPeopleDirective(prev)) {
        return prev
          .split(',')
          .map(part => part.trim())
          .filter(part => part && !hasNoPeopleDirective(part))
          .join(', ');
      }
      const trimmed = prev.trim();
      return trimmed ? `${NO_PEOPLE_DIRECTIVE}, ${trimmed}` : NO_PEOPLE_DIRECTIVE;
    });
  };

  const handleAppendElement = (chip: string) => {
    setAdditionalElements(prev => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return prev;
      return `${trimmed}, ${chip}`;
    });
  };

  const handleResetFields = () => {
    setTopic('');
    setCategory('');
    setCustomInstructions('');
    setAdditionalElements('');
    setAspectRatio('');
    setSelectedEngine('all');
    setSlideCount(1);
  };

  const selectedRatioMeta = SOCIAL_ASPECT_RATIOS.find(r => r.value === aspectRatio);
  const selectedEngineMeta = IMAGE_ENGINES.find(e => e.id === selectedEngine);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onGenerate(
      topic.trim(),
      category || 'General Infographic',
      customInstructions.trim(),
      aspectRatio || '16:9',
      selectedEngine,
      additionalElements.trim(),
      slideCount
    );
  };

  return (
    <div className={`rounded-2xl border shadow-xl p-6 sm:p-8 ${
      darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-700/50 mb-6">
        <div className="flex items-center space-x-3">
          <div
            className="p-2.5 rounded-xl text-white shadow-md"
            style={{
              backgroundImage: `linear-gradient(135deg, ${appColors.primary}, ${appColors.secondary})`,
            }}
          >
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold">Infographic Concept & AI Prompt Optimizer</h2>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Describe tu infografía; el prompt se generará en español y podrás traducirlo manualmente al inglés.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetFields}
            className={`flex items-center space-x-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              darkMode
                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title="Limpiar todos los campos"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpiar Campos</span>
          </button>
          <div
            className="hidden sm:flex items-center space-x-2 text-xs font-medium px-3 py-1.5 rounded-lg border"
            style={{
              backgroundColor: `${appColors.primary}15`,
              color: appColors.primary,
              borderColor: `${appColors.primary}30`,
            }}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Generación en Español</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Topic Input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider">
              Infographic Topic / Data Description *
            </label>
            <span className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Supports Spanish, English, French, etc.
            </span>
          </div>
          <textarea
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Describe el tema o los datos de tu infografía..."
            required
            className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              darkMode ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
          />
        </div>

        {/* Row 1: Category (18 options) & Custom Instructions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Infographic Category ({INFOGRAPHIC_CATEGORIES.length} opciones)
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <option value="">Seleccionar categoría (Opcional)...</option>
              {INFOGRAPHIC_CATEGORIES.map((cat, idx) => (
                <option key={idx} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2">
              Specific Data Points / Highlights (Optional)
            </label>
            <input
              type="text"
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g. Include pie chart, 4 steps, bright accents"
              className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                darkMode ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500' : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
              }`}
            />
          </div>
        </div>

        {/* Additional Elements: Characters, People, Props */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" style={{ color: appColors.secondary }} />
              <span>Personajes, Personas o Elementos Visuales Adicionales (Opcional)</span>
            </label>
            <button
              type="button"
              onClick={handleToggleNoPeople}
              aria-pressed={isNoPeopleActive}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${
                isNoPeopleActive
                  ? 'bg-rose-500/15 border-rose-500/50 text-rose-500'
                  : darkMode
                    ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
              title="Indicar explícitamente no incluir personas ni figuras humanas en la infografía"
            >
              <UserX className="w-3.5 h-3.5" />
              <span>{isNoPeopleActive ? 'NO PERSONAS activo' : 'NO PERSONAS (Sin figuras humanas)'}</span>
            </button>
          </div>
          <input
            type="text"
            value={additionalElements}
            onChange={(e) => setAdditionalElements(e.target.value)}
            placeholder="e.g. Sin personas ni figuras humanas, mascota robot 3D señalando métricas, iconos flotantes..."
            className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              isNoPeopleActive
                ? darkMode
                  ? 'bg-rose-950/20 border-rose-500/40 text-white placeholder-slate-500'
                  : 'bg-rose-50/40 border-rose-300 text-slate-900 placeholder-slate-400'
                : darkMode
                  ? 'bg-slate-800/80 border-slate-700 text-white placeholder-slate-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {ADDITIONAL_ELEMENT_SUGGESTIONS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleAppendElement(chip)}
                className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                  darkMode
                    ? 'bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Plus className="w-3 h-3" style={{ color: appColors.primary }} />
                <span>{chip}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Aspect Ratio (Social Media Ratios), Image Engine & Slide Count */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5" style={{ color: appColors.primary }} />
              <span>Aspect Ratio / Formato</span>
            </label>
            <select
              value={aspectRatio}
              onChange={(e) => handleRatioChange(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <option value="">Sin especificar / Automático (16:9)</option>
              {RATIO_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {SOCIAL_ASPECT_RATIOS.filter(r => r.group === group).map((ratio) => (
                    <option key={ratio.value} value={ratio.value}>
                      {ratio.label} ({ratio.dimensions})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {selectedRatioMeta && (
              <p className={`text-[11px] mt-1.5 truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`} title={selectedRatioMeta.platforms}>
                Plataformas: {selectedRatioMeta.platforms}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" style={{ color: appColors.secondary }} />
              <span>Motor de Generación IA</span>
            </label>
            <select
              value={selectedEngine}
              onChange={(e) => setSelectedEngine(e.target.value as EngineSelection)}
              className={`w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <option value="all">Todos los Motores (Multi-Motor Completo)</option>
              <optgroup label="Universal">
                {IMAGE_ENGINES.filter(e => e.id === 'generic').map(eng => (
                  <option key={eng.id} value={eng.id}>{eng.name}</option>
                ))}
              </optgroup>
              <optgroup label="Motores Especializados de Imagen IA">
                {IMAGE_ENGINES.filter(e => e.id !== 'generic').map(eng => (
                  <option key={eng.id} value={eng.id}>{eng.name}</option>
                ))}
              </optgroup>
            </select>
            <p className={`text-[11px] mt-1.5 truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {selectedEngine === 'all'
                ? 'Genera prompts adaptados para todos los 11 motores.'
                : selectedEngineMeta?.description}
            </p>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" style={{ color: appColors.primary }} />
              <span>Dividir en Slides (1–10)</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlideCount(prev => Math.max(1, prev - 1))}
                disabled={slideCount <= 1}
                aria-label="Reducir número de slides"
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer disabled:opacity-40 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700' : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Minus className="w-4 h-4" />
              </button>
              <select
                value={slideCount}
                onChange={(e) => setSlideCount(Number(e.target.value))}
                className={`flex-1 px-3 py-2.5 rounded-xl text-sm font-semibold text-center border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                {Array.from({ length: 10 }, (_, idx) => idx + 1).map((num) => (
                  <option key={num} value={num}>
                    {num === 1 ? '1 slide (Infografía única)' : `${num} slides (Carrusel)`}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSlideCount(prev => Math.min(10, prev + 1))}
                disabled={slideCount >= 10}
                aria-label="Aumentar número de slides"
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer disabled:opacity-40 ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700' : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-[11px] mt-1.5 truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {slideCount === 1
                ? 'Generará 1 prompt completo para una sola lámina.'
                : `Generará ${slideCount} prompts separados con estilo coherente.`}
            </p>
          </div>
        </div>

        {/* Active Brand Style Badge summary */}
        <div className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
          darkMode ? 'bg-slate-800/40 border-slate-700/60 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
        }`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: appColors.primary }} />
            <span>
              Brand Kit: <strong style={{ color: appColors.primary }}>{brandStyle.styleName || 'Limpio / Sin estilo'}</strong> · Ratio{' '}
              <strong>{aspectRatio || 'Auto'}</strong> · Motor{' '}
              <strong style={{ color: appColors.secondary }}>
                {selectedEngine === 'all' ? 'Todos los Motores' : selectedEngineMeta?.shortName}
              </strong>
              {slideCount > 1 && (
                <>
                  {' '}· <strong style={{ color: appColors.primary }}>{slideCount} slides</strong>
                </>
              )}
            </span>
            {brandStyle.signatureText && (
              <span className={`px-2 py-0.5 rounded border text-[11px] ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
                Firma: {brandStyle.signatureText}
              </span>
            )}
            {getActiveSocialAccounts(brandStyle).map((acc) => (
              <span
                key={acc.id}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] ${darkMode ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}
              >
                <SocialIcon platform={acc.platform} className="w-3 h-3" />
                <span>{acc.handle}</span>
              </span>
            ))}
          </div>
          <span className="font-mono text-[10px] opacity-70">
            {brandStyle.colors.length} brand colors
          </span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className="w-full py-3.5 px-6 rounded-xl disabled:opacity-50 text-white font-bold text-sm shadow-xl flex items-center justify-center space-x-2 transition-all cursor-pointer hover:brightness-110"
          style={{
            backgroundImage: `linear-gradient(90deg, ${appColors.primary}, ${appColors.secondary})`,
            boxShadow: `0 12px 24px -6px ${appColors.primary}45`,
          }}
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Optimizing Prompts with Gemini AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>
                {slideCount > 1
                  ? selectedEngine === 'all'
                    ? `Generar ${slideCount} Prompts de Slides (Multi-Motor)`
                    : `Generar ${slideCount} Prompts de Slides (${selectedEngineMeta?.shortName})`
                  : selectedEngine === 'all'
                    ? 'Generate Optimized Multi-Engine Prompts'
                    : `Generate Optimized Prompt (${selectedEngineMeta?.shortName})`}
              </span>
            </>
          )}
        </button>

      </form>

    </div>
  );
};
