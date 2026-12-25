import { PresetTemplate, BrandStyleConfig, AspectRatioOption, ImageEngineOption, AppColorsConfig, SocialPlatformId, SocialAccount } from '../types';

export const APP_VERSION = 'v2.1';

export const DEFAULT_APP_COLORS: AppColorsConfig = {
  primary: '#6366F1',   // Indigo
  secondary: '#EC4899', // Pink
};

export const APP_COLOR_PRESETS: Array<{ id: string; name: string; primary: string; secondary: string }> = [
  { id: 'indigo-pink', name: 'Indigo Studio', primary: '#6366F1', secondary: '#EC4899' },
  { id: 'emerald-teal', name: 'Emerald Flow', primary: '#10B981', secondary: '#06B6D4' },
  { id: 'blue-violet', name: 'Electric Azure', primary: '#3B82F6', secondary: '#8B5CF6' },
  { id: 'amber-rose', name: 'Sunset Warm', primary: '#F59E0B', secondary: '#F43F5E' },
  { id: 'cyan-blue', name: 'Cyber Cyan', primary: '#06B6D4', secondary: '#2563EB' },
  { id: 'violet-fuchsia', name: 'Creative Neon', primary: '#8B5CF6', secondary: '#D946EF' },
];

export const INFOGRAPHIC_CATEGORIES: string[] = [
  'Business & Data Statistics',
  'Process Steps & Timeline',
  'Comparison Matrix (Pros vs Cons)',
  'Startup Growth & Product Roadmap',
  'Technical Architecture, Cloud & AI',
  'Medical, Healthcare & Scientific Research',
  'Marketing Funnel, SEO & Conversion',
  'Eco Sustainability, Climate & ESG',
  'Financial Literacy & Investment Guide',
  'Educational How-To & Tutorial',
  'Chronological History & Evolution',
  'Geographic & Global Map Insights',
  'Social Media Viral Cheat Sheet',
  'HR, Culture & Organizational Flow',
  'Cybersecurity & Threat Landscape',
  'E-Commerce & Consumer Behavior',
  'Food, Nutrition & Wellness Guide',
  'Real Estate & Urban Market Data',
];

