export type ImageEngineId =
  | 'generic'
  | 'midjourney'
  | 'dalle3'
  | 'flux'
  | 'stableDiffusion'
  | 'imagen3'
  | 'ideogram'
  | 'recraft'
  | 'firefly'
  | 'leonardo'
  | 'playground';

export type EngineSelection = 'all' | ImageEngineId;

export type ThemeMode = 'dark' | 'light' | 'system';

export type SocialPlatformId =
  | 'none'
  | 'instagram'
  | 'x'
  | 'linkedin'
  | 'tiktok'
  | 'youtube'
  | 'facebook'
  | 'threads'
  | 'pinterest'
  | 'github'
  | 'website';

export interface SocialAccount {
  id: string;
  platform: SocialPlatformId;
  handle: string;
}

export interface AppColorsConfig {
  primary: string;
  secondary: string;
}

export interface BrandStyleConfig {
  styleName: string;
  visualStyle: string;
  colors: string[];
  typography: string;
  aspectRatio: string;
  tone: string;
  brandName: string;
  complexity: 'Minimal' | 'Balanced' | 'Data-Dense';
  lighting: string;
  signatureText?: string;
  signatureFont?: string;
  socialPlatform?: SocialPlatformId;
  socialHandle?: string;
  socialAccounts?: SocialAccount[];
}

export interface EnginePromptData {
  prompt: string;
  parameters: string;
  negativePrompt?: string;
}

export interface SlidePromptResult {
  slideNumber: number;
  title: string;
  focus: string;
  engines: Partial<Record<ImageEngineId, EnginePromptData>>;
  translatedTitle?: string;
  translatedFocus?: string;
  translatedEngines?: Partial<Record<ImageEngineId, EnginePromptData>>;
  layoutSections?: string[];
}

export interface GeneratedPromptResult {
  id: string;
  timestamp: number;
  topic: string;
  category: string;
  additionalElements?: string;
  aspectRatio: string;
  selectedEngine: EngineSelection;
  slideCount?: number;
  slides?: SlidePromptResult[];
  brandStyle: BrandStyleConfig;
  title: string;
  coreConcept: string;
  engines: Partial<Record<ImageEngineId, EnginePromptData>>;
  outputLanguage?: 'es' | 'en';
  translatedTitle?: string;
  translatedCoreConcept?: string;
  translatedEngines?: Partial<Record<ImageEngineId, EnginePromptData>>;
  layoutBlueprint?: {
    sections: string[];
    colorPaletteSuggestions: string[];
    typographyRecommendation: string;
  };
  tags: string[];
  isFavorite: boolean;
}

export interface FormSettingsSnapshot {
  topic: string;
  category: string;
  customInstructions: string;
  additionalElements: string;
  aspectRatio: string;
  selectedEngine: EngineSelection;
  slideCount: number;
}

export interface PresetSelectionPayload {
  name: string;
  brandStyle: Partial<BrandStyleConfig>;
  sampleTopic: string;
  category?: string;
  sampleElements?: string;
  customInstructions?: string;
  selectedEngine?: EngineSelection;
  slideCount?: number;
  isCustomPreset?: boolean;
}

export interface PresetTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  brandStyle: Partial<BrandStyleConfig>;
  sampleTopic: string;
  sampleElements?: string;
  customInstructions?: string;
  selectedEngine?: EngineSelection;
  slideCount?: number;
}

export interface AspectRatioOption {
  value: string;
  label: string;
  platforms: string;
  dimensions: string;
  group: 'Social Vertical & Stories' | 'Social Feed & Portrait' | 'Square & Classic' | 'Widescreen & Banners' | 'Infographic Long';
}

export interface ImageEngineOption {
  id: ImageEngineId;
  name: string;
  shortName: string;
  badgeColor: string;
  description: string;
  defaultParams: string;
}
