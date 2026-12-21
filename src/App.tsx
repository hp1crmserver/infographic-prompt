import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PromptInputSection } from './components/PromptInputSection';
import { EngineOutputTabs } from './components/EngineOutputTabs';
import { LayoutWireframePreview } from './components/LayoutWireframePreview';
import { BrandKitModal } from './components/BrandKitModal';
import { PresetManagerModal } from './components/PresetManagerModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import {
  BrandStyleConfig,
  GeneratedPromptResult,
  PresetTemplate,
  EngineSelection,
  ThemeMode,
  AppColorsConfig,
  ImageEngineId,
  EnginePromptData,
  PresetSelectionPayload,
} from './types';
import {
  DEFAULT_BRAND_STYLE,
  DEFAULT_APP_COLORS,
  APP_VERSION,
  getActiveSocialAccounts,
  normalizeBrandStyle,
  INFOGRAPHIC_CATEGORIES,
} from './data/presets';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const IS_STATIC_MODE = import.meta.env.VITE_STATIC_MODE === 'true' && !API_BASE_URL;

// Ensure clean defaults on fresh install and update stored app version marker
function ensureVersionSetup() {
  try {
    const storedVer = localStorage.getItem('infographic_app_version');
    if (!storedVer) {
      localStorage.setItem('infographic_theme_mode', 'system');
      localStorage.setItem('infographic_brand_style', JSON.stringify(DEFAULT_BRAND_STYLE));
    }
    if (storedVer !== APP_VERSION) {
      localStorage.setItem('infographic_app_version', APP_VERSION);
    }
  } catch {}
}
ensureVersionSetup();

