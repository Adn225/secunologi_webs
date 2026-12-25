import React, { useMemo, useState, useEffect } from 'react';
import { Search, History, Sparkles } from 'lucide-react';
import { useExperience } from '../contexts/ExperienceContext';
import { useData } from '../contexts/DataContext';

import { searchProducts } from '../utils/catalog';

interface SmartSearchBarProps {
  mobile?: boolean;
  onSearch: (term: string, category?: string | null) => void;
}

const DEFAULT_CATEGORY = 'Toutes les catégories';

const SmartSearchBar: React.FC<SmartSearchBarProps> = ({ onSearch, mobile }) => {
  const { products, productsLoading, productsError } = useData();
  const { recentSearches, trackSearch } = useExperience();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORY);
  const [showPanel, setShowPanel] = useState(false);

  const categories = useMemo(() => {
    return [DEFAULT_CATEGORY, ...new Set(products.map(product => product.category))];
  }, [products]);

  useEffect(() => {
    if (!categories.includes(category)) {
      setCategory(DEFAULT_CATEGORY);
    }
  }, [categories, category]);

  const filteredSuggestions = useMemo(() => {
    const scoped = category === DEFAULT_CATEGORY ? products : products.filter(p => p.category === category);
    return searchProducts(scoped, query).slice(0, 5);
  }, [products, query, category]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedCategory = category === DEFAULT_CATEGORY ? null : category;
    onSearch(query.trim(), normalizedCategory);
    if (query.trim()) {
      trackSearch(query);
    }
    setShowPanel(false);
  };

  const handleSuggestionClick = (term: string, suggestionCategory?: string) => {
    const normalizedCategory = suggestionCategory ?? (category === DEFAULT_CATEGORY ? null : category);
    setQuery(term);
    onSearch(term, normalizedCategory);
    if (term.trim()) {
      trackSearch(term);
    }
    setShowPanel(false);
  };

  const handleRecentSearchClick = (recentTerm: string) => {
    setQuery(recentTerm);
    onSearch(recentTerm, category === DEFAULT_CATEGORY ? null : category);
    trackSearch(recentTerm);
    setShowPanel(false);
  };

  return (
    <div className="relative w-full max-w-xl 2xl:max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="flex bg-white rounded-full shadow-inner focus-within:ring-2 focus-within:ring-brand-green-500 overflow-hidden"
      >
        <div className="hidden 2xl:flex items-center w-32 min-w-0 px-3 text-sm text-gray-600 border-r border-gray-200 bg-gray-50">
          <select aria-label="Catégorie de recherche"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full bg-transparent focus:outline-none truncate"
            disabled={productsLoading}
          >
            {categories.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1 min-w-0 flex items-center px-3 py-3">
          <Search className="h-5 w-5 text-gray-400 mr-3" />
          <input
            type="search" id={mobile ? 'mobile-search' : 'header-search'} aria-label="Rechercher dans le catalogue"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setShowPanel(true)}
            onBlur={() => window.setTimeout(() => setShowPanel(false), 120)}
            placeholder="Produit, marque, référence"
            className="w-full bg-transparent focus:outline-none text-sm"
          />
        </div>

        <button
          type="submit"
          aria-label="Rechercher" className="shrink-0 px-4 bg-brand-green-800 text-white text-sm font-semibold hover:bg-brand-green-900 transition-colors"
        >
          Rechercher
        </button>
      </form>



      {showPanel && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 z-40 p-4 max-h-[55dvh] overflow-auto break-words">
          {recentSearches.length > 0 && (
            <div className="mb-3">
              <div className="flex items-center text-xs font-semibold uppercase text-gray-400 mb-2">
                <History className="h-3 w-3 mr-2" />
                Recherches récentes
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map(recentTerm => (
                  <button
                    key={recentTerm}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleRecentSearchClick(recentTerm)}
                    className="px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-700 hover:bg-brand-green-50 hover:text-brand-green-700 transition-colors"
                  >
                    {recentTerm}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center text-xs font-semibold uppercase text-gray-400 mb-2">
            <Sparkles className="h-3 w-3 mr-2 text-orange-400" />
            Suggestions intelligentes
          </div>
          <ul className="space-y-2">
            {productsError && (
              <li className="text-sm text-red-600 text-center py-2">{productsError}</li>
            )}
            {!productsError && productsLoading && (
              <li className="text-sm text-gray-500 text-center py-2">Chargement des suggestions...</li>
            )}
            {!productsError && !productsLoading && filteredSuggestions.length === 0 && (
              <li className="text-sm text-gray-500 text-center py-2">
                Aucun produit correspondant. Essayez un autre terme.
              </li>
            )}
            {!productsError && filteredSuggestions.length > 0 && (
              filteredSuggestions.map(product => (
                <li key={product.id}>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => handleSuggestionClick(product.name, product.category)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-brand-green-50 transition-colors"
                  >
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">
                      {[product.brand, product.category].filter(Boolean).join(' · ')}
                    </p>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SmartSearchBar;
