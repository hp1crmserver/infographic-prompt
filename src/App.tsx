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
  SlidePromptResult,
} from './types';
import {
  DEFAULT_BRAND_STYLE,
  DEFAULT_APP_COLORS,
  APP_VERSION,
  getActiveSocialAccounts,
  normalizeBrandStyle,
  INFOGRAPHIC_CATEGORIES,
  hasNoPeopleDirective,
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

interface SlidePlanItem {
  slideNumber: number;
  title: string;
  focus: string;
  layoutSections: string[];
}

const SLIDE_STAGES: Array<{ title: string; focus: string; sections: string[] }> = [
  { title: 'Portada y Panorama General', focus: 'Introducción visual impactante, título principal y contexto clave del tema.', sections: ['Título Principal', 'Contexto / Gancho', 'Resumen Visual'] },
  { title: 'Problema u Oportunidad', focus: 'Factores clave, desafíos principales o punto de partida que justifican el tema.', sections: ['Situación Actual', 'Reto Clave', 'Impacto'] },
  { title: 'Datos y Métricas Principales', focus: 'Indicadores, porcentajes, tendencias y cifras destacadas en tarjetas visuales.', sections: ['KPI Destacado 1', 'KPI Destacado 2', 'Comparativa'] },
  { title: 'Pilares o Ejes Fundamentales', focus: 'Desglose estructurado de los componentes o conceptos centrales.', sections: ['Pilar 1', 'Pilar 2', 'Pilar 3'] },
  { title: 'Proceso Paso a Paso', focus: 'Secuencia lógica o línea de tiempo con etapas claras y conectores.', sections: ['Paso 1', 'Paso 2', 'Paso 3'] },
  { title: 'Comparativa o Matriz Clave', focus: 'Contrastes, ventajas vs. retos o evolución antes y después.', sections: ['Opción A / Antes', 'Opción B / Después', 'Clave Diferencial'] },
  { title: 'Casos de Uso y Ejemplos', focus: 'Aplicaciones prácticas y escenarios reales de implementación.', sections: ['Ejemplo 1', 'Ejemplo 2', 'Resultado Esperado'] },
  { title: 'Estrategia y Recomendaciones', focus: 'Buenas prácticas, consejos accionables y errores que evitar.', sections: ['Acción Clave', 'Buena Práctica', 'Evitar'] },
  { title: 'Proyección y Tendencias', focus: 'Visión futura, oportunidades emergentes y métricas de seguimiento.', sections: ['Tendencia Actual', 'Escenario Futuro', 'Indicador'] },
  { title: 'Conclusión y Llamada a la Acción', focus: 'Síntesis final, aprendizajes clave y cierre con marca y redes.', sections: ['Resumen Final', 'Aprendizaje Clave', 'Siguiente Paso'] },
];

function buildSlidePlan(topic: string, count: number): SlidePlanItem[] {
  const safeCount = Math.min(10, Math.max(1, Math.round(count || 1)));
  if (safeCount === 1) {
    return [
      {
        slideNumber: 1,
        title: topic.slice(0, 60),
        focus: topic,
        layoutSections: ['Encabezado y Resumen', 'Métrica Clave 1', 'Métrica Clave 2', 'Flujo Paso a Paso', 'Conclusión'],
      },
    ];
  }

  // Split user input cleanly if provided as lines/bullets/sentences
  const rawChunks = topic
    .split(/\n+|(?:\s*•\s*)|(?:\s*\d+[.)]\s+)/)
    .map(s => s.trim())
    .filter(s => s.length > 3);

  const sentenceChunks =
    rawChunks.length >= 2
      ? rawChunks
      : topic
          .split(/(?<=[.!?])\s+|;\s+/)
          .map(s => s.trim())
          .filter(s => s.length > 5);

  const segments = sentenceChunks.length >= 2 ? sentenceChunks : [];

  return Array.from({ length: safeCount }, (_, idx) => {
    const stage =
      idx === 0
        ? SLIDE_STAGES[0]
        : idx === safeCount - 1
          ? SLIDE_STAGES[SLIDE_STAGES.length - 1]
          : SLIDE_STAGES[1 + ((idx - 1) % (SLIDE_STAGES.length - 2))];

    let chunkText = '';
    if (segments.length > 0) {
      const start = Math.floor((idx * segments.length) / safeCount);
      const end = Math.max(start + 1, Math.floor(((idx + 1) * segments.length) / safeCount));
      chunkText = segments.slice(start, end).join(' · ');
    }

    const shortTopic = topic.slice(0, 48).trim();
    return {
      slideNumber: idx + 1,
      title: `Slide ${idx + 1}: ${stage.title}`,
      focus: chunkText
        ? `${chunkText} (Contexto general: ${shortTopic}${topic.length > 48 ? '…' : ''})`
        : `${stage.focus} Enfocado en: ${topic}`,
      layoutSections: stage.sections,
    };
  });
}