function buildSpanishFallbackEngines(
  topic: string,
  brandStyle: BrandStyleConfig,
  aspectRatio: string,
  additionalElements: string
): Record<ImageEngineId, EnginePromptData> {
  const palette = brandStyle.colors.length > 0 ? brandStyle.colors.join(', ') : 'paleta moderna armónica para infografías';
  const styleDesc = brandStyle.visualStyle || 'infografía vectorial moderna y limpia';
  const typoDesc = brandStyle.typography || 'tipografía sans-serif moderna y legible';
  const toneDesc = brandStyle.tone || 'profesional y claro';
  const elementsPart = additionalElements ? ` Incorporando elementos visuales: ${additionalElements}.` : '';
  const signaturePart = brandStyle.signatureText
    ? ` Firma de autor "${brandStyle.signatureText}" con estilo ${brandStyle.signatureFont || 'script limpio'} en la esquina inferior.`
    : '';
  const socialAccounts = getActiveSocialAccounts(brandStyle);
  const socialPart =
    socialAccounts.length === 1
      ? ` Insignia en pie de página con icono de ${socialAccounts[0].platform} y cuenta "${socialAccounts[0].handle}".`
      : socialAccounts.length > 1
        ? ` Insignias en pie de página con iconos y cuentas de redes sociales: ${socialAccounts
            .map((acc) => `${acc.platform} ("${acc.handle}")`)
            .join(', ')}.`
        : '';
  const extraContext = `${elementsPart}${signaturePart}${socialPart}`;

  return {
    generic: {
      prompt: `Infografía profesional limpia sobre ${topic}. Estilo visual: ${styleDesc}. Paleta de colores: ${palette}. Tipografía: ${typoDesc}. Jerarquía estructurada, iconos visuales claros, espacios en blanco equilibrados, tono ${toneDesc}, composición ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Alta Resolución, Composición Vectorial Limpia`,
    },
    midjourney: {
      prompt: `Infografía profesional de alta gama sobre ${topic}, estilo visual: ${styleDesc}, paleta de colores: ${palette}, tipografía: ${typoDesc}, maquetación corporativa limpia, visualización de datos en alta resolución${extraContext} --ar ${aspectRatio} --v 6.1 --style raw`,
      parameters: `--ar ${aspectRatio} --v 6.1 --style raw --stylize 250`,
    },
    dalle3: {
      prompt: `Diseño de infografía vectorial detallado y limpio explicando ${topic} en formato ${aspectRatio}. Con estilo ${styleDesc} y esquema de colores [${palette}]. Tipografía clara (${typoDesc}), secciones bien estructuradas, diseño profesional sin texto desordenado.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Calidad: HD`,
    },
    flux: {
      prompt: `Infografía editorial nítida ilustrando ${topic} en formato ${aspectRatio}. ${styleDesc}, encabezados legibles usando ${typoDesc}, colores armónicos ${palette}, diseño gráfico ultra limpio.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Guidance: 3.5, Steps: 28`,
    },
    stableDiffusion: {
      prompt: `diseño de infografía, ${topic}, ${styleDesc}, paleta de colores ${palette}, ${additionalElements ? `${additionalElements}, ` : ''}arte vectorial, líneas nítidas, presentación profesional, resolución 8k`,
      negativePrompt: 'borroso, texto distorsionado, ilegible, feo, baja calidad, desordenado, amateur',
      parameters: `Relación de aspecto: ${aspectRatio}, Steps: 30, CFG: 7.5, Sampler: DPM++ 2M Karras`,
    },
    imagen3: {
      prompt: `Infografía profesional estructurada ilustrando ${topic} en relación ${aspectRatio} con estilo ${styleDesc}, colores de marca vibrantes (${palette}), flujo de datos limpio e iconos.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Alto Detalle`,
    },
    ideogram: {
      prompt: `Infografía de diseño gráfico sobre "${topic}" con tipografía de título audaz y legible (${typoDesc}), ${styleDesc}, colores de marca ${palette}, secciones estructuradas limpias, encuadre ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Estilo: Design, Magic Prompt: Auto`,
    },
    recraft: {
      prompt: `Infografía vectorial de marca para ${topic}, iconos minimalistas unificados, formas planas limpias, ${styleDesc}, paleta estricta ${palette}, maquetación ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Estilo: Vector Illustration`,
    },
    firefly: {
      prompt: `Infografía vectorial corporativa para ${topic}, diseño comercial limpio, ${styleDesc}, tipografía precisa y paleta (${palette}), proporción ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Arte Vectorial, Uso Comercial`,
    },
    leonardo: {
      prompt: `Infografía gráfica de alto contraste visualizando ${topic}, ${styleDesc}, estructura nítida, ${palette}, iconos UI modernos y limpios, marco ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Modelo: Leonardo Phoenix, Contraste: Alto`,
    },
    playground: {
      prompt: `Infografía de diseño gráfico editorial para ${topic}, jerarquía visual audaz, ${styleDesc}, colores ${palette}, acabado estético nítido, composición ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Estética: Graphic Design, CFG: 6`,
    },
  };
}

