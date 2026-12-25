import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Code,
  FileText,
  Sparkles,
  Sliders,
  Languages,
  Layers,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { GeneratedPromptResult, ImageEngineId, AppColorsConfig } from '../types';
import { IMAGE_ENGINES } from '../data/presets';

interface EngineOutputTabsProps {
  result: GeneratedPromptResult | null;
  darkMode: boolean;
  appColors: AppColorsConfig;
  onTranslateToEnglish: () => void;
  onSetOutputLanguage: (lang: 'es' | 'en') => void;
  isTranslating: boolean;
  activeSlideIndex: number;
  setActiveSlideIndex: React.Dispatch<React.SetStateAction<number>>;
}

export const EngineOutputTabs: React.FC<EngineOutputTabsProps> = ({
  result,
  darkMode,
  appColors,
  onTranslateToEnglish,
  onSetOutputLanguage,
  isTranslating,
  activeSlideIndex,
  setActiveSlideIndex,
}) => {
  const [activeTab, setActiveTab] = useState<ImageEngineId>('generic');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!result) return;
    if (result.selectedEngine && result.selectedEngine !== 'all' && result.engines[result.selectedEngine]) {
      setActiveTab(result.selectedEngine);
    } else if (!result.engines[activeTab]) {
      const firstAvailable = IMAGE_ENGINES.find(e => Boolean(result.engines[e.id]));
      if (firstAvailable) setActiveTab(firstAvailable.id);
    }
  }, [result]);

  if (!result) {
    return (
      <div className={`p-8 rounded-2xl border text-center ${
        darkMode ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
      }`}>
        <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-40 animate-pulse" style={{ color: appColors.primary }} />
        <h3 className="font-semibold text-sm">Multi-Engine Prompt Output</h3>
        <p className="text-xs mt-1">
          Ingresa el tema de tu infografía, elige ratio, motor o número de slides, y presiona "Generar" para crear los prompts en español (con traducción manual al inglés).
        </p>
      </div>
    );
  }

  const currentLang: 'es' | 'en' = result.outputLanguage || 'es';
  const slides = result.slides && result.slides.length > 1 ? result.slides : null;
  const safeSlideIdx = slides ? Math.min(slides.length - 1, Math.max(0, activeSlideIndex)) : 0;
  const currentSlide = slides ? slides[safeSlideIdx] : null;

  const activeEnginesMap = currentSlide
    ? currentLang === 'en' && currentSlide.translatedEngines
      ? currentSlide.translatedEngines
      : currentSlide.engines
    : currentLang === 'en' && result.translatedEngines
      ? result.translatedEngines
      : result.engines;

  const activeTitle = currentSlide
    ? currentLang === 'en' && currentSlide.translatedTitle
      ? currentSlide.translatedTitle
      : currentSlide.title
    : currentLang === 'en' && result.translatedTitle
      ? result.translatedTitle
      : result.title;

  const activeFocus = currentSlide
    ? currentLang === 'en' && currentSlide.translatedFocus
      ? currentSlide.translatedFocus
      : currentSlide.focus
    : '';

  const fallbackEnginesSource = currentSlide ? currentSlide.engines : result.engines;
  const availableEngines = IMAGE_ENGINES.filter(e => Boolean(activeEnginesMap[e.id] || fallbackEnginesSource[e.id]));
  const activeEngineMeta = IMAGE_ENGINES.find(e => e.id === activeTab) || availableEngines[0] || IMAGE_ENGINES[0];
  const currentEngineData = activeEnginesMap[activeEngineMeta.id] || fallbackEnginesSource[activeEngineMeta.id] || {
    prompt: `Infografía sobre ${result.topic}`,
    parameters: `Relación de aspecto: ${result.aspectRatio || result.brandStyle.aspectRatio || '16:9'}`,
  };

  const copyTextToClipboard = async (text: string): Promise<boolean> => {
    if (!text) return false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below for restricted iframes or non-secure contexts
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      const copied = document.execCommand('copy');
      textarea.remove();
      return copied;
    } catch {
      return false;
    }
  };

  const buildFullPromptCopyText = (
    engineId: ImageEngineId,
    data: { prompt: string; parameters?: string; negativePrompt?: string }
  ): string => {
    const prompt = (data.prompt || '').trim();
    const params = (data.parameters || '').trim();
    const negative = (data.negativePrompt || '').trim();

    if (engineId === 'midjourney') {
      let fullPrompt = prompt;
      if (params) {
        const flags = params.split(/\s+(?=--)/).map(flag => flag.trim()).filter(Boolean);
        if (flags.some(f => f.startsWith('--'))) {
          const missingFlags = flags.filter(flag => {
            if (!flag.startsWith('--')) return !fullPrompt.includes(flag);
            const flagName = flag.split(/\s+/)[0];
            return flagName && !fullPrompt.includes(flagName);
          });
          if (missingFlags.length > 0) {
            fullPrompt = `${fullPrompt} ${missingFlags.join(' ')}`.trim();
          }
        } else if (!fullPrompt.includes(params)) {
          fullPrompt = `${fullPrompt} ${params}`.trim();
        }
      }
      if (negative && !fullPrompt.includes('--no')) {
        fullPrompt = `${fullPrompt} --no ${negative}`.trim();
      }
      return fullPrompt;
    }

    const parts = [prompt];
    if (params) parts.push(`Parameters: ${params}`);
    if (negative) parts.push(`Negative Prompt: ${negative}`);
    return parts.filter(Boolean).join('\n');
  };

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(prev => (prev === key ? null : prev)), 2000);
    } else {
      setCopiedKey(`error-${key}`);
      setTimeout(() => setCopiedKey(prev => (prev === `error-${key}` ? null : prev)), 2500);
    }
  };

  const handleCopyAll = async () => {
    let textToCopy = '';
    if (slides) {
      textToCopy = slides
        .map((s) => {
          const sTitle = currentLang === 'en' && s.translatedTitle ? s.translatedTitle : s.title;
          const sFocus = currentLang === 'en' && s.translatedFocus ? s.translatedFocus : s.focus;
          const sEngines = currentLang === 'en' && s.translatedEngines ? s.translatedEngines : s.engines;
          const data = sEngines[activeEngineMeta.id] || s.engines[activeEngineMeta.id];
          if (!data) return '';
          return `=== SLIDE ${s.slideNumber}/${slides.length}: ${sTitle} (${activeEngineMeta.name} - ${currentLang.toUpperCase()}) ===\nEnfoque: ${sFocus}\nPrompt: ${buildFullPromptCopyText(activeEngineMeta.id, data)}`;
        })
        .filter(Boolean)
        .join('\n\n');
    } else {
      textToCopy = availableEngines
        .map((eng) => {
          const data = activeEnginesMap[eng.id] || result.engines[eng.id];
          if (!data) return '';
          return `=== ${eng.name} (${currentLang.toUpperCase()}) ===\nPrompt: ${buildFullPromptCopyText(eng.id, data)}`;
        })
        .filter(Boolean)
        .join('\n\n');
    }
    const ok = await copyTextToClipboard(textToCopy);
    if (ok) {
      setCopiedKey('all');
      setTimeout(() => setCopiedKey(prev => (prev === 'all' ? null : prev)), 2000);
    } else {
      setCopiedKey('error-all');
      setTimeout(() => setCopiedKey(prev => (prev === 'error-all' ? null : prev)), 2500);
    }
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `infographic-prompt-${result.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportTxt = () => {
    let bodyContent = '';
    if (slides) {
      bodyContent = slides
        .map((s) => {
          const sTitle = currentLang === 'en' && s.translatedTitle ? s.translatedTitle : s.title;
          const sFocus = currentLang === 'en' && s.translatedFocus ? s.translatedFocus : s.focus;
          const sEngines = currentLang === 'en' && s.translatedEngines ? s.translatedEngines : s.engines;
          const engBlock = availableEngines
            .map((eng) => {
              const data = sEngines[eng.id] || s.engines[eng.id];
              if (!data) return '';
              return `--- ${eng.name.toUpperCase()} ---\nPrompt: ${data.prompt}\n${data.negativePrompt ? `Negative: ${data.negativePrompt}\n` : ''}Params: ${data.parameters}\n`;
            })
            .filter(Boolean)
            .join('\n');
          return `================ SLIDE ${s.slideNumber} / ${slides.length}: ${sTitle} ================\nEnfoque: ${sFocus}\n\n${engBlock}`;
        })
        .join('\n\n');
    } else {
      bodyContent = availableEngines
        .map((eng) => {
          const data = activeEnginesMap[eng.id] || result.engines[eng.id];
          if (!data) return '';
          return `--- ${eng.name.toUpperCase()} ---\nPrompt: ${data.prompt}\n${data.negativePrompt ? `Negative: ${data.negativePrompt}\n` : ''}Params: ${data.parameters}\n`;
        })
        .filter(Boolean)
        .join('\n');
    }

    const textContent = `INFOGRAPHIC PROMPT STUDIO PRO v2.1 EXPORT (${currentLang.toUpperCase()})
Title: ${currentLang === 'en' && result.translatedTitle ? result.translatedTitle : result.title}
Topic: ${result.topic}
Category: ${result.category || 'General'}
Slides: ${slides ? slides.length : 1}
Aspect Ratio: ${result.aspectRatio || result.brandStyle.aspectRatio || 'Auto'}
Style: ${result.brandStyle.styleName || 'Default'}

${bodyContent}`;

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = `infographic-prompt-${result.id}-${currentLang}.txt`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`rounded-2xl border shadow-xl overflow-hidden ${
      darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>

      {/* Multi-Slide Navigator Bar */}
      {slides && (
        <div
          className={`px-4 py-3 border-b space-y-2.5 ${
            darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-100/70 border-slate-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4" style={{ color: appColors.primary }} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Serie de {slides.length} Slides · Prompt {safeSlideIdx + 1} de {slides.length}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveSlideIndex(prev => Math.max(0, prev - 1))}
                disabled={safeSlideIdx === 0}
                aria-label="Slide anterior"
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-40 ${
                  darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlideIndex(prev => Math.min(slides.length - 1, prev + 1))}
                disabled={safeSlideIdx >= slides.length - 1}
                aria-label="Siguiente slide"
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-40 ${
                  darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {slides.map((s, idx) => {
              const isSelected = idx === safeSlideIdx;
              return (
                <button
                  key={s.slideNumber}
                  type="button"
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? 'text-white border-transparent shadow-sm'
                      : darkMode
                        ? 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                  style={
                    isSelected
                      ? { backgroundImage: `linear-gradient(135deg, ${appColors.primary}, ${appColors.secondary})` }
                      : undefined
                  }
                >
                  Slide {s.slideNumber}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Engine Tabs & Actions */}
      <div className={`p-4 border-b space-y-3 ${
        darkMode ? 'bg-slate-800/40 border-slate-800' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex flex-wrap items-center gap-1.5">
          {availableEngines.map((eng) => {
            const isActive = activeEngineMeta.id === eng.id;
            const isFocused = result.selectedEngine === eng.id;
            return (
              <button
                key={eng.id}
                onClick={() => setActiveTab(eng.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 cursor-pointer ${
                  isActive
                    ? 'text-white shadow-md'
                    : darkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
                style={isActive ? {
                  backgroundImage: `linear-gradient(135deg, ${appColors.primary}, ${appColors.secondary})`,
                } : undefined}
              >
                <span>{eng.shortName}</span>
                {isFocused && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Motor seleccionado" />
                )}
              </button>
            );
          })}
        </div>

        {/* Language Translation & Global Export Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-700/20">
          <div className="flex flex-wrap items-center gap-2">
            {/* Manual Translate to English Button */}
            {!result.translatedEngines ? (
              <button
                type="button"
                onClick={onTranslateToEnglish}
                disabled={isTranslating}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-sm transition-all cursor-pointer disabled:opacity-60 hover:brightness-110"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${appColors.secondary}, ${appColors.primary})`,
                }}
              >
                {isTranslating ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Traduciendo al Inglés...</span>
                  </>
                ) : (
                  <>
                    <Languages className="w-3.5 h-3.5" />
                    <span>Traducir al Inglés</span>
                  </>
                )}
              </button>
            ) : (
              <div className={`inline-flex rounded-lg p-0.5 border ${
                darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
              }`}>
                <button
                  type="button"
                  onClick={() => onSetOutputLanguage('es')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    currentLang === 'es'
                      ? 'text-white shadow-xs'
                      : darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  style={currentLang === 'es' ? { backgroundColor: appColors.primary } : undefined}
                >
                  Español
                </button>
                <button
                  type="button"
                  onClick={() => onSetOutputLanguage('en')}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    currentLang === 'en'
                      ? 'text-white shadow-xs'
                      : darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                  style={currentLang === 'en' ? { backgroundColor: appColors.secondary } : undefined}
                >
                  English
                </button>
              </div>
            )}

            <span className={`text-[11px] font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Ratio: <strong className="font-mono">{result.aspectRatio || result.brandStyle.aspectRatio || '16:9'}</strong>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyAll}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                copiedKey === 'all' ? 'bg-emerald-600 text-white border-emerald-500' : darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-100'
              }`}
              title={slides ? `Copiar los ${slides.length} slides para ${activeEngineMeta.name}` : 'Copiar todos los motores'}
            >
              {copiedKey === 'all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" style={{ color: appColors.primary }} />}
              <span>{slides ? 'Copy All Slides' : 'Copy All'}</span>
            </button>

            <button
              onClick={handleExportJson}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-100'
              }`}
              title="Export as JSON"
            >
              <Code className="w-3.5 h-3.5 text-emerald-500" />
              <span>JSON</span>
            </button>

            <button
              onClick={handleExportTxt}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                darkMode ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-slate-200 hover:bg-slate-100'
              }`}
              title="Export as TXT"
            >
              <FileText className="w-3.5 h-3.5 text-amber-500" />
              <span>TXT</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Engine Details */}
      <div className="p-6 space-y-5">

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {currentSlide && slides && (
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: appColors.secondary }}
                >
                  Slide {currentSlide.slideNumber}/{slides.length}
                </span>
              )}
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${activeEngineMeta.badgeColor}`}>
                {activeEngineMeta.name}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                currentLang === 'es'
                  ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                {currentLang === 'es' ? 'Idioma: Español' : 'Language: English'}
              </span>
            </div>
            <h2 className="text-base font-bold">{activeTitle}</h2>
            {activeFocus && (
              <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {activeFocus}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              handleCopy(
                buildFullPromptCopyText(activeEngineMeta.id, currentEngineData),
                `${activeEngineMeta.id}-${safeSlideIdx}`
              )
            }
            className={`flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-md transition-all shrink-0 cursor-pointer hover:brightness-110 ${
              copiedKey === `${activeEngineMeta.id}-${safeSlideIdx}`
                ? 'bg-emerald-600'
                : copiedKey === `error-${activeEngineMeta.id}-${safeSlideIdx}`
                  ? 'bg-rose-600'
                  : ''
            }`}
            style={
              copiedKey === `${activeEngineMeta.id}-${safeSlideIdx}` ||
              copiedKey === `error-${activeEngineMeta.id}-${safeSlideIdx}`
                ? undefined
                : { backgroundColor: appColors.primary }
            }
            title="Copiar el prompt completo (incluyendo parámetros y negative prompt si aplica)"
          >
            {copiedKey === `${activeEngineMeta.id}-${safeSlideIdx}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>
              {copiedKey === `${activeEngineMeta.id}-${safeSlideIdx}`
                ? '¡Copiado!'
                : copiedKey === `error-${activeEngineMeta.id}-${safeSlideIdx}`
                  ? 'Error al copiar'
                  : currentSlide
                    ? `Copy Slide ${currentSlide.slideNumber}`
                    : 'Copy Prompt'}
            </span>
          </button>
        </div>

        {/* Prompt Box */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>
              {currentLang === 'es' ? 'Prompt Optimizado (Español)' : 'Optimized Prompt (English)'}
            </span>
            <span className="text-[10px] opacity-60 font-mono">{currentEngineData.prompt.length} characters</span>
          </label>
          <div
            className={`p-4 rounded-xl font-mono text-xs leading-relaxed border select-all whitespace-pre-wrap break-words ${
              darkMode ? 'bg-slate-950/80 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
            }`}
          >
            {currentEngineData.prompt}
          </div>
        </div>

        {/* Parameters & Negative Prompt */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" style={{ color: appColors.primary }} />
              Engine Parameters
            </label>
            <div className={`p-3 rounded-xl font-mono text-xs border ${
              darkMode ? 'bg-slate-800/50 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}>
              {currentEngineData.parameters || 'Default settings'}
            </div>
          </div>

          {currentEngineData.negativePrompt && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-rose-400">
                Negative Prompt
              </label>
              <div className={`p-3 rounded-xl font-mono text-xs border border-rose-500/20 ${
                darkMode ? 'bg-rose-950/20 text-rose-300' : 'bg-rose-50 text-rose-800'
              }`}>
                {currentEngineData.negativePrompt}
              </div>
            </div>
          )}
        </div>

        {/* Compact Overview of All Slides */}
        {slides && (
          <div className={`pt-4 border-t ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between mb-2.5">
              <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Resumen de todos los slides ({slides.length})
              </span>
              <span className={`text-[11px] ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                Clic para ver o copiar individualmente
              </span>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {slides.map((s, idx) => {
                const sTitle = currentLang === 'en' && s.translatedTitle ? s.translatedTitle : s.title;
                const sEngines = currentLang === 'en' && s.translatedEngines ? s.translatedEngines : s.engines;
                const sData = sEngines[activeEngineMeta.id] || s.engines[activeEngineMeta.id];
                const isSelected = idx === safeSlideIdx;
                const copyId = `overview-${s.slideNumber}`;
                return (
                  <div
                    key={s.slideNumber}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? ''
                        : darkMode
                          ? 'bg-slate-800/40 border-slate-800 hover:bg-slate-800/80'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                    style={
                      isSelected
                        ? { borderColor: appColors.primary, backgroundColor: `${appColors.primary}12` }
                        : undefined
                    }
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded text-white shrink-0"
                          style={{ backgroundColor: isSelected ? appColors.primary : appColors.secondary }}
                        >
                          {s.slideNumber}/{slides.length}
                        </span>
                        <span className="text-xs font-semibold truncate">{sTitle}</span>
                      </div>
                      {sData?.prompt && (
                        <p className={`text-[11px] mt-0.5 line-clamp-1 font-mono ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          {sData.prompt}
                        </p>
                      )}
                    </div>
                    {sData?.prompt && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(buildFullPromptCopyText(activeEngineMeta.id, sData), copyId);
                        }}
                        className={`p-1.5 rounded-lg border shrink-0 transition-colors cursor-pointer ${
                          copiedKey === copyId
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                        title={`Copiar Slide ${s.slideNumber}`}
                      >
                        {copiedKey === copyId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