function buildSpanishFallbackEngines(
  topic: string,
  brandStyle: BrandStyleConfig,
  aspectRatio: string,
  additionalElements: string,
  slideCtx?: { slideNumber: number; totalSlides: number; slideTitle: string; slideFocus: string }
): Record<ImageEngineId, EnginePromptData> {
  const palette = brandStyle.colors.length > 0 ? brandStyle.colors.join(', ') : 'paleta moderna armónica para infografías';
  const styleDesc = brandStyle.visualStyle || 'infografía vectorial moderna y limpia';
  const typoDesc = brandStyle.typography || 'tipografía sans-serif moderna y legible';
  const toneDesc = brandStyle.tone || 'profesional y claro';
  const noPeople = hasNoPeopleDirective(additionalElements);
  const elementsPart = additionalElements ? ` Incorporando elementos visuales: ${additionalElements}.` : '';
  const noPeopleClause = noPeople
    ? ' REGLA ESTRICTA: Sin personas, sin figuras humanas, sin rostros ni personajes; usar únicamente iconos, gráficos, diagramas y objetos abstractos.'
    : '';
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
  const slideContinuity =
    slideCtx && slideCtx.totalSlides > 1
      ? ` Indicador discreto de serie "Slide ${slideCtx.slideNumber}/${slideCtx.totalSlides}" manteniendo exacta coherencia visual, retícula y estilo con el resto de la presentación.`
      : '';
  const subjectText =
    slideCtx && slideCtx.totalSlides > 1
      ? `${slideCtx.slideTitle} — ${slideCtx.slideFocus}`
      : topic;
  const extraContext = `${slideContinuity}${elementsPart}${noPeopleClause}${signaturePart}${socialPart}`;

  return {
    generic: {
      prompt: `Infografía profesional limpia sobre ${subjectText}. Estilo visual: ${styleDesc}. Paleta de colores: ${palette}. Tipografía: ${typoDesc}. Jerarquía estructurada, iconos visuales claros, espacios en blanco equilibrados, tono ${toneDesc}, composición ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Alta Resolución, Composición Vectorial Limpia${slideCtx && slideCtx.totalSlides > 1 ? `, Slide ${slideCtx.slideNumber}/${slideCtx.totalSlides}` : ''}`,
    },
    midjourney: {
      prompt: `Infografía profesional de alta gama sobre ${subjectText}, estilo visual: ${styleDesc}, paleta de colores: ${palette}, tipografía: ${typoDesc}, maquetación corporativa limpia, visualización de datos en alta resolución${extraContext}${noPeople ? ' --no people humans faces characters silhouettes' : ''} --ar ${aspectRatio} --v 6.1 --style raw`,
      parameters: `--ar ${aspectRatio} --v 6.1 --style raw --stylize 250${noPeople ? ' --no people humans faces' : ''}`,
    },
    dalle3: {
      prompt: `Diseño de infografía vectorial detallado y limpio explicando ${subjectText} en formato ${aspectRatio}. Con estilo ${styleDesc} y esquema de colores [${palette}]. Tipografía clara (${typoDesc}), secciones bien estructuradas, diseño profesional sin texto desordenado.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Calidad: HD`,
    },
    flux: {
      prompt: `Infografía editorial nítida ilustrando ${subjectText} en formato ${aspectRatio}. ${styleDesc}, encabezados legibles usando ${typoDesc}, colores armónicos ${palette}, diseño gráfico ultra limpio.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Guidance: 3.5, Steps: 28`,
    },
    stableDiffusion: {
      prompt: `diseño de infografía, ${subjectText}, ${styleDesc}, paleta de colores ${palette}, ${additionalElements ? `${additionalElements}, ` : ''}arte vectorial, líneas nítidas, presentación profesional, resolución 8k`,
      negativePrompt: `borroso, texto distorsionado, ilegible, feo, baja calidad, desordenado, amateur${noPeople ? ', personas, figuras humanas, rostros, siluetas humanas, personajes, manos' : ''}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Steps: 30, CFG: 7.5, Sampler: DPM++ 2M Karras`,
    },
    imagen3: {
      prompt: `Infografía profesional estructurada ilustrando ${subjectText} en relación ${aspectRatio} con estilo ${styleDesc}, colores de marca vibrantes (${palette}), flujo de datos limpio e iconos.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Alto Detalle`,
    },
    ideogram: {
      prompt: `Infografía de diseño gráfico sobre "${slideCtx && slideCtx.totalSlides > 1 ? slideCtx.slideTitle : topic}" enfocada en ${slideCtx && slideCtx.totalSlides > 1 ? slideCtx.slideFocus : topic}, con tipografía de título audaz y legible (${typoDesc}), ${styleDesc}, colores de marca ${palette}, secciones estructuradas limpias, encuadre ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Estilo: Design, Magic Prompt: Auto`,
    },
    recraft: {
      prompt: `Infografía vectorial de marca para ${subjectText}, iconos minimalistas unificados, formas planas limpias, ${styleDesc}, paleta estricta ${palette}, maquetación ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Estilo: Vector Illustration`,
    },
    firefly: {
      prompt: `Infografía vectorial corporativa para ${subjectText}, diseño comercial limpio, ${styleDesc}, tipografía precisa y paleta (${palette}), proporción ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Arte Vectorial, Uso Comercial`,
    },
    leonardo: {
      prompt: `Infografía gráfica de alto contraste visualizando ${subjectText}, ${styleDesc}, estructura nítida, ${palette}, iconos UI modernos y limpios, marco ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Modelo: Leonardo Phoenix, Contraste: Alto`,
    },
    playground: {
      prompt: `Infografía de diseño gráfico editorial para ${subjectText}, jerarquía visual audaz, ${styleDesc}, colores ${palette}, acabado estético nítido, composición ${aspectRatio}.${extraContext}`,
      parameters: `Relación de aspecto: ${aspectRatio}, Estética: Graphic Design, CFG: 6`,
    },
  };
}