function buildEnglishFallbackTranslation(result: GeneratedPromptResult): {
  title: string;
  coreConcept: string;
  engines: Record<ImageEngineId, EnginePromptData>;
} {
  const { topic, brandStyle, aspectRatio, additionalElements } = result;
  const palette = brandStyle.colors.length > 0 ? brandStyle.colors.join(', ') : 'harmonious modern infographic palette';
  const styleDesc = brandStyle.visualStyle || 'Clean modern vector infographic';
  const typoDesc = brandStyle.typography || 'clean modern sans-serif typography';
  const toneDesc = brandStyle.tone || 'professional and clear';
  const elementsPart = additionalElements ? ` Incorporating visual elements: ${additionalElements}.` : '';
  const signaturePart = brandStyle.signatureText
    ? ` Author signature "${brandStyle.signatureText}" in ${brandStyle.signatureFont || 'clean script'} at bottom corner.`
    : '';
  const socialAccounts = getActiveSocialAccounts(brandStyle);
  const socialPart =
    socialAccounts.length === 1
      ? ` Footer social badge with ${socialAccounts[0].platform} icon and handle "${socialAccounts[0].handle}".`
      : socialAccounts.length > 1
        ? ` Footer social badges with icons and handles: ${socialAccounts
            .map((acc) => `${acc.platform} ("${acc.handle}")`)
            .join(', ')}.`
        : '';
  const extraContext = `${elementsPart}${signaturePart}${socialPart}`;

  return {
    title: result.title || topic,
    coreConcept: `Professional infographic layout about ${topic}`,
    engines: {
      generic: {
        prompt: `Clean professional infographic about ${topic}. Visual style: ${styleDesc}. Color palette: ${palette}. Typography: ${typoDesc}. Structured hierarchy, clear visual icons, balanced whitespace, ${toneDesc} tone, ${aspectRatio} composition.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, High Resolution, Clean Vector Composition`,
      },
      midjourney: {
        prompt: `High-end professional infographic about ${topic}, visual style: ${styleDesc}, color palette: ${palette}, typography: ${typoDesc}, clean corporate layout, high resolution data visualization${extraContext} --ar ${aspectRatio} --v 6.1 --style raw`,
        parameters: `--ar ${aspectRatio} --v 6.1 --style raw --stylize 250`,
      },
      dalle3: {
        prompt: `A detailed, clean vector infographic design explaining ${topic} in ${aspectRatio} aspect ratio. Styled as ${styleDesc} with color scheme [${palette}]. Clear typography (${typoDesc}), highly structured sections, professional layout, no messy text.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, Quality: HD`,
      },
      flux: {
        prompt: `Crisp editorial infographic illustrating ${topic} formatted in ${aspectRatio}. ${styleDesc}, exact legible section headers using ${typoDesc}, harmonious colors ${palette}, ultra-clean graphic design.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, Guidance: 3.5, Steps: 28`,
      },
      stableDiffusion: {
        prompt: `infographic design, ${topic}, ${styleDesc}, color palette ${palette}, ${additionalElements ? `${additionalElements}, ` : ''}vector art, crisp lines, professional presentation, 8k resolution`,
        negativePrompt: 'blurry, distorted text, gibberish, ugly, low quality, messy, amateur',
        parameters: `Aspect Ratio: ${aspectRatio}, Steps: 30, CFG: 7.5, Sampler: DPM++ 2M Karras`,
      },
      imagen3: {
        prompt: `Structured professional infographic illustrating ${topic} in ${aspectRatio} layout with ${styleDesc} style, vibrant brand colors (${palette}), clean data flow and icons.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, High Detail`,
      },
      ideogram: {
        prompt: `Graphic design infographic about "${topic}" with bold legible title typography (${typoDesc}), ${styleDesc}, brand colors ${palette}, clean structured sections, ${aspectRatio} framing.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, Style: Design, Magic Prompt: Auto`,
      },
      recraft: {
        prompt: `Vector brand infographic for ${topic}, unified minimalist icons, flat clean shapes, ${styleDesc}, strict color palette ${palette}, ${aspectRatio} layout.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, Style: Vector Illustration`,
      },
      firefly: {
        prompt: `Corporate vector infographic for ${topic}, clean commercial layout, ${styleDesc}, precise typography and color scheme (${palette}), ${aspectRatio} ratio.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, Vector Art, Commercial License`,
      },
      leonardo: {
        prompt: `High-contrast graphic infographic visualizing ${topic}, ${styleDesc}, sharp structure, ${palette}, clean modern UI icons, ${aspectRatio} frame.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, Model: Leonardo Phoenix, Contrast: High`,
      },
      playground: {
        prompt: `Editorial graphic design infographic for ${topic}, bold visual hierarchy, ${styleDesc}, colors ${palette}, crisp aesthetic polish, ${aspectRatio} composition.${extraContext}`,
        parameters: `Aspect Ratio: ${aspectRatio}, Aesthetic: Graphic Design, CFG: 6`,
      },
    },
  };
}

