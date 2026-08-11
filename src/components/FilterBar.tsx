import React from 'react';
import { Search, X, Star, LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { CategoryType, FilterState, SortOption, ViewMode } from '../types';

interface FilterBarProps {
  filters: FilterState;
  viewMode: ViewMode;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onViewModeChange: (mode: ViewMode) => void;
  categories: CategoryType[];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  viewMode,
  onFilterChange,
  onViewModeChange,
  categories,
}) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
      {/* Top Row: Search Input + Sort + View Mode */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            id="search-contacts-input"
            value={filters.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            placeholder="Buscar por nome, e-mail, telefone ou empresa..."
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          {filters.searchQuery && (
            <button
              onClick={() => onFilterChange({ searchQuery: '' })}
              id="clear-search-btn"
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Select & View Mode */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ordenar:</span>
          </div>

          <select
            id="sort-contacts-select"
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as SortOption })}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="name_asc">Nome (A - Z)</option>
            <option value="name_desc">Nome (Z - A)</option>
            <option value="date_desc">Mais recentes primeiro</option>
            <option value="date_asc">Mais antigos primeiro</option>
          </select>

          {/* View Mode Toggle Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => onViewModeChange('grid')}
              id="view-mode-grid-btn"
              className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-indigo-600 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Visualização em Grade"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              id="view-mode-list-btn"
              className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-indigo-600 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Visualização em Lista"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>

      {/* Bottom Row: Category Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-1 text-xs">
        {categories.map((cat) => {
          const isActive = filters.category === cat;
          return (
            <button
              key={cat}
              onClick={() => onFilterChange({ category: cat })}
              id={`filter-category-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              className={`whitespace-nowrap px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'Favoritos' && <Star className={`w-3.5 h-3.5 ${isActive ? 'fill-white' : 'fill-amber-400 text-amber-500'}`} />}
              <span>{cat}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