function buildEnglishEngines(
  subjectText: string,
  titleLabel: string,
  brandStyle: BrandStyleConfig,
  aspectRatio: string,
  additionalElements: string | undefined,
  slideCtx?: { slideNumber: number; totalSlides: number }
): Record<ImageEngineId, EnginePromptData> {
  const palette = brandStyle.colors.length > 0 ? brandStyle.colors.join(', ') : 'harmonious modern infographic palette';
  const styleDesc = brandStyle.visualStyle || 'Clean modern vector infographic';
  const typoDesc = brandStyle.typography || 'clean modern sans-serif typography';
  const toneDesc = brandStyle.tone || 'professional and clear';
  const noPeople = hasNoPeopleDirective(additionalElements);
  const elementsPart = additionalElements ? ` Incorporating visual elements: ${additionalElements}.` : '';
  const noPeopleClause = noPeople
    ? ' STRICT RULE: No people, no human figures, no faces, no characters; use only icons, charts, diagrams, and abstract objects.'
    : '';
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
  const slideContinuity =
    slideCtx && slideCtx.totalSlides > 1
      ? ` Subtle series indicator "Slide ${slideCtx.slideNumber}/${slideCtx.totalSlides}" keeping identical visual identity, grid, and brand styling across the deck.`
      : '';
  const extraContext = `${slideContinuity}${elementsPart}${noPeopleClause}${signaturePart}${socialPart}`;

  return {
    generic: {
      prompt: `Clean professional infographic about ${subjectText}. Visual style: ${styleDesc}. Color palette: ${palette}. Typography: ${typoDesc}. Structured hierarchy, clear visual icons, balanced whitespace, ${toneDesc} tone, ${aspectRatio} composition.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, High Resolution, Clean Vector Composition${slideCtx && slideCtx.totalSlides > 1 ? `, Slide ${slideCtx.slideNumber}/${slideCtx.totalSlides}` : ''}`,
    },
    midjourney: {
      prompt: `High-end professional infographic about ${subjectText}, visual style: ${styleDesc}, color palette: ${palette}, typography: ${typoDesc}, clean corporate layout, high resolution data visualization${extraContext}${noPeople ? ' --no people humans faces characters silhouettes' : ''} --ar ${aspectRatio} --v 6.1 --style raw`,
      parameters: `--ar ${aspectRatio} --v 6.1 --style raw --stylize 250${noPeople ? ' --no people humans faces' : ''}`,
    },
    dalle3: {
      prompt: `A detailed, clean vector infographic design explaining ${subjectText} in ${aspectRatio} aspect ratio. Styled as ${styleDesc} with color scheme [${palette}]. Clear typography (${typoDesc}), highly structured sections, professional layout, no messy text.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Quality: HD`,
    },
    flux: {
      prompt: `Crisp editorial infographic illustrating ${subjectText} formatted in ${aspectRatio}. ${styleDesc}, exact legible section headers using ${typoDesc}, harmonious colors ${palette}, ultra-clean graphic design.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Guidance: 3.5, Steps: 28`,
    },
    stableDiffusion: {
      prompt: `infographic design, ${subjectText}, ${styleDesc}, color palette ${palette}, ${additionalElements ? `${additionalElements}, ` : ''}vector art, crisp lines, professional presentation, 8k resolution`,
      negativePrompt: `blurry, distorted text, gibberish, ugly, low quality, messy, amateur${noPeople ? ', people, humans, human figures, faces, silhouettes, characters, hands' : ''}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Steps: 30, CFG: 7.5, Sampler: DPM++ 2M Karras`,
    },
    imagen3: {
      prompt: `Structured professional infographic illustrating ${subjectText} in ${aspectRatio} layout with ${styleDesc} style, vibrant brand colors (${palette}), clean data flow and icons.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, High Detail`,
    },
    ideogram: {
      prompt: `Graphic design infographic about "${titleLabel}" focused on ${subjectText}, bold legible title typography (${typoDesc}), ${styleDesc}, brand colors ${palette}, clean structured sections, ${aspectRatio} framing.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Style: Design, Magic Prompt: Auto`,
    },
    recraft: {
      prompt: `Vector brand infographic for ${subjectText}, unified minimalist icons, flat clean shapes, ${styleDesc}, strict color palette ${palette}, ${aspectRatio} layout.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Style: Vector Illustration`,
    },
    firefly: {
      prompt: `Corporate vector infographic for ${subjectText}, clean commercial layout, ${styleDesc}, precise typography and color scheme (${palette}), ${aspectRatio} ratio.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Vector Art, Commercial License`,
    },
    leonardo: {
      prompt: `High-contrast graphic infographic visualizing ${subjectText}, ${styleDesc}, sharp structure, ${palette}, clean modern UI icons, ${aspectRatio} frame.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Model: Leonardo Phoenix, Contrast: High`,
    },
    playground: {
      prompt: `Editorial graphic design infographic for ${subjectText}, bold visual hierarchy, ${styleDesc}, colors ${palette}, crisp aesthetic polish, ${aspectRatio} composition.${extraContext}`,
      parameters: `Aspect Ratio: ${aspectRatio}, Aesthetic: Graphic Design, CFG: 6`,
    },
  };
}