export default function App() {
  // Theme mode state: system by default
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('infographic_theme_mode');
      if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
      return 'system';
    } catch {
      return 'system';
    }
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, []);

  const darkMode = themeMode === 'system' ? systemPrefersDark : themeMode === 'dark';

  useEffect(() => {
    try {
      localStorage.setItem('infographic_theme_mode', themeMode);
    } catch {}
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode, darkMode]);

  // Customizable App UI Colors
  const [appColors, setAppColors] = useState<AppColorsConfig>(() => {
    try {
      const saved = localStorage.getItem('infographic_app_colors');
      return saved ? JSON.parse(saved) : DEFAULT_APP_COLORS;
    } catch {
      return DEFAULT_APP_COLORS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('infographic_app_colors', JSON.stringify(appColors));
    } catch {}
    document.documentElement.style.setProperty('--app-primary', appColors.primary);
    document.documentElement.style.setProperty('--app-secondary', appColors.secondary);
  }, [appColors]);

  // Brand Style state (clean by default)
  const [brandStyle, setBrandStyle] = useState<BrandStyleConfig>(() => {
    try {
      const saved = localStorage.getItem('infographic_brand_style');
      return saved ? normalizeBrandStyle(JSON.parse(saved)) : DEFAULT_BRAND_STYLE;
    } catch {
      return DEFAULT_BRAND_STYLE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('infographic_brand_style', JSON.stringify(brandStyle));
    } catch {}
  }, [brandStyle]);

  // History state
  const [history, setHistory] = useState<GeneratedPromptResult[]>(() => {
    try {
      const saved = localStorage.getItem('infographic_prompt_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('infographic_prompt_history', JSON.stringify(history));
    } catch {}
  }, [history]);

  // Current Result state starts clean (null) by default
  const [currentResult, setCurrentResult] = useState<GeneratedPromptResult | null>(null);

  // Controlled form state so presets save and restore ALL selected variables
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('');
  const [customInstructions, setCustomInstructions] = useState('');
  const [additionalElements, setAdditionalElements] = useState('');
  const [aspectRatio, setAspectRatio] = useState(() => brandStyle.aspectRatio || '');
  const [selectedEngine, setSelectedEngine] = useState<EngineSelection>('all');

  const [isLoading, setIsLoading] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals state
  const [isBrandKitOpen, setIsBrandKitOpen] = useState(false);
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Generate Prompt handler (generates in Spanish)
  const handleGenerate = async (
    topic: string,
    category: string,
    customInstructions: string,
    aspectRatio: string,
    selectedEngine: EngineSelection,
    additionalElements: string
  ) => {
    setIsLoading(true);
    setErrorMsg(null);

    const activeBrandStyle: BrandStyleConfig = {
      ...brandStyle,
      aspectRatio,
    };

    try {
      if (IS_STATIC_MODE) {
        throw new Error('Static deployment mode');
      }
      const res = await fetch(`${API_BASE_URL}/api/generate-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          category,
          aspectRatio,
          selectedEngine,
          additionalElements,
          brandStyle: activeBrandStyle,
          customInstructions,
          language: 'es'
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Server error generating prompt');
      }

      const jsonResult = await res.json();
      const fallbackEngines = buildSpanishFallbackEngines(topic, activeBrandStyle, aspectRatio, additionalElements);

      const newResult: GeneratedPromptResult = {
        id: 'inf-prompt-' + Date.now(),
        timestamp: Date.now(),
        topic,
        category,
        additionalElements,
        aspectRatio,
        selectedEngine,
        brandStyle: activeBrandStyle,
        title: jsonResult.title || topic,
        coreConcept: jsonResult.coreConcept || 'Diseño profesional de infografía',
        engines: {
          ...fallbackEngines,
          ...(jsonResult.engines || {}),
        },
        outputLanguage: 'es',
        layoutBlueprint: jsonResult.layoutBlueprint || {
          sections: ['Encabezado y Resumen', 'Métrica Clave 1', 'Métrica Clave 2', 'Flujo de Proceso', 'Conclusión'],
          colorPaletteSuggestions: activeBrandStyle.colors,
          typographyRecommendation: activeBrandStyle.typography
        },
        tags: [category.split(' ')[0], activeBrandStyle.styleName || 'Clean'],
        isFavorite: false
      };

      setCurrentResult(newResult);
      setHistory(prev => [newResult, ...prev]);
    } catch (err: any) {
      if (!IS_STATIC_MODE) {
        console.warn('Backend API error or offline mode fallback:', err);
      }
      const fallbackResult: GeneratedPromptResult = {
        id: 'inf-prompt-' + Date.now(),
        timestamp: Date.now(),
        topic,
        category,
        additionalElements,
        aspectRatio,
        selectedEngine,
        brandStyle: activeBrandStyle,
        title: topic.slice(0, 50),
        coreConcept: `Diseño profesional de infografía sobre ${topic}`,
        engines: buildSpanishFallbackEngines(topic, activeBrandStyle, aspectRatio, additionalElements),
        outputLanguage: 'es',
        layoutBlueprint: {
          sections: ['Encabezado y Resumen', 'Métrica Clave 1', 'Métrica Clave 2', 'Flujo Paso a Paso', 'Conclusión'],
          colorPaletteSuggestions: activeBrandStyle.colors,
          typographyRecommendation: activeBrandStyle.typography
        },
        tags: [category.split(' ')[0], activeBrandStyle.styleName || 'Clean'],
        isFavorite: false
      };

      setCurrentResult(fallbackResult);
      setHistory(prev => [fallbackResult, ...prev]);
    } finally {
      setIsLoading(false);
    }
  };

  // Manual Translation from Spanish to English
  const handleTranslateToEnglish = async () => {
    if (!currentResult) return;

    // If already translated previously, just toggle to 'en'
    if (currentResult.translatedEngines) {
      const updated = { ...currentResult, outputLanguage: 'en' as const };
      setCurrentResult(updated);
      setHistory(prev => prev.map(item => item.id === updated.id ? updated : item));
      return;
    }

    setIsTranslating(true);
    try {
      if (IS_STATIC_MODE) {
        throw new Error('Static deployment mode');
      }
      const res = await fetch(`${API_BASE_URL}/api/translate-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentResult.title,
          coreConcept: currentResult.coreConcept,
          engines: currentResult.engines,
        }),
      });

      if (!res.ok) {
        throw new Error('Translation API error');
      }

      const translatedJson = await res.json();
      const updated: GeneratedPromptResult = {
        ...currentResult,
        outputLanguage: 'en',
        translatedTitle: translatedJson.title || currentResult.title,
        translatedCoreConcept: translatedJson.coreConcept || currentResult.coreConcept,
        translatedEngines: translatedJson.engines || currentResult.engines,
      };

      setCurrentResult(updated);
      setHistory(prev => prev.map(item => item.id === updated.id ? updated : item));
    } catch (err) {
      if (!IS_STATIC_MODE) {
        console.warn('Translation fallback:', err);
      }
      const fallbackEn = buildEnglishFallbackTranslation(currentResult);
      const updated: GeneratedPromptResult = {
        ...currentResult,
        outputLanguage: 'en',
        translatedTitle: fallbackEn.title,
        translatedCoreConcept: fallbackEn.coreConcept,
        translatedEngines: fallbackEn.engines,
      };
      setCurrentResult(updated);
      setHistory(prev => prev.map(item => item.id === updated.id ? updated : item));
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSetOutputLanguage = (lang: 'es' | 'en') => {
    if (!currentResult) return;
    if (lang === 'en' && !currentResult.translatedEngines) {
      handleTranslateToEnglish();
      return;
    }
    const updated: GeneratedPromptResult = { ...currentResult, outputLanguage: lang };
    setCurrentResult(updated);
    setHistory(prev => prev.map(item => item.id === updated.id ? updated : item));
  };

  const handleSelectPreset = (preset: PresetTemplate | PresetSelectionPayload) => {
    const isCustom = 'isCustomPreset' in preset && Boolean(preset.isCustomPreset);
    const nextBrandStyle = isCustom
      ? normalizeBrandStyle(preset.brandStyle)
      : normalizeBrandStyle({
          ...brandStyle,
          ...preset.brandStyle,
        });

    setBrandStyle(nextBrandStyle);
    setAspectRatio(nextBrandStyle.aspectRatio || '');
    setTopic(preset.sampleTopic || '');
    if (preset.category && INFOGRAPHIC_CATEGORIES.includes(preset.category)) {
      setCategory(preset.category);
    } else if (isCustom) {
      setCategory(preset.category || '');
    }
    setAdditionalElements(preset.sampleElements || '');

    if (isCustom) {
      setCustomInstructions(('customInstructions' in preset && preset.customInstructions) || '');
      setSelectedEngine(('selectedEngine' in preset && preset.selectedEngine) || 'all');
    }
  };

  const handleToggleFavorite = (id: string) => {
    setHistory(prev => prev.map(item => item.id === id ? { ...item, isFavorite: !item.isFavorite } : item));
    if (currentResult && currentResult.id === id) {
      setCurrentResult(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentResult && currentResult.id === id) {
      setCurrentResult(null);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear your generation history?')) {
      setHistory([]);
      setCurrentResult(null);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Navigation */}
      <Navbar
        darkMode={darkMode}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        appColors={appColors}
        setAppColors={setAppColors}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenPresets={() => setIsPresetsOpen(true)}
        onOpenBrandKit={() => setIsBrandKitOpen(true)}
        historyCount={history.length}
      />

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Error Notification if any */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="font-bold">×</button>
          </div>
        )}

        {/* Input Form Section */}
        <PromptInputSection
          onGenerate={handleGenerate}
          isLoading={isLoading}
          brandStyle={brandStyle}
          setBrandStyle={setBrandStyle}
          darkMode={darkMode}
          appColors={appColors}
          topic={topic}
          setTopic={setTopic}
          category={category}
          setCategory={setCategory}
          customInstructions={customInstructions}
          setCustomInstructions={setCustomInstructions}
          additionalElements={additionalElements}
          setAdditionalElements={setAdditionalElements}
          aspectRatio={aspectRatio}
          setAspectRatio={setAspectRatio}
          selectedEngine={selectedEngine}
          setSelectedEngine={setSelectedEngine}
        />

        {/* Outputs Grid: Multi-Engine Tabs & Wireframe Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left / Main Column: Multi-Engine Prompt Tabs */}
          <div className="lg:col-span-7 space-y-6">
            <EngineOutputTabs
              result={currentResult}
              darkMode={darkMode}
              appColors={appColors}
              onTranslateToEnglish={handleTranslateToEnglish}
              onSetOutputLanguage={handleSetOutputLanguage}
              isTranslating={isTranslating}
            />
          </div>

          {/* Right Column: Visual Wireframe Blueprint Preview */}
          <div className="lg:col-span-5 space-y-6">
            <LayoutWireframePreview
              result={currentResult}
              darkMode={darkMode}
              appColors={appColors}
            />
          </div>

        </div>

      </main>

      {/* Modals & Drawers */}
      <BrandKitModal
        isOpen={isBrandKitOpen}
        onClose={() => setIsBrandKitOpen(false)}
        brandStyle={brandStyle}
        setBrandStyle={setBrandStyle}
        darkMode={darkMode}
        appColors={appColors}
      />

      <PresetManagerModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelectPreset={handleSelectPreset}
        currentBrandStyle={brandStyle}
        currentFormSettings={{
          topic,
          category,
          customInstructions,
          additionalElements,
          aspectRatio,
          selectedEngine,
        }}
        darkMode={darkMode}
        appColors={appColors}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistoryItem={(item) => setCurrentResult(item)}
        onDeleteHistoryItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
        onToggleFavorite={handleToggleFavorite}
        darkMode={darkMode}
      />

    </div>
  );
}
