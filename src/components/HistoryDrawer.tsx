import React, { useState } from 'react';
import { X, History, Trash2, Search, ArrowRight, Star, Clock } from 'lucide-react';
import { GeneratedPromptResult } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: GeneratedPromptResult[];
  onSelectHistoryItem: (item: GeneratedPromptResult) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
  onToggleFavorite: (id: string) => void;
  darkMode: boolean;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectHistoryItem,
  onDeleteHistoryItem,
  onClearHistory,
  onToggleFavorite,
  darkMode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFavorites, setFilterFavorites] = useState(false);

  if (!isOpen) return null;

  const q = searchQuery.toLowerCase();
  const filteredHistory = history.filter(item => {
    if (!item || typeof item !== 'object') return false;
    const matchesSearch =
      (item.topic || '').toLowerCase().includes(q) ||
      (item.title || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q);
    const matchesFav = filterFavorites ? Boolean(item.isFavorite) : true;
    return matchesSearch && matchesFav;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-md h-full flex flex-col shadow-2xl border-l ${
        darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-700/50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Generation History</h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {history.length} saved prompt generations
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className={`p-2 rounded-lg hover:bg-slate-800 transition-colors ${darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-4 border-b border-slate-700/30 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search past topics, titles..."
              className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={() => setFilterFavorites(!filterFavorites)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                filterFavorites
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-500'
                  : darkMode ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${filterFavorites ? 'fill-amber-500 text-amber-500' : ''}`} />
              <span>Favorites Only</span>
            </button>

            {history.length > 0 && (
              <button
                onClick={onClearHistory}
                className="flex items-center space-x-1 text-xs text-rose-400 hover:text-rose-300 font-medium px-2 py-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-16 px-4">
              <Clock className="w-12 h-12 mx-auto text-slate-600 mb-3 opacity-50" />
              <p className="text-sm font-medium">No history items found</p>
              <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Generate prompts to automatically save them to your history drawer.
              </p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border transition-all group ${
                  darkMode ? 'border-slate-800 bg-slate-800/40 hover:bg-slate-800' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 truncate">
                      {item.category || 'General'}
                    </span>
                    {((item.slides?.length || item.slideCount || 1) > 1) && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20 shrink-0">
                        {item.slides?.length || item.slideCount} slides
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      className="p-1 rounded hover:bg-slate-700/50 cursor-pointer"
                      title="Favorito"
                    >
                      <Star className={`w-3.5 h-3.5 ${item.isFavorite ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteHistoryItem(item.id);
                      }}
                      className="p-1 rounded text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Eliminar este proyecto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className={`text-[10px] pl-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}
                    </span>
                  </div>
                </div>

                <h3 className="font-semibold text-sm mb-1 line-clamp-1">{item.title || item.topic}</h3>
                <p className={`text-xs line-clamp-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {item.topic}
                </p>

                <div className="mt-3 pt-2.5 border-t border-slate-700/30 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-indigo-400">{item.brandStyle?.styleName || 'Default'}</span>
                  <button
                    onClick={() => {
                      onSelectHistoryItem(item);
                      onClose();
                    }}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                  >
                    <span>Load</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
