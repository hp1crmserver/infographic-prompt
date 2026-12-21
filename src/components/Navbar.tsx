import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, History, Bookmark, Palette, Sun, Moon, Monitor, Paintbrush, RotateCcw, Check } from 'lucide-react';
import { AppColorsConfig, ThemeMode } from '../types';
import { APP_VERSION, APP_COLOR_PRESETS, DEFAULT_APP_COLORS } from '../data/presets';

interface NavbarProps {
  darkMode: boolean;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  appColors: AppColorsConfig;
  setAppColors: React.Dispatch<React.SetStateAction<AppColorsConfig>>;
  onOpenHistory: () => void;
  onOpenPresets: () => void;
  onOpenBrandKit: () => void;
  historyCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  themeMode,
  setThemeMode,
  appColors,
  setAppColors,
  onOpenHistory,
  onOpenPresets,
  onOpenBrandKit,
  historyCount,
}) => {
  const [isColorMenuOpen, setIsColorMenuOpen] = useState(false);
  const colorMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (colorMenuRef.current && !colorMenuRef.current.contains(e.target as Node)) {
        setIsColorMenuOpen(false);
      }
    };
    if (isColorMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isColorMenuOpen]);

  const cycleThemeMode = () => {
    const order: ThemeMode[] = ['dark', 'light', 'system'];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(next);
  };

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
      darkMode ? 'bg-slate-900/85 border-slate-800 text-white' : 'bg-white/85 border-slate-200 text-slate-900'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        
        {/* Logo, Title & Version 1.0 */}
        <div className="flex items-center space-x-3 min-w-0">
          <div
            className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center shadow-lg"
            style={{
              backgroundImage: `linear-gradient(135deg, ${appColors.primary}, ${appColors.secondary})`,
              boxShadow: `0 8px 20px -4px ${appColors.primary}55`,
            }}
          >
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base sm:text-lg tracking-tight flex items-center gap-1.5 flex-wrap">
              <span className="truncate">InfographicPrompt</span>
              <span
                className="text-[11px] px-2 py-0.5 rounded-full font-semibold border"
                style={{
                  backgroundColor: `${appColors.primary}18`,
                  color: appColors.primary,
                  borderColor: `${appColors.primary}35`,
                }}
              >
                PRO
              </span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                  darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
                }`}
              >
                {APP_VERSION}
              </span>
            </h1>
            <p className={`text-xs truncate hidden sm:block ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Multi-Engine AI Infographic Prompt Studio & Brand Suite
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          <button
            onClick={onOpenBrandKit}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              darkMode 
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title="Brand Identity & Style Studio"
          >
            <Palette className="w-4 h-4" style={{ color: appColors.primary }} />
            <span className="hidden md:inline">Brand & Style</span>
          </button>

          <button
            onClick={onOpenPresets}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              darkMode 
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title="Templates & Presets"
          >
            <Bookmark className="w-4 h-4 text-emerald-500" />
            <span className="hidden md:inline">Presets</span>
          </button>

          <button
            onClick={onOpenHistory}
            className={`relative flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              darkMode 
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title="Generation History"
          >
            <History className="w-4 h-4 text-amber-500" />
            <span className="hidden md:inline">History</span>
            {historyCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold"
                style={{ backgroundColor: appColors.primary }}
              >
                {historyCount}
              </span>
            )}
          </button>

          {/* App Colors Customizer Dropdown */}
          <div className="relative" ref={colorMenuRef}>
            <button
              onClick={() => setIsColorMenuOpen(prev => !prev)}
              className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                darkMode 
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' 
                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
              }`}
              title="Personalizar colores de la app"
            >
              <Paintbrush className="w-4 h-4" style={{ color: appColors.secondary }} />
              <span className="hidden lg:inline">Colores App</span>
              <span className="flex -space-x-1">
                <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: appColors.primary }} />
                <span className="w-2.5 h-2.5 rounded-full border border-white/40" style={{ backgroundColor: appColors.secondary }} />
              </span>
            </button>

            {isColorMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-72 rounded-2xl border shadow-2xl p-4 z-50 ${
                  darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-700/30">
                  <span className="text-xs font-bold uppercase tracking-wider">Personalizar Colores de la App</span>
                  <button
                    onClick={() => setAppColors(DEFAULT_APP_COLORS)}
                    className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      darkMode ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
                    }`}
                    title="Restaurar colores originales"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Presets */}
                <div className="mb-3">
                  <span className={`text-[11px] block mb-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Combinaciones Predefinidas
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {APP_COLOR_PRESETS.map((preset) => {
                      const isSelected = appColors.primary.toLowerCase() === preset.primary.toLowerCase() &&
                                         appColors.secondary.toLowerCase() === preset.secondary.toLowerCase();
                      return (
                        <button
                          key={preset.id}
                          onClick={() => setAppColors({ primary: preset.primary, secondary: preset.secondary })}
                          className={`flex items-center justify-between p-2 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${
                            isSelected
                              ? darkMode ? 'bg-slate-800 border-white/40' : 'bg-slate-100 border-slate-400'
                              : darkMode ? 'bg-slate-800/40 border-slate-800 hover:bg-slate-800' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span className="truncate mr-1">{preset.name}</span>
                          <span className="flex items-center -space-x-1 shrink-0">
                            <span className="w-3 h-3 rounded-full border border-white/30" style={{ backgroundColor: preset.primary }} />
                            <span className="w-3 h-3 rounded-full border border-white/30" style={{ backgroundColor: preset.secondary }} />
                            {isSelected && <Check className="w-3 h-3 ml-1.5 text-emerald-500" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Pickers */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-700/30">
                  <div>
                    <label className={`text-[11px] block mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Color Primario
                    </label>
                    <div className={`flex items-center gap-2 p-1.5 rounded-lg border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <input
                        type="color"
                        value={appColors.primary}
                        onChange={(e) => setAppColors(prev => ({ ...prev, primary: e.target.value }))}
                        className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-[11px] font-mono uppercase">{appColors.primary}</span>
                    </div>
                  </div>
                  <div>
                    <label className={`text-[11px] block mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      Color Secundario
                    </label>
                    <div className={`flex items-center gap-2 p-1.5 rounded-lg border ${
                      darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <input
                        type="color"
                        value={appColors.secondary}
                        onChange={(e) => setAppColors(prev => ({ ...prev, secondary: e.target.value }))}
                        className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-[11px] font-mono uppercase">{appColors.secondary}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Theme Mode Toggle: Dark / Light / System */}
          <button
            onClick={cycleThemeMode}
            className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
              darkMode 
                ? 'bg-slate-800 border-slate-700 text-yellow-400 hover:bg-slate-700' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
            title={`Modo actual: ${themeMode === 'dark' ? 'Oscuro' : themeMode === 'light' ? 'Claro' : 'Sistema'} (clic para cambiar)`}
          >
            {themeMode === 'dark' && <Moon className="w-4 h-4" />}
            {themeMode === 'light' && <Sun className="w-4 h-4 text-amber-500" />}
            {themeMode === 'system' && <Monitor className="w-4 h-4 text-sky-400" />}
            <span className="hidden xl:inline capitalize">{themeMode}</span>
          </button>
        </div>

      </div>
    </header>
  );
};