function buildEnglishFallbackTranslation(result: GeneratedPromptResult): {
  title: string;
  coreConcept: string;
  engines: Record<ImageEngineId, EnginePromptData>;
  slides?: SlidePromptResult[];
} {
  const { topic, brandStyle, aspectRatio, additionalElements, slides } = result;
  const totalSlides = slides?.length || 1;
  const translatedSlides =
    slides && slides.length > 1
      ? slides.map((s) => ({
          ...s,
          translatedTitle: s.title,
          translatedFocus: s.focus,
          translatedEngines: buildEnglishEngines(
            `${s.title} — ${s.focus}`,
            s.title,
            brandStyle,
            aspectRatio,
            additionalElements,
            { slideNumber: s.slideNumber, totalSlides }
          ),
        }))
      : undefined;

  return {
    title: result.title || topic,
    coreConcept: `Professional infographic layout about ${topic}`,
    engines: buildEnglishEngines(topic, result.title || topic, brandStyle, aspectRatio, additionalElements),
    slides: translatedSlides,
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

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    try {
      return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
        : false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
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
      const parsed = saved ? JSON.parse(saved) : null;
      if (parsed && typeof parsed.primary === 'string' && typeof parsed.secondary === 'string') {
        return { primary: parsed.primary, secondary: parsed.secondary };
      }
      return DEFAULT_APP_COLORS;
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
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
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
  const [slideCount, setSlideCount] = useState<number>(1);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);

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
    additionalElements: string,
    requestedSlideCount: number
  ) => {
    const safeSlideCount = Math.min(10, Math.max(1, Math.round(requestedSlideCount || 1)));
    setIsLoading(true);
    setErrorMsg(null);
    setActiveSlideIndex(0);

    const activeBrandStyle: BrandStyleConfig = {
      ...brandStyle,
      aspectRatio,
    };
    const slidePlan = buildSlidePlan(topic, safeSlideCount);

    const buildFallbackSlides = (): SlidePromptResult[] =>
      slidePlan.map((plan) => ({
        slideNumber: plan.slideNumber,
        title: plan.title,
        focus: plan.focus,
        layoutSections: plan.layoutSections,
        engines: buildSpanishFallbackEngines(topic, activeBrandStyle, aspectRatio, additionalElements, {
          slideNumber: plan.slideNumber,
          totalSlides: safeSlideCount,
          slideTitle: plan.title,
          slideFocus: plan.focus,
        }),
      }));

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
          slideCount: safeSlideCount,
          language: 'es'
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Server error generating prompt');
      }

      const jsonResult = await res.json();
      const fallbackEngines = buildSpanishFallbackEngines(topic, activeBrandStyle, aspectRatio, additionalElements);
      const fallbackSlides = buildFallbackSlides();

      const mergedSlides: SlidePromptResult[] | undefined =
        safeSlideCount > 1
          ? slidePlan.map((plan, idx) => {
              const serverSlide = Array.isArray(jsonResult.slides) ? jsonResult.slides[idx] : undefined;
              const slideTitle = serverSlide?.title || plan.title;
              const slideFocus = serverSlide?.focus || plan.focus;
              const slideFallbackEngines = buildSpanishFallbackEngines(
                topic,
                activeBrandStyle,
                aspectRatio,
                additionalElements,
                {
                  slideNumber: plan.slideNumber,
                  totalSlides: safeSlideCount,
                  slideTitle,
                  slideFocus,
                }
              );
              return {
                slideNumber: plan.slideNumber,
                title: slideTitle,
                focus: slideFocus,
                layoutSections:
                  Array.isArray(serverSlide?.layoutSections) && serverSlide.layoutSections.length > 0
                    ? serverSlide.layoutSections
                    : plan.layoutSections,
                engines: {
                  ...slideFallbackEngines,
                  ...(serverSlide?.engines || {}),
                },
              };
            })
          : undefined;

      const newResult: GeneratedPromptResult = {
        id: 'inf-prompt-' + Date.now(),
        timestamp: Date.now(),
        topic,
        category,
        additionalElements,
        aspectRatio,
        selectedEngine,
        slideCount: safeSlideCount,
        slides: mergedSlides || (safeSlideCount > 1 ? fallbackSlides : undefined),
        brandStyle: activeBrandStyle,
        title: jsonResult.title || topic,
        coreConcept: jsonResult.coreConcept || 'Diseño profesional de infografía',
        engines: {
          ...fallbackEngines,
          ...(jsonResult.engines || {}),
          ...(mergedSlides?.[0]?.engines || {}),
        },
        outputLanguage: 'es',
        layoutBlueprint: jsonResult.layoutBlueprint || {
          sections: slidePlan[0].layoutSections,
          colorPaletteSuggestions: activeBrandStyle.colors,
          typographyRecommendation: activeBrandStyle.typography
        },
        tags: [
          category.split(' ')[0],
          activeBrandStyle.styleName || 'Clean',
          ...(safeSlideCount > 1 ? [`${safeSlideCount} slides`] : []),
        ],
        isFavorite: false
      };

      setCurrentResult(newResult);
      setHistory(prev => [newResult, ...prev]);
    } catch (err: any) {
      if (!IS_STATIC_MODE) {
        console.warn('Backend API error or offline mode fallback:', err);
      }
      const fallbackSlides = safeSlideCount > 1 ? buildFallbackSlides() : undefined;
      const fallbackResult: GeneratedPromptResult = {
        id: 'inf-prompt-' + Date.now(),
        timestamp: Date.now(),
        topic,
        category,
        additionalElements,
        aspectRatio,
        selectedEngine,
        slideCount: safeSlideCount,
        slides: fallbackSlides,
        brandStyle: activeBrandStyle,
        title: safeSlideCount > 1 ? `${topic.slice(0, 44)} (${safeSlideCount} slides)` : topic.slice(0, 50),
        coreConcept:
          safeSlideCount > 1
            ? `Serie coherente de ${safeSlideCount} slides de infografía sobre ${topic}`
            : `Diseño profesional de infografía sobre ${topic}`,
        engines:
          fallbackSlides?.[0]?.engines ||
          buildSpanishFallbackEngines(topic, activeBrandStyle, aspectRatio, additionalElements),
        outputLanguage: 'es',
        layoutBlueprint: {
          sections: slidePlan[0].layoutSections,
          colorPaletteSuggestions: activeBrandStyle.colors,
          typographyRecommendation: activeBrandStyle.typography
        },
        tags: [
          category.split(' ')[0],
          activeBrandStyle.styleName || 'Clean',
          ...(safeSlideCount > 1 ? [`${safeSlideCount} slides`] : []),
        ],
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
          slides: currentResult.slides,
        }),
      });

      if (!res.ok) {
        throw new Error('Translation API error');
      }

      const translatedJson = await res.json();
      const mergedTranslatedSlides: SlidePromptResult[] | undefined =
        currentResult.slides && currentResult.slides.length > 1
          ? currentResult.slides.map((s, idx) => {
              const tSlide = Array.isArray(translatedJson.slides) ? translatedJson.slides[idx] : undefined;
              const fallbackEnSlide = buildEnglishEngines(
                `${tSlide?.title || s.title} — ${tSlide?.focus || s.focus}`,
                tSlide?.title || s.title,
                currentResult.brandStyle,
                currentResult.aspectRatio,
                currentResult.additionalElements,
                { slideNumber: s.slideNumber, totalSlides: currentResult.slides!.length }
              );
              return {
                ...s,
                translatedTitle: tSlide?.title || s.title,
                translatedFocus: tSlide?.focus || s.focus,
                translatedEngines: {
                  ...fallbackEnSlide,
                  ...(tSlide?.engines || {}),
                },
              };
            })
          : currentResult.slides;

      const updated: GeneratedPromptResult = {
        ...currentResult,
        outputLanguage: 'en',
        translatedTitle: translatedJson.title || currentResult.title,
        translatedCoreConcept: translatedJson.coreConcept || currentResult.coreConcept,
        translatedEngines: translatedJson.engines || currentResult.engines,
        slides: mergedTranslatedSlides,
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
        slides: fallbackEn.slides || currentResult.slides,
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
      setSlideCount(('slideCount' in preset && typeof preset.slideCount === 'number' && preset.slideCount >= 1) ? preset.slideCount : 1);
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
          slideCount={slideCount}
          setSlideCount={setSlideCount}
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
              activeSlideIndex={activeSlideIndex}
              setActiveSlideIndex={setActiveSlideIndex}
            />
          </div>

          {/* Right Column: Visual Wireframe Blueprint Preview */}
          <div className="lg:col-span-5 space-y-6">
            <LayoutWireframePreview
              result={currentResult}
              darkMode={darkMode}
              appColors={appColors}
              activeSlideIndex={activeSlideIndex}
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
          slideCount,
        }}
        darkMode={darkMode}
        appColors={appColors}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistoryItem={(item) => {
          setActiveSlideIndex(0);
          setCurrentResult(item);
        }}
        onDeleteHistoryItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
        onToggleFavorite={handleToggleFavorite}
        darkMode={darkMode}
      />

    </div>
  );
}