export const TYPOGRAPHY_STYLES: Array<{
  value: string;
  label: string;
  group: 'Sans-Serif & Modernas' | 'Editorial & Serif' | 'Técnicas & Monospace' | 'Creativas & Display';
  previewStyle: { fontFamily: string; fontWeight?: number | string; letterSpacing?: string; fontStyle?: string; textTransform?: 'uppercase' | 'none' };
}> = [
  // Sans-Serif & Modernas
  { value: 'Clean modern sans-serif with bold headers', label: 'Clean Modern Sans-Serif (Inter / Helvetica Neue)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif', fontWeight: 700, letterSpacing: '-0.02em' } },
  { value: 'Geometric bold sans-serif, high contrast', label: 'Geometric Bold Sans (Futura / Montserrat)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: '"Century Gothic", Futura, ui-sans-serif, sans-serif', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase' } },
  { value: 'Humanist friendly sans-serif, highly legible', label: 'Humanist Friendly Sans (Open Sans / Lato)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: '"Trebuchet MS", ui-sans-serif, sans-serif', fontWeight: 600, letterSpacing: '0.01em' } },
  { value: 'Condensed grotesque sans-serif for compact data', label: 'Condensed Grotesque (DIN / Oswald)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: '"Arial Narrow", Impact, ui-sans-serif, sans-serif', fontWeight: 700, letterSpacing: '-0.03em', textTransform: 'uppercase' } },
  { value: 'Neo-grotesque Swiss grid typography', label: 'Swiss Grid Neo-Grotesque (Neue Haas / Univers)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif', fontWeight: 700, letterSpacing: '-0.015em' } },
  { value: 'Playful rounded organic font', label: 'Playful Rounded Sans (Nunito / Quicksand)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: '"Comic Sans MS", "Chalkboard SE", ui-rounded, sans-serif', fontWeight: 600, letterSpacing: '0.02em' } },
  { value: 'Clean modern geometric-humanist SaaS sans-serif', label: 'Modern SaaS Tech Sans (Plus Jakarta / DM Sans)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: 'ui-sans-serif, "Segoe UI", system-ui, sans-serif', fontWeight: 600, letterSpacing: '-0.015em' } },
  { value: 'Ultra-wide extended futuristic sans-serif headers', label: 'Extended Wide Display Sans (Syne / Eurostile Wide)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: '"Arial Black", "Helvetica Neue", sans-serif', fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase' } },
  { value: 'Minimalist ultra-light geometric sans-serif with wide tracking', label: 'Minimalist Light Sans (Raleway / Thin)', group: 'Sans-Serif & Modernas', previewStyle: { fontFamily: '"Century Gothic", "Helvetica Neue", ui-sans-serif, sans-serif', fontWeight: 300, letterSpacing: '0.14em', textTransform: 'uppercase' } },
  // Editorial & Serif
  { value: 'Editorial serif with elegant numerals', label: 'Editorial Classic Serif (Playfair / Georgia)', group: 'Editorial & Serif', previewStyle: { fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: 700, letterSpacing: '0.01em' } },
  { value: 'Modern transitional serif with crisp serifs', label: 'Transitional Book Serif (Merriweather / Lora)', group: 'Editorial & Serif', previewStyle: { fontFamily: 'Palatino, "Book Antiqua", Georgia, serif', fontWeight: 600 } },
  { value: 'High-fashion luxury Didone serif', label: 'Luxury High-Contrast Serif (Bodoni / Didot)', group: 'Editorial & Serif', previewStyle: { fontFamily: 'Didot, "Bodoni MT", Georgia, serif', fontWeight: 400, letterSpacing: '0.08em', textTransform: 'uppercase' } },
  { value: 'Bold architectural slab serif', label: 'Architectural Slab Serif (Roboto Slab / Rockwell)', group: 'Editorial & Serif', previewStyle: { fontFamily: 'Rockwell, "Courier Bold", Georgia, serif', fontWeight: 800, letterSpacing: '0.01em' } },
  { value: 'Financial tabular serif paired with clean sans', label: 'Financial Newspaper Serif + Sans Pairing', group: 'Editorial & Serif', previewStyle: { fontFamily: '"Times New Roman", Times, serif', fontWeight: 700, fontStyle: 'italic' } },
  { value: 'Classic literary old-style serif with refined spacing', label: 'Old-Style Literary Serif (Garamond / Caslon)', group: 'Editorial & Serif', previewStyle: { fontFamily: 'Garamond, Baskerville, Georgia, serif', fontWeight: 500, letterSpacing: '0.02em' } },
  { value: 'Warm contemporary editorial serif for longform insights', label: 'Contemporary Editorial Serif (Source Serif / Charter)', group: 'Editorial & Serif', previewStyle: { fontFamily: 'Charter, "Bitstream Charter", Georgia, serif', fontWeight: 700, letterSpacing: '-0.01em' } },
  { value: 'Magazine contrast serif headlines paired with monospace metrics', label: 'Editorial Serif + Mono Data Pairing', group: 'Editorial & Serif', previewStyle: { fontFamily: 'Baskerville, Georgia, serif', fontWeight: 700, fontStyle: 'italic', letterSpacing: '0.03em' } },
  // Técnicas & Monospace
  { value: 'Futuristic monospace and tech sans', label: 'Technical Monospace (JetBrains / Space Mono)', group: 'Técnicas & Monospace', previewStyle: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 700, letterSpacing: '-0.02em' } },
  { value: 'Cyberpunk sci-fi angular display typography', label: 'Cyberpunk / Sci-Fi Angular (Orbitron / Eurostile)', group: 'Técnicas & Monospace', previewStyle: { fontFamily: 'ui-monospace, SFMono-Regular, monospace', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase' } },
  { value: 'Architectural CAD blueprint technical lettering', label: 'Architectural Blueprint Technical Lettering', group: 'Técnicas & Monospace', previewStyle: { fontFamily: 'ui-monospace, "Courier New", monospace', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' } },
  { value: 'Developer terminal console monospace typography', label: 'Console Terminal Mono (Fira Code / IBM Plex Mono)', group: 'Técnicas & Monospace', previewStyle: { fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", monospace', fontWeight: 600, letterSpacing: '0.02em' } },
  { value: 'Tabular data grid sans-serif with monospace KPI figures', label: 'Tabular Analytics Grid (Sans + Mono KPI)', group: 'Técnicas & Monospace', previewStyle: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' } },
  { value: 'Minimalist sci-fi HUD technical micro-typography', label: 'Minimalist HUD Interface Typography', group: 'Técnicas & Monospace', previewStyle: { fontFamily: 'ui-monospace, Menlo, monospace', fontWeight: 400, letterSpacing: '0.18em', textTransform: 'uppercase' } },
  // Creativas & Display
  { value: 'Hand-lettered marker and sketchnote lettering', label: 'Hand-Drawn Marker / Sketchnote Lettering', group: 'Creativas & Display', previewStyle: { fontFamily: '"Marker Felt", "Comic Sans MS", cursive', fontWeight: 700, letterSpacing: '0.02em' } },
  { value: 'Artisanal brush script paired with bold sans', label: 'Artisanal Brush Script + Bold Sans Pairing', group: 'Creativas & Display', previewStyle: { fontFamily: '"Brush Script MT", "Snell Roundhand", cursive', fontWeight: 600, fontStyle: 'italic' } },
  { value: 'Bauhaus minimalist geometric display lettering', label: 'Bauhaus Minimalist Geometric Display', group: 'Creativas & Display', previewStyle: { fontFamily: 'Futura, "Century Gothic", sans-serif', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' } },
  { value: 'Brutalist oversized ultra-heavy display', label: 'Brutalist Heavy Display Typography', group: 'Creativas & Display', previewStyle: { fontFamily: 'Impact, "Arial Black", sans-serif', fontWeight: 900, letterSpacing: '-0.04em', textTransform: 'uppercase' } },
  { value: 'Retro mid-century 70s groovy display', label: 'Retro Mid-Century Display Typography', group: 'Creativas & Display', previewStyle: { fontFamily: 'Cooper, Georgia, serif', fontWeight: 900, fontStyle: 'italic' } },
  { value: 'Art Deco geometric luxury uppercase lettering', label: 'Art Deco Geometric Luxury Display', group: 'Creativas & Display', previewStyle: { fontFamily: 'Optima, "Century Gothic", serif', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase' } },
  { value: 'Industrial stencil poster display lettering', label: 'Industrial Stencil Poster Display', group: 'Creativas & Display', previewStyle: { fontFamily: 'Impact, "Courier New", sans-serif', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase' } },
  { value: 'Bold woodblock risograph editorial display lettering', label: 'Risograph / Woodblock Editorial Display', group: 'Creativas & Display', previewStyle: { fontFamily: 'Rockwell, "Arial Black", Georgia, serif', fontWeight: 900, letterSpacing: '-0.02em', textTransform: 'uppercase' } },
];

export const SIGNATURE_FONTS: Array<{ id: string; name: string; previewClass: string; styleDesc: string }> = [
  { id: 'Handwritten Script / Brush', name: 'Handwritten Script / Brush', previewClass: 'italic font-serif tracking-wide', styleDesc: 'Artistic handwritten signature script' },
  { id: 'Elegant Calligraphy Serif', name: 'Elegant Calligraphy Serif', previewClass: 'font-serif italic font-semibold', styleDesc: 'Refined editorial calligraphy serif' },
  { id: 'Clean Minimalist Sans-Serif', name: 'Clean Minimalist Sans-Serif', previewClass: 'font-sans font-medium tracking-wider uppercase', styleDesc: 'Sleek modern minimalist sans-serif' },
  { id: 'Technical Monospace', name: 'Technical Monospace', previewClass: 'font-mono tracking-tight', styleDesc: 'Developer / architectural monospace stamp' },
  { id: 'Bold Geometric Display', name: 'Bold Geometric Display', previewClass: 'font-sans font-black tracking-tight', styleDesc: 'Strong high-impact geometric badge' },
  { id: 'Classic Editorial Italic', name: 'Classic Editorial Italic', previewClass: 'font-serif italic', styleDesc: 'Magazine & newspaper editorial byline' },
];

export const SOCIAL_PLATFORMS: Array<{ id: SocialPlatformId; name: string; placeholder: string }> = [
  { id: 'none', name: 'Sin red social', placeholder: '' },
  { id: 'instagram', name: 'Instagram', placeholder: '@tu_cuenta' },
  { id: 'x', name: 'X (Twitter)', placeholder: '@tu_usuario' },
  { id: 'linkedin', name: 'LinkedIn', placeholder: 'in/tu-perfil' },
  { id: 'tiktok', name: 'TikTok', placeholder: '@tu_tiktok' },
  { id: 'youtube', name: 'YouTube', placeholder: '@tu_canal' },
  { id: 'facebook', name: 'Facebook', placeholder: 'fb.com/tu_pagina' },
  { id: 'threads', name: 'Threads', placeholder: '@tu_threads' },
  { id: 'pinterest', name: 'Pinterest', placeholder: 'pin.it/tu_marca' },
  { id: 'github', name: 'GitHub', placeholder: 'github.com/usuario' },
  { id: 'website', name: 'Sitio Web', placeholder: 'www.tumarca.com' },
];

export const NO_PEOPLE_DIRECTIVE =
  'Sin personas ni figuras humanas (solo iconos, gráficos, objetos y datos)';

export function hasNoPeopleDirective(text?: string): boolean {
  if (!text) return false;
  return /sin personas|no personas|sin figuras humanas|no people|no humans|no human figures/i.test(text);
}

export const ADDITIONAL_ELEMENT_SUGGESTIONS: string[] = [
  'Mascota 3D corporativa',
  'Persona profesional presentando datos',
  'Personajes ilustrativos estilo flat',
  'Avatar tech futurista',
  'Iconos isométricos flotantes',
  'Gráficos circulares y barras 3D',
  'Ilustración médica / anatómica',
  'Flechas conectores luminosas',
  'Dispositivos (laptop / smartphone)',
  'Elementos naturales y hojas eco',
];

export const SOCIAL_ASPECT_RATIOS: AspectRatioOption[] = [
  // Square & Classic
  {
    value: '1:1',
    label: '1:1 Square',
    platforms: 'Instagram Post / Carousel, Facebook Post, LinkedIn Square, Threads',
    dimensions: '1080×1080 px',
    group: 'Square & Classic',
  },
  {
    value: '4:3',
    label: '4:3 Standard Classic',
    platforms: 'Facebook Album, Slides / PowerPoint, Tablet & Document',
    dimensions: '1440×1080 px',
    group: 'Square & Classic',
  },
  {
    value: '3:2',
    label: '3:2 Landscape Photo',
    platforms: 'LinkedIn Article Cover, Blog Hero, Editorial Feature',
    dimensions: '1500×1000 px',
    group: 'Square & Classic',
  },
  // Social Feed & Portrait
  {
    value: '4:5',
    label: '4:5 Social Vertical Feed',
    platforms: 'Instagram Feed Portrait, Facebook Vertical, LinkedIn Portrait',
    dimensions: '1080×1350 px',
    group: 'Social Feed & Portrait',
  },
  {
    value: '3:4',
    label: '3:4 Classic Portrait',
    platforms: 'Instagram 3:4 Grid, Threads Portrait, Flyer / Print',
    dimensions: '1080×1440 px',
    group: 'Social Feed & Portrait',
  },
  {
    value: '2:3',
    label: '2:3 Tall Pin / Poster',
    platforms: 'Pinterest Standard Pin, Vertical Social Poster',
    dimensions: '1000×1500 px',
    group: 'Social Feed & Portrait',
  },
  // Social Vertical & Stories
  {
    value: '9:16',
    label: '9:16 Full Vertical / Story',
    platforms: 'Instagram Stories & Reels, TikTok, YouTube Shorts, Facebook Stories, Snapchat',
    dimensions: '1080×1920 px',
    group: 'Social Vertical & Stories',
  },
  {
    value: '9:21',
    label: '9:21 Ultra-Tall Mobile',
    platforms: 'Full-Screen Mobile Scroll Story, Vertical Infographic Strip',
    dimensions: '1080×2520 px',
    group: 'Social Vertical & Stories',
  },
  // Infographic Long
  {
    value: '1:2',
    label: '1:2 Long Vertical Infographic',
    platforms: 'Pinterest Long Pin, Blog Vertical Infographic, Newsletter',
    dimensions: '1000×2000 px',
    group: 'Infographic Long',
  },
  {
    value: '1:3',
    label: '1:3 Mega Tall Infographic',
    platforms: 'Pinterest Infographic Tall, Full Step-by-Step Scroll',
    dimensions: '800×2400 px',
    group: 'Infographic Long',
  },
  // Widescreen & Banners
  {
    value: '16:9',
    label: '16:9 Landscape Widescreen',
    platforms: 'YouTube Video & Thumbnail, X/Twitter Video, LinkedIn Horizontal, Presentation',
    dimensions: '1920×1080 px',
    group: 'Widescreen & Banners',
  },
  {
    value: '1.91:1',
    label: '1.91:1 Social Link & Ad',
    platforms: 'Facebook Link Share / Ad, LinkedIn Shared Image, X/Twitter Summary Card',
    dimensions: '1200×628 px',
    group: 'Widescreen & Banners',
  },
  {
    value: '16:10',
    label: '16:10 Desktop Display',
    platforms: 'Web Showcase, Mac/Desktop Presentation, Behance/Dribbble Preview',
    dimensions: '1920×1200 px',
    group: 'Widescreen & Banners',
  },
  {
    value: '21:9',
    label: '21:9 Ultrawide Banner',
    platforms: 'LinkedIn Company Cover, YouTube Channel Art, Ultrawide Header',
    dimensions: '2560×1080 px',
    group: 'Widescreen & Banners',
  },
  {
    value: '3:1',
    label: '3:1 Social Header Banner',
    platforms: 'X/Twitter Profile Header, Web Hero Strip',
    dimensions: '1500×500 px',
    group: 'Widescreen & Banners',
  },
  {
    value: '4:1',
    label: '4:1 LinkedIn Profile Banner',
    platforms: 'LinkedIn Personal Cover Banner, Email Signature Header',
    dimensions: '1584×396 px',
    group: 'Widescreen & Banners',
  },
];

export const IMAGE_ENGINES: ImageEngineOption[] = [
  {
    id: 'generic',
    name: 'Genérico / Universal (Cualquier IA)',
    shortName: 'Universal / Genérico',
    badgeColor: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
    description: 'Prompt limpio y estructurado compatible con cualquier motor de generación de imágenes sin sintaxis propietaria.',
    defaultParams: 'Aspect Ratio, High Detail, Clean Vector Composition',
  },
  {
    id: 'midjourney',
    name: 'Midjourney (v6.1 / v7)',
    shortName: 'Midjourney v6/v7',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    description: 'Optimizado para detalle estético superior, iluminación y flags nativos como --ar, --v 6.1 y --style raw.',
    defaultParams: '--v 6.1 --style raw --stylize 250',
  },
  {
    id: 'dalle3',
    name: 'OpenAI DALL-E 3 / GPT-4o Image',
    shortName: 'DALL-E 3 / GPT',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    description: 'Prompt narrativo detallado optimizado para precisión de diseño, jerarquía textual y composición limpia.',
    defaultParams: 'HD Quality, Natural/Vivid Style',
  },
  {
    id: 'flux',
    name: 'FLUX.1 [Pro / Dev / Schnell]',
    shortName: 'FLUX.1 Pro/Dev',
    badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    description: 'Prompt de lenguaje natural con alta adherencia tipográfica, anatomía visual y renderizado limpio para Black Forest Labs FLUX.',
    defaultParams: 'Guidance: 3.5, Steps: 28, Format: PNG',
  },
  {
    id: 'stableDiffusion',
    name: 'Stable Diffusion (SDXL / SD 3.5)',
    shortName: 'SDXL / SD 3.5',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    description: 'Prompt estructurado por etiquetas con pesos, negative prompt dedicado, CFG scale y configuración de sampler.',
    defaultParams: 'Steps: 30, CFG: 7.5, Sampler: DPM++ 2M Karras',
  },
  {
    id: 'imagen3',
    name: 'Google Imagen 3 / Gemini Image',
    shortName: 'Google Imagen 3',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    description: 'Prompt fotorrealista o vectorial estructurado para Google Imagen 3 con iluminación precisa y claridad editorial.',
    defaultParams: 'High Detail, Studio Vector / Editorial',
  },
  {
    id: 'ideogram',
    name: 'Ideogram 2.0 / 3.0 (Tipografía y Texto)',
    shortName: 'Ideogram 2/3',
    badgeColor: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    description: 'Especializado en renderizado exacto de títulos, etiquetas de datos y diseño gráfico con Magic Prompt OFF/Auto.',
    defaultParams: 'Style: Design / Graphic, Magic Prompt: Auto',
  },
  {
    id: 'recraft',
    name: 'Recraft V3 (Vector e Infografías)',
    shortName: 'Recraft V3',
    badgeColor: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    description: 'Motor líder para diseño gráfico vectorial, iconografía consistente de marca y maquetación de infografías.',
    defaultParams: 'Style: Vector Illustration / Digital Design',
  },
  {
    id: 'firefly',
    name: 'Adobe Firefly 3 (Uso Comercial)',
    shortName: 'Adobe Firefly 3',
    badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    description: 'Prompt comercial de líneas limpias diseñado para vectores y materiales corporativos seguros en Adobe Firefly 3.',
    defaultParams: 'Content Type: Art / Vector, Clean Corporate',
  },
  {
    id: 'leonardo',
    name: 'Leonardo.ai (Phoenix / Kino XL)',
    shortName: 'Leonardo.ai',
    badgeColor: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    description: 'Optimizado para Leonardo Phoenix con alta coherencia de prompt, contraste limpio y estilos gráficos modernos.',
    defaultParams: 'Model: Leonardo Phoenix, Contrast: Medium/High',
  },
  {
    id: 'playground',
    name: 'Playground v2.5 / v3',
    shortName: 'Playground v3',
    badgeColor: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    description: 'Estética editorial y gráfica de alto contraste para diseño visual y presentaciones modernas en Playground.',
    defaultParams: 'Aesthetic Filter: Graphic Design, CFG: 6',
  },
];

export const DEFAULT_BRAND_STYLE: BrandStyleConfig = {
  styleName: '',
  visualStyle: '',
  colors: [],
  typography: '',
  aspectRatio: '',
  tone: '',
  brandName: '',
  complexity: 'Balanced',
  lighting: '',
  signatureText: '',
  signatureFont: '',
  socialPlatform: 'none',
  socialHandle: '',
  socialAccounts: [],
};

const VALID_SOCIAL_PLATFORMS = new Set<SocialPlatformId>(
  SOCIAL_PLATFORMS.map((p) => p.id)
);

export function getActiveSocialAccounts(
  brandStyle?: Partial<BrandStyleConfig> | null
): SocialAccount[] {
  if (!brandStyle) return [];

  if (Array.isArray(brandStyle.socialAccounts) && brandStyle.socialAccounts.length > 0) {
    return brandStyle.socialAccounts
      .filter(
        (acc): acc is SocialAccount =>
          Boolean(acc) &&
          Boolean(acc.platform) &&
          acc.platform !== 'none' &&
          VALID_SOCIAL_PLATFORMS.has(acc.platform) &&
          Boolean(acc.handle?.trim())
      )
      .map((acc, idx) => ({
        id: acc.id || `social-${idx}-${acc.platform}`,
        platform: acc.platform,
        handle: acc.handle.trim(),
      }));
  }

  if (
    brandStyle.socialPlatform &&
    brandStyle.socialPlatform !== 'none' &&
    VALID_SOCIAL_PLATFORMS.has(brandStyle.socialPlatform) &&
    brandStyle.socialHandle?.trim()
  ) {
    return [
      {
        id: `legacy-${brandStyle.socialPlatform}`,
        platform: brandStyle.socialPlatform,
        handle: brandStyle.socialHandle.trim(),
      },
    ];
  }

  return [];
}

export function normalizeBrandStyle(raw: unknown): BrandStyleConfig {
  const obj = raw && typeof raw === 'object' ? (raw as Partial<BrandStyleConfig>) : {};
  const merged: BrandStyleConfig = {
    ...DEFAULT_BRAND_STYLE,
    ...obj,
    colors: Array.isArray(obj.colors) ? obj.colors.filter((c): c is string => typeof c === 'string') : [],
  };

  const accounts = getActiveSocialAccounts(merged);
  merged.socialAccounts = accounts;
  merged.socialPlatform = accounts[0]?.platform || 'none';
  merged.socialHandle = accounts[0]?.handle || '';
  return merged;
}

export const VISUAL_STYLES = [
  { id: 'flat-vector', name: 'Flat Vector Infographic', desc: 'Clean 2D vector graphics, sharp edges, solid color blocks, ideal for clean data representation.' },
  { id: 'isometric-3d', name: 'Isometric 3D Data', desc: '3D floating elements, angled perspective, depth shadows, highly engaging for modern presentations.' },
  { id: 'minimalist-corporate', name: 'Minimalist Corporate', desc: 'Generous whitespace, elegant typography hierarchy, subtle color accents, professional look.' },
  { id: 'claymation-3d', name: 'Claymation 3D Render', desc: 'Soft clay texture, rounded smooth forms, playful modern aesthetic (popular in SaaS & tech).' },
  { id: 'cyberpunk-tech', name: 'Cyberpunk Tech Dashboard', desc: 'Dark theme background, neon cyan and magenta glow, futuristic HUD overlays and data nodes.' },
  { id: 'vintage-blueprint', name: 'Vintage Architectural Blueprint', desc: 'Deep blue grid background, crisp white engineering lines, technical schematics and annotations.' },
  { id: 'neon-glow', name: 'Neon Glow on Dark', desc: 'High contrast dark canvas with brilliant neon illuminated paths, arrows, and stat counters.' },
  { id: 'corporate-memphis', name: 'Corporate Memphis / Alegria', desc: 'Abstract exaggerated human characters, vibrant organic shapes, friendly approachable illustration style.' },
  { id: 'swiss-editorial', name: 'Swiss Grid Editorial', desc: 'Strict modular grid system, bold Helvetica-inspired typography, asymmetric color blocks, high readability.' },
  { id: 'glassmorphism-ui', name: 'Glassmorphism & Frosted UI', desc: 'Translucent frosted glass cards, subtle depth blur, glowing ambient gradients, ultra-modern SaaS aesthetic.' },
  { id: 'watercolor-organic', name: 'Watercolor & Organic Ink', desc: 'Soft hand-painted watercolor washes with delicate ink outlines, ideal for wellness, eco, and educational topics.' },
  { id: 'handdrawn-sketch', name: 'Hand-Drawn Whiteboard Sketch', desc: 'Marker & ink sketchnote aesthetic on crisp paper or whiteboard with arrows, doodles, and callouts.' },
  { id: 'paper-cut-3d', name: 'Layered Paper-Cut 3D Craft', desc: 'Tactile layered cardstock depth with soft drop shadows, artisanal geometric paper craft aesthetic.' },
  { id: 'bauhaus-retro', name: 'Bauhaus / Retro Geometric', desc: 'Mid-century modern geometric forms, bold primary accents, halftone textures, and classic poster typography.' },
  { id: 'financial-newspaper', name: 'Financial Editorial Print', desc: 'Warm off-white paper tint, crisp hairline rules, refined serif headings, and authoritative chart styling.' },
  { id: 'pixel-retro', name: 'Pixel Art / 8-Bit Gamified', desc: 'Nostalgic crisp pixel-art icons, RPG progress bars, retro gaming UI containers, and vibrant arcade palettes.' },
  { id: 'chalkboard-edu', name: 'Chalkboard Classroom Illustration', desc: 'Dark slate chalkboard texture with crisp white and pastel chalk drawings, hand-lettered headers, and diagrams.' },
  { id: 'luxury-matte-gold', name: 'Luxury Matte & Metallic Foil', desc: 'Deep obsidian matte surfaces accented with brushed gold/champagne lines, refined editorial elegance.' },
  { id: 'bento-grid-ui', name: 'Bento Grid Modern UI', desc: 'Clean rounded modular bento cards with crisp micro-borders, balanced whitespace, KPI widgets, and modern product dashboard polish.' },
  { id: 'risograph-editorial', name: 'Risograph Print Editorial', desc: 'Textured soy-ink print aesthetic with subtle grain, slight color misregistration, duotone halftone dots, and bold magazine geometry.' },
  { id: 'low-poly-3d', name: 'Low-Poly 3D Geometric', desc: 'Faceted polygonal 3D shapes with crisp triangular shading, clean isometric depth, and sculptural modern data icons.' },
  { id: 'duotone-poster', name: 'Duotone High-Contrast Poster', desc: 'Striking two-tone color blocking inspired by modern editorial posters, bold typographic blocks, and crisp silhouette icons.' },
  { id: 'cutaway-diagram', name: 'Cutaway Cross-Section Diagram', desc: 'Detailed exploded or cross-section technical diagram revealing inner layers, labeled callout lines, and clean instructional arrows.' },
  { id: 'neo-brutalism', name: 'Neo-Brutalism Bold Pop', desc: 'High-energy thick black outlines, hard offset drop shadows, vivid solid color cards, stickers, and punchy modern layout contrast.' },
  { id: 'japanese-zen-grid', name: 'Japanese Minimalist Zen Grid', desc: 'Ultra-refined airy composition, delicate thin rules, asymmetric balance, muted natural tones, and calm editorial hierarchy.' },
  { id: 'line-art-monograph', name: 'Line-Art Technical Monograph', desc: 'Crisp monoline vector illustrations, clean blueprint callouts, minimal accent fills, and museum-grade scientific clarity.' },
  { id: 'vintage-midcentury', name: 'Vintage Mid-Century Poster', desc: '1950s–60s screenprint infographic charm with warm paper grain, bold geometric wedges, retro icons, and balanced color blocks.' },
  { id: 'holographic-mesh', name: 'Holographic Gradient Mesh', desc: 'Soft iridescent gradient mesh backdrops, crisp white data containers, subtle glass highlights, and sleek modern tech elegance.' },
  { id: 'faceted-mosaic', name: 'Faceted Geometric Mosaic', desc: 'Contemporary abstract mosaic blocks, sharp angled connectors, harmonious layered planes, and crisp typographic anchors.' },
  { id: 'editorial-collage', name: 'Editorial Collage & Halftone', desc: 'Curated mixed-media paper collage style combining crisp vector charts, halftone textures, torn-edge frames, and accent tape notes.' },
];

export const COLOR_PALETTES = [
  { id: 'tech-blue', name: 'Silicon Valley Tech', colors: ['#0F172A', '#3B82F6', '#10B981', '#6366F1'] },
  { id: 'emerald-eco', name: 'Green & Sustainable', colors: ['#064E3B', '#059669', '#34D399', '#FBBF24'] },
  { id: 'vibrant-marketing', name: 'Vibrant Growth', colors: ['#18181B', '#F43F5E', '#8B5CF6', '#0EA5E9'] },
  { id: 'sunset-corporate', name: 'Sunset Executive', colors: ['#1C1917', '#EA580C', '#DB2777', '#7C3AED'] },
  { id: 'dark-cyber', name: 'Deep Cyber Dark', colors: ['#030712', '#00F0FF', '#7000FF', '#FF007A'] },
  { id: 'pastel-editorial', name: 'Editorial Minimal', colors: ['#FAFAF9', '#57534E', '#A8A29E', '#292524'] },
];

export const PRESET_TEMPLATES: PresetTemplate[] = [
  {
    id: 'saas-metrics',
    name: 'SaaS Q3 Growth & Metrics',
    description: 'High-impact dashboard infographic highlighting MRR, churn rate, user acquisition channels, and ARR projections.',
    category: 'Business & Data Statistics',
    brandStyle: {
      styleName: 'Cyberpunk Tech Dashboard',
      visualStyle: 'Sleek dark mode UI infographic with glowing neon charts and glassmorphism cards',
      colors: ['#0B0F19', '#6366F1', '#06B6D4', '#EC4899'],
      typography: 'Geometric bold sans-serif, high contrast',
      aspectRatio: '16:9',
      tone: 'Futuristic and data-driven',
      complexity: 'Data-Dense'
    },
    sampleTopic: 'SaaS Q3 growth metrics showing 45% increase in MRR, user retention breakdown, and customer acquisition funnel',
    sampleElements: 'Glowing 3D bar charts, holographic KPI cards, subtle dashboard UI icons'
  },
  {
    id: 'product-roadmap',
    name: 'Product Launch Roadmap',
    description: 'Step-by-step milestone timeline for launching a new product across Q1 to Q4 with deliverables.',
    category: 'Startup Growth & Product Roadmap',
    brandStyle: {
      styleName: 'Minimalist Corporate',
      visualStyle: 'Clean flat vector infographic timeline with connecting gradient lines and sleek icons',
      colors: ['#FFFFFF', '#1E293B', '#2563EB', '#14B8A6'],
      typography: 'Clean modern sans-serif with bold headers',
      aspectRatio: '4:5',
      tone: 'Structured and clear',
      complexity: 'Balanced'
    },
    sampleTopic: 'Product launch roadmap timeline from MVP development to beta release, marketing push, and global rollout',
    sampleElements: 'Milestone flags, winding timeline path, small team characters celebrating launch'
  },
  {
    id: 'ai-architecture',
    name: 'AI Agent Workflow Architecture',
    description: 'Technical system architecture breakdown showing multi-agent LLM pipeline, vector DB, and output generation.',
    category: 'Technical Architecture, Cloud & AI',
    brandStyle: {
      styleName: 'Vintage Architectural Blueprint',
      visualStyle: 'Detailed schematic blueprint diagram with glowing neon traces, nodes, and technical annotations',
      colors: ['#030712', '#22C55E', '#3B82F6', '#A855F7'],
      typography: 'Futuristic monospace and tech sans',
      aspectRatio: '16:9',
      tone: 'Technical and precise',
      complexity: 'Data-Dense'
    },
    sampleTopic: 'AI multi-agent workflow architecture illustrating user query ingestion, semantic search vector DB retrieval, and LLM synthesis',
    sampleElements: 'AI robot node avatar, glowing circuit traces, database cylinder icons'
  },
  {
    id: 'eco-sustainability',
    name: 'Eco Sustainability & ESG Impact',
    description: 'Environmental impact breakdown featuring carbon footprint reduction, renewable energy transition, and circular economy steps.',
    category: 'Eco Sustainability, Climate & ESG',
    brandStyle: {
      styleName: 'Watercolor & Organic Ink',
      visualStyle: 'Soft pastel watercolor vector infographic with leaf motifs, natural green tones, and friendly iconography',
      colors: ['#F8FAFC', '#065F46', '#34D399', '#D97706'],
      typography: 'Playful rounded organic font',
      aspectRatio: '9:16',
      tone: 'Inspiring and eco-friendly',
      complexity: 'Balanced'
    },
    sampleTopic: 'Corporate ESG impact report highlighting zero-carbon transition, water conservation, and recyclable packaging',
    sampleElements: 'Green leaves, solar panels, wind turbines, circular recycling arrows'
  },
  {
    id: 'instagram-cheat-sheet',
    name: 'Instagram Viral Cheat Sheet',
    description: 'Scroll-stopping vertical 4:5 carousel cover & summary cheat sheet designed for saves and shares.',
    category: 'Social Media Viral Cheat Sheet',
    brandStyle: {
      styleName: 'Swiss Grid Editorial',
      visualStyle: 'Strict modular grid system, bold typography, vibrant color blocks, high mobile readability',
      colors: ['#FAFAF9', '#18181B', '#F43F5E', '#8B5CF6'],
      typography: 'Geometric bold sans-serif, high contrast',
      aspectRatio: '4:5',
      tone: 'Punchy, actionable, and modern',
      complexity: 'Balanced'
    },
    sampleTopic: '10 AI productivity shortcuts that save 8 hours every week for creators and marketers',
    sampleElements: '3D creator avatar pointing at numbered cards, bold checkmarks, crisp keyboard shortcut badges'
  },
  {
    id: 'linkedin-thought-leader',
    name: 'LinkedIn Executive Framework',
    description: 'High-authority 4:5 or 1:1 framework matrix crafted for B2B LinkedIn leaders and founders.',
    category: 'Business & Data Statistics',
    brandStyle: {
      styleName: 'Financial Editorial Print',
      visualStyle: 'Warm off-white editorial layout with crisp hairline dividers, dark navy contrast, and refined charts',
      colors: ['#F8F7F4', '#0F172A', '#2563EB', '#D97706'],
      typography: 'Editorial serif with elegant numerals',
      aspectRatio: '1:1',
      tone: 'Authoritative and insightful',
      complexity: 'Balanced'
    },
    sampleTopic: 'B2B Enterprise Sales Cycle: 5-stage decision framework from cold outreach to renewal expansion',
    sampleElements: 'Minimalist business silhouettes, funnel diagram, clean metric callout boxes'
  },
  {
    id: 'medical-patient-guide',
    name: 'Medical & Health Visual Guide',
    description: 'Clear, empathetic clinical infographic explaining symptoms, prevention, and daily care steps.',
    category: 'Medical, Healthcare & Scientific Research',
    brandStyle: {
      styleName: 'Flat Vector Infographic',
      visualStyle: 'Clean 2D medical vector graphics with soothing teal and blue tones, clear anatomical icons',
      colors: ['#F0FDFA', '#0F766E', '#0EA5E9', '#F43F5E'],
      typography: 'Clean modern sans-serif with bold headers',
      aspectRatio: '2:3',
      tone: 'Trustworthy, clear, and empathetic',
      complexity: 'Balanced'
    },
    sampleTopic: 'Understanding Sleep Hygiene: 6 science-backed habits to improve deep REM sleep quality',
    sampleElements: 'Friendly doctor character, brain wave diagram, moon & circadian clock icons'
  },
  {
    id: 'fintech-investing',
    name: 'Personal Finance & Compound Growth',
    description: 'Visual breakdown of asset allocation, compound interest curves, and passive income pillars.',
    category: 'Financial Literacy & Investment Guide',
    brandStyle: {
      styleName: 'Isometric 3D Data',
      visualStyle: 'Isometric 3D financial elements, stacked coins, rising emerald trend lines, crisp soft shadows',
      colors: ['#0F172A', '#10B981', '#F59E0B', '#E2E8F0'],
      typography: 'Geometric bold sans-serif, high contrast',
      aspectRatio: '4:5',
      tone: 'Empowering and crystal clear',
      complexity: 'Balanced'
    },
    sampleTopic: 'The Power of Compound Interest: investing $300/month from age 25 vs age 35 until retirement',
    sampleElements: 'Isometric rising graph pillars, 3D piggy bank, investor character with tablet'
  },
  {
    id: 'marketing-funnel',
    name: 'Full-Stack Marketing Funnel',
    description: 'Conversion funnel visualization mapping Awareness, Consideration, Conversion, and Retention KPIs.',
    category: 'Marketing Funnel, SEO & Conversion',
    brandStyle: {
      styleName: 'Glassmorphism & Frosted UI',
      visualStyle: 'Translucent frosted glass layers arranged in a 3D conversion funnel with vibrant gradient glow',
      colors: ['#09090B', '#EC4899', '#8B5CF6', '#06B6D4'],
      typography: 'Clean modern sans-serif with bold headers',
      aspectRatio: '16:9',
      tone: 'Dynamic and conversion-focused',
      complexity: 'Data-Dense'
    },
    sampleTopic: 'Omnichannel Marketing Funnel benchmarks: CTR, landing page conversion rate, CAC, and LTV metrics',
    sampleElements: 'Translucent glass funnel layers, megaphone & magnet 3D icons, floating percentage badges'
  },
  {
    id: 'comparison-matrix',
    name: 'VS Comparison Matrix',
    description: 'Side-by-side split-screen comparison contrasting two technologies, methodologies, or plans.',
    category: 'Comparison Matrix (Pros vs Cons)',
    brandStyle: {
      styleName: 'Bauhaus / Retro Geometric',
      visualStyle: 'Split dual-tone geometric layout with bold contrast blocks and clear checkmark vs cross indicators',
      colors: ['#FAF5FF', '#1E1B4B', '#EF4444', '#10B981'],
      typography: 'Geometric bold sans-serif, high contrast',
      aspectRatio: '1:1',
      tone: 'Decisive and analytical',
      complexity: 'Balanced'
    },
    sampleTopic: 'Monolithic Architecture vs Microservices: scalability, deployment speed, cost, and team complexity comparison',
    sampleElements: 'Split-screen VS badge, contrasting server block illustrations, checkmark & warning icons'
  },
  {
    id: 'cybersecurity-checklist',
    name: 'Zero-Trust Cybersecurity Blueprint',
    description: 'High-contrast dark security infographic detailing threat vectors, MFA, and cloud defense layers.',
    category: 'Cybersecurity & Threat Landscape',
    brandStyle: {
      styleName: 'Neon Glow on Dark',
      visualStyle: 'Deep obsidian canvas with glowing electric cyan shield layers, crisp security nodes, and lock icons',
      colors: ['#020617', '#00F0FF', '#22C55E', '#EF4444'],
      typography: 'Futuristic monospace and tech sans',
      aspectRatio: '9:16',
      tone: 'Urgent, technical, and protective',
      complexity: 'Data-Dense'
    },
    sampleTopic: 'Enterprise Zero-Trust Security Checklist: 7 defense layers against phishing and ransomware attacks',
    sampleElements: '3D glowing holographic shield, padlock icons, cyber threat alert badges'
  },
  {
    id: 'howto-whiteboard',
    name: 'Sketchnote How-To Tutorial',
    description: 'Approachable hand-drawn whiteboard style guide breaking down a complex skill into simple steps.',
    category: 'Educational How-To & Tutorial',
    brandStyle: {
      styleName: 'Hand-Drawn Whiteboard Sketch',
      visualStyle: 'Crisp black ink marker illustrations on textured white paper with bright highlighter accent strokes',
      colors: ['#FFFFFF', '#1E293B', '#FACC15', '#3B82F6'],
      typography: 'Playful rounded organic font',
      aspectRatio: '1:2',
      tone: 'Friendly, educational, and memorable',
      complexity: 'Balanced'
    },
    sampleTopic: 'How to structure a compelling 5-minute TED-style presentation from hook to call to action',
    sampleElements: 'Hand-drawn presenter stick/cartoon character, speech bubbles, highlighter arrows, lightbulb doodle'
  },
  {
    id: 'ecommerce-journey',
    name: 'E-Commerce Buyer Journey',
    description: 'Playful claymation-style horizontal flow mapping discovery, cart, checkout, and unboxing delight.',
    category: 'E-Commerce & Consumer Behavior',
    brandStyle: {
      styleName: 'Claymation 3D Render',
      visualStyle: 'Soft matte clay 3D objects, rounded friendly shopping icons, warm studio lighting',
      colors: ['#FFF7ED', '#EA580C', '#7C3AED', '#10B981'],
      typography: 'Playful rounded organic font',
      aspectRatio: '16:9',
      tone: 'Warm, modern, and customer-centric',
      complexity: 'Balanced'
    },
    sampleTopic: '2026 E-Commerce Customer Journey: social discovery, one-click checkout, and post-purchase loyalty',
    sampleElements: '3D clay shopper character, floating shopping bag, smartphone & delivery box icons'
  },
  {
    id: 'historical-timeline',
    name: 'Chronological Evolution Timeline',
    description: 'Long vertical editorial timeline chronicling key breakthroughs across decades.',
    category: 'Chronological History & Evolution',
    brandStyle: {
      styleName: 'Layered Paper-Cut 3D Craft',
      visualStyle: 'Layered paper-cut relief aesthetic with warm depth shadows, era badges, and milestone medallions',
      colors: ['#FEF3C7', '#78350F', '#D97706', '#0F766E'],
      typography: 'Editorial serif with elegant numerals',
      aspectRatio: '1:3',
      tone: 'Storytelling and archival',
      complexity: 'Data-Dense'
    },
    sampleTopic: 'Evolution of Artificial Intelligence from 1950 Turing Test to 2026 Multimodal Agents',
    sampleElements: 'Vertical winding ribbon timeline, vintage computer to futuristic neural chip illustrations'
  },
  {
    id: 'nutrition-wellness',
    name: 'Macro Nutrition & Wellness Plate',
    description: 'Fresh, appetizing visual guide showing balanced macronutrients, hydration, and meal timing.',
    category: 'Food, Nutrition & Wellness Guide',
    brandStyle: {
      styleName: 'Corporate Memphis / Alegria',
      visualStyle: 'Vibrant organic shapes, friendly wellness characters exercising and cooking, bright fresh colors',
      colors: ['#F0FDF4', '#16A34A', '#F97316', '#EAB308'],
      typography: 'Playful rounded organic font',
      aspectRatio: '4:5',
      tone: 'Energetic and healthy',
      complexity: 'Balanced'
    },
    sampleTopic: 'Daily Balanced Nutrition Blueprint: protein, complex carbs, healthy fats, and hydration ratios',
    sampleElements: 'Illustrated healthy food bowl, active lifestyle character, water droplet counters'
  },
  {
    id: 'luxury-real-estate',
    name: 'Luxury Real Estate Market Report',
    description: 'High-end matte dark and gold architectural infographic displaying property yield and urban trends.',
    category: 'Real Estate & Urban Market Data',
    brandStyle: {
      styleName: 'Luxury Matte & Metallic Foil',
      visualStyle: 'Obsidian dark background with brushed gold geometric lines, architectural silhouettes, and sleek KPI callouts',
      colors: ['#09090B', '#D4AF37', '#F5F5F4', '#52525B'],
      typography: 'Editorial serif with elegant numerals',
      aspectRatio: '4:5',
      tone: 'Prestigious, executive, and exclusive',
      complexity: 'Balanced'
    },
    sampleTopic: 'Global Urban Real Estate Investment Report 2026: rental yields, appreciation hotspots, and green buildings',
    sampleElements: 'Gold wireframe skyline silhouette, compass icon, minimalist architectural floorplan accents'
  },
];
