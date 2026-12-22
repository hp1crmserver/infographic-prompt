import React from 'react';
import { Layers, Sparkles, PieChart, BarChart3, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { GeneratedPromptResult, AppColorsConfig } from '../types';
import { SOCIAL_ASPECT_RATIOS, SIGNATURE_FONTS, getActiveSocialAccounts } from '../data/presets';
import { SocialIcon } from './SocialIcon';

interface LayoutWireframePreviewProps {
  result: GeneratedPromptResult | null;
  darkMode: boolean;
  appColors: AppColorsConfig;
  activeSlideIndex?: number;
}

function getCssAspectRatio(ratioStr: string): string {
  const parts = ratioStr.split(':');
  if (parts.length !== 2) return '16 / 9';
  const w = parseFloat(parts[0]);
  const h = parseFloat(parts[1]);
  if (!w || !h) return '16 / 9';
  return `${w} / ${h}`;
}

export const LayoutWireframePreview: React.FC<LayoutWireframePreviewProps> = ({
  result,
  darkMode,
  appColors,
  activeSlideIndex = 0,
}) => {
  if (!result) {
    return (
      <div className={`p-8 rounded-2xl border text-center ${
        darkMode ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
      }`}>
        <Layers className="w-12 h-12 mx-auto mb-3 opacity-40" style={{ color: appColors.primary }} />
        <h3 className="font-semibold text-sm">Visual Wireframe Preview</h3>
        <p className="text-xs mt-1">Generate an infographic prompt to preview its structural layout blueprint, signature, social handle & color scheme.</p>
      </div>
    );
  }

  const { brandStyle, layoutBlueprint, title, topic, additionalElements } = result;
  const slides = result.slides && result.slides.length > 1 ? result.slides : null;
  const safeSlideIdx = slides ? Math.min(slides.length - 1, Math.max(0, activeSlideIndex)) : 0;
  const activeSlide = slides ? slides[safeSlideIdx] : null;
  const currentLang: 'es' | 'en' = result.outputLanguage || 'es';
  const displayTitle = activeSlide
    ? currentLang === 'en' && activeSlide.translatedTitle
      ? activeSlide.translatedTitle
      : activeSlide.title
    : title || topic;

  const activeRatio = result.aspectRatio || brandStyle.aspectRatio || '16:9';
  const ratioMeta = SOCIAL_ASPECT_RATIOS.find(r => r.value === activeRatio);
  const sigFontMeta = SIGNATURE_FONTS.find(f => f.id === brandStyle.signatureFont);

  const safeColors = Array.isArray(brandStyle?.colors) ? brandStyle.colors : [];
  const primaryColor = safeColors[0] || '#3B82F6';
  const secondaryColor = safeColors[1] || '#10B981';
  const accentColor = safeColors[2] || '#F59E0B';
  const bgColor = safeColors[3] || (darkMode ? '#0F172A' : '#F8FAFC');

  const sections =
    activeSlide?.layoutSections && activeSlide.layoutSections.length > 0
      ? activeSlide.layoutSections
      : layoutBlueprint?.sections || ['Header & Summary', 'Core Metric 1', 'Core Metric 2', 'Process Flow', 'Footer'];

  const [wStr, hStr] = activeRatio.split(':');
  const isVertical = parseFloat(wStr) < parseFloat(hStr);

  return (
    <div className={`rounded-2xl border overflow-hidden ${
      darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      {/* Header Bar */}
      <div className={`px-5 py-3.5 border-b flex items-center justify-between ${
        darkMode ? 'bg-slate-800/50 border-slate-800' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4" style={{ color: appColors.primary }} />
          <span className="font-bold text-xs uppercase tracking-wider">Infographic Layout Blueprint</span>
        </div>
        <div className="flex items-center space-x-1.5">
          {safeColors.map((c, idx) => (
            <span key={idx} className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>

      {/* Wireframe Canvas Mockup */}
      <div className="p-6">
        <div className="flex justify-center">
          <div 
            className="w-full max-h-[400px] rounded-xl p-5 flex flex-col justify-between shadow-inner relative overflow-hidden border border-white/10"
            style={{
              aspectRatio: getCssAspectRatio(activeRatio),
              maxWidth: isVertical ? '265px' : '100%',
              backgroundColor: bgColor,
              color: darkMode ? '#F8FAFC' : '#1E293B',
            }}
          >
            {/* Subtle grid pattern background */}
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]" />

            {/* Infographic Header */}
            <div className="relative z-10 flex items-center justify-between border-b pb-2.5 border-current/10">
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded inline-block" style={{ backgroundColor: `${primaryColor}22`, color: primaryColor }}>
                    {brandStyle.brandName || 'INFOGRAPHIC'}
                  </span>
                  {activeSlide && slides && (
                    <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded inline-block text-white" style={{ backgroundColor: secondaryColor }}>
                      {activeSlide.slideNumber}/{slides.length}
                    </span>
                  )}
                </div>
                <h3 className="font-extrabold text-sm mt-1 line-clamp-1">{displayTitle}</h3>
              </div>
              <div className="flex items-center space-x-1 shrink-0">
                <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: accentColor }} />
                <span className="text-[10px] font-mono opacity-80">{activeRatio}</span>
              </div>
            </div>

            {/* Infographic Body Grid Sections */}
            <div className={`relative z-10 grid gap-2.5 my-2 ${isVertical ? 'grid-cols-1' : 'grid-cols-3'}`}>
              {sections.slice(0, 3).map((sec, idx) => (
                <div 
                  key={idx}
                  className="p-2.5 rounded-lg border backdrop-blur-sm flex flex-col justify-between"
                  style={{ 
                    backgroundColor: idx === 0 ? `${primaryColor}15` : idx === 1 ? `${secondaryColor}15` : `${accentColor}15`,
                    borderColor: idx === 0 ? `${primaryColor}40` : idx === 1 ? `${secondaryColor}40` : `${accentColor}40`
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold truncate">{sec}</span>
                    {idx === 0 ? <BarChart3 className="w-3.5 h-3.5 shrink-0" style={{ color: primaryColor }} /> : 
                     idx === 1 ? <PieChart className="w-3.5 h-3.5 shrink-0" style={{ color: secondaryColor }} /> : 
                     <ArrowUpRight className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />}
                  </div>
                  <div className="h-5 rounded bg-current/10 flex items-center px-2">
                    <div className="w-3/4 h-1.5 rounded-full bg-current opacity-40" />
                  </div>
                </div>
              ))}
            </div>

            {/* Infographic Footer Flow with Signature & Social Handle */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-current/10 text-[10px] opacity-90">
              <div className="flex items-center space-x-1 truncate">
                <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                <span className="truncate">{brandStyle.styleName || 'Clean Vector Layout'}</span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {brandStyle.signatureText && (
                  <span className={`${sigFontMeta?.previewClass || 'italic font-serif'} opacity-90`}>
                    {brandStyle.signatureText}
                  </span>
                )}
                {getActiveSocialAccounts(brandStyle).map((acc) => (
                  <span key={acc.id} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-current/10 font-medium">
                    <SocialIcon platform={acc.platform} className="w-2.5 h-2.5" />
                    <span>{acc.handle}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Platforms & Additional Elements Badges */}
        {ratioMeta && (
          <div className={`mt-4 p-2.5 rounded-xl border text-xs ${
            darkMode ? 'bg-slate-800/40 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}>
            <span className="font-semibold">Formato {ratioMeta.label} ({ratioMeta.dimensions}):</span>{' '}
            <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>{ratioMeta.platforms}</span>
          </div>
        )}

        {additionalElements && (
          <div className={`mt-2.5 p-2.5 rounded-xl border text-xs ${
            darkMode ? 'bg-slate-800/40 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}>
            <span className="font-semibold">Elementos / Personajes:</span>{' '}
            <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>{additionalElements}</span>
          </div>
        )}

        {/* Section Breakdown Chips */}
        <div className="mt-4">
          <span className={`text-xs font-semibold uppercase tracking-wider block mb-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Suggested Layout Sections
          </span>
          <div className="flex flex-wrap gap-2">
            {sections.map((sec, idx) => (
              <span 
                key={idx}
                className={`text-xs px-3 py-1 rounded-lg border font-medium ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                {idx + 1}. {sec}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
