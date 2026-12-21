import React, { useState, useEffect } from 'react';
import { Copy, Check, Code, FileText, Sparkles, Sliders, Languages } from 'lucide-react';
import { GeneratedPromptResult, ImageEngineId, AppColorsConfig } from '../types';
import { IMAGE_ENGINES } from '../data/presets';

interface EngineOutputTabsProps {
  result: GeneratedPromptResult | null;
  darkMode: boolean;
  appColors: AppColorsConfig;
  onTranslateToEnglish: () => void;
  onSetOutputLanguage: (lang: 'es' | 'en') => void;
  isTranslating: boolean;
}

export const EngineOutputTabs: React.FC<EngineOutputTabsProps> = ({
  result,
  darkMode,
  appColors,
  onTranslateToEnglish,
  onSetOutputLanguage,
  isTranslating,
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
          Ingresa el tema de tu infografía, elige tu ratio y motor, y presiona "Generar" para crear los prompts en español (con traducción manual al inglés).
        </p>
      </div>
    );
  }

  const currentLang: 'es' | 'en' = result.outputLanguage || 'es';
  const activeEnginesMap =
    currentLang === 'en' && result.translatedEngines ? result.translatedEngines : result.engines;
  const activeTitle =
    currentLang === 'en' && result.translatedTitle ? result.translatedTitle : result.title;

  const availableEngines = IMAGE_ENGINES.filter(e => Boolean(activeEnginesMap[e.id] || result.engines[e.id]));
  const activeEngineMeta = IMAGE_ENGINES.find(e => e.id === activeTab) || availableEngines[0] || IMAGE_ENGINES[0];
  const currentEngineData = activeEnginesMap[activeEngineMeta.id] || result.engines[activeEngineMeta.id] || {
    prompt: `Infografía sobre ${result.topic}`,
    parameters: `Relación de aspecto: ${result.aspectRatio || result.brandStyle.aspectRatio || '16:9'}`,
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopyAll = () => {
    const allText = availableEngines
      .map((eng) => {
        const data = activeEnginesMap[eng.id] || result.engines[eng.id];
        if (!data) return '';
        return `=== ${eng.name} (${currentLang.toUpperCase()}) ===\nPrompt: ${data.prompt}\nParameters: ${data.parameters}\n${data.negativePrompt ? `Negative: ${data.negativePrompt}\n` : ''}`;
      })
      .filter(Boolean)
      .join('\n\n');
    navigator.clipboard.writeText(allText);
    setCopiedKey('all');
    setTimeout(() => setCopiedKey(null), 2000);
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
    const engineSections = availableEngines
      .map((eng) => {
        const data = activeEnginesMap[eng.id] || result.engines[eng.id];
        if (!data) return '';
        return `--- ${eng.name.toUpperCase()} ---\nPrompt: ${data.prompt}\n${data.negativePrompt ? `Negative: ${data.negativePrompt}\n` : ''}Params: ${data.parameters}\n`;
      })
      .filter(Boolean)
      .join('\n');

    const textContent = `INFOGRAPHIC PROMPT STUDIO PRO v1.2 EXPORT (${currentLang.toUpperCase()})
Title: ${activeTitle}
Topic: ${result.topic}
Category: ${result.category || 'General'}
Aspect Ratio: ${result.aspectRatio || result.brandStyle.aspectRatio || 'Auto'}
Style: ${result.brandStyle.styleName || 'Default'}

${engineSections}`;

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
            >
              {copiedKey === 'all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" style={{ color: appColors.primary }} />}
              <span>Copy All</span>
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
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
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
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {activeEngineMeta.description}
              </span>
            </div>
            <h2 className="text-base font-bold">{activeTitle}</h2>
          </div>

          <button
            onClick={() => handleCopy(currentEngineData.prompt + (activeEngineMeta.id === 'midjourney' && currentEngineData.parameters && !currentEngineData.prompt.includes('--ar') ? ` ${currentEngineData.parameters}` : ''), activeEngineMeta.id)}
            className="flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl text-white text-xs font-semibold shadow-md transition-all shrink-0 cursor-pointer hover:brightness-110"
            style={{ backgroundColor: appColors.primary }}
          >
            {copiedKey === activeEngineMeta.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedKey === activeEngineMeta.id ? '¡Copiado!' : 'Copy Prompt'}</span>
          </button>
        </div>

        {/* Prompt Box */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>{currentLang === 'es' ? 'Prompt Optimizado (Español)' : 'Optimized Prompt (English)'}</span>
            <span className="text-[10px] opacity-60 font-mono">{currentEngineData.prompt.length} characters</span>
          </label>
          <div
            className={`p-4 rounded-xl font-mono text-xs leading-relaxed border select-all ${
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

      </div>
    </div>
  );
};
