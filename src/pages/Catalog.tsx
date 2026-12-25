import React, { useState, useMemo, useEffect } from 'react';
import { searchProducts, unitPrice } from '../utils/catalog';
import { Filter, Grid, List, Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { Product } from '../types';
import { useExperience } from '../contexts/ExperienceContext';
import { useData } from '../contexts/DataContext';

interface CatalogProps {
  onViewProduct: (product: Product) => void;
}

const Catalog: React.FC<CatalogProps> = ({ onViewProduct }) => {
  const { products, productsLoading, productsError } = useData();
  const [searchTerm, setSearchTerm] = useState(() => new URLSearchParams(location.search).get('q') || '');
  const [page, setPage] = useState(1);
  const [mode, setMode] = useState('all');
  const pageSize = 24;
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 0]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const { globalSearch, clearGlobalSearch, recentSearches, trackSearch } = useExperience();

  const brands = useMemo(() => [...new Set(products.map(p => p.brand).filter(Boolean))].sort((a,b) => a.localeCompare(b, 'fr')), [products]);
  const categories = useMemo(() => [...new Set(products.map(p => p.category))].sort((a,b) => a.localeCompare(b, 'fr')), [products]);
  const maxProductPrice = useMemo(
    () => products.reduce((currentMax, product) => Math.max(currentMax, unitPrice(product) ?? 0), 0),
    [products],
  );

  useEffect(() => {
    setPriceRange((currentPriceRange) => {
      if (maxProductPrice === 0) {
        return currentPriceRange;
      }

      if (currentPriceRange[1] === 0 || currentPriceRange[1] > maxProductPrice) {
        return [0, maxProductPrice];
      }

      return currentPriceRange;
    });
  }, [maxProductPrice]);

  useEffect(() => {
    if (!globalSearch) return;
    setPage(1);
    setMode('all');
    setSelectedBrand('');
    setPriceRange([0, maxProductPrice]);
    setSearchTerm(globalSearch.term);
    setSelectedCategory(globalSearch.category ?? '');
    clearGlobalSearch();
  }, [globalSearch, clearGlobalSearch, maxProductPrice]);

  useEffect(() => { setPage(1); }, [searchTerm, selectedBrand, selectedCategory, priceRange, mode]);

  const filteredProducts = useMemo(() => {
    const scoped = products.filter(p => {
      const price = unitPrice(p);
      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (mode === 'quote') return price === null;
      if (mode === 'stock' && (!p.instock || price === null)) return false;
      if (mode === 'promo' && !p.promo_price) return false;
      return price === null ? priceRange[1] === maxProductPrice : price <= priceRange[1];
    });
    return searchProducts(scoped, searchTerm);
  }, [products, searchTerm, selectedBrand, selectedCategory, priceRange, maxProductPrice, mode]);

  const pages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const current = Math.min(page, pages);
  const goTo = (target: number) => {
    setPage(target);
    document.getElementById('results')?.scrollIntoView();
  };
  const groupedProducts = useMemo(() => {
    const grouped = new Map<string, Product[]>();
    filteredProducts.slice((current - 1) * pageSize, current * pageSize).forEach((product) => {
      const key = product.category || 'Autres produits';
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)?.push(product);
    });

    return Array.from(grouped.entries());
  }, [filteredProducts, current]);

  const clearFilters = () => {
    setMode('all');
    setSelectedBrand('');
    setSelectedCategory('');
    setPriceRange([0, maxProductPrice]);
    setSearchTerm('');
  };

  const handleApplyRecentSearch = (term: string) => {
    setSearchTerm(term);
    trackSearch(term);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Catalogue produits</h1>
          <p className="text-gray-600">
            Découvrez notre gamme complète de solutions de sécurité électronique, classée par catégorie.
          </p>
        </div>

        {/* Search and View Toggle */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="search" aria-label="Rechercher un produit" onKeyDown={e => { if (e.key === 'Enter') trackSearch(searchTerm); }}
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters} className="lg:hidden flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtres
            </button>
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                aria-label="Grille" onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-brand-green-800 text-white' : 'bg-white text-gray-600'}`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                aria-label="Liste" onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-brand-green-800 text-white' : 'bg-white text-gray-600'}`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {recentSearches.length > 0 && (
          <div className="mb-6">
            <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">Inspiré de vos recherches</p>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map(recentTerm => (
                <button
                  key={recentTerm}
                  onClick={() => handleApplyRecentSearch(recentTerm)}
                  className="px-3 py-1 text-sm rounded-full border border-gray-200 bg-white text-gray-700 hover:border-brand-green-500 hover:text-brand-green-800 transition-colors"
                  type="button"
                >
                  {recentTerm}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className={`w-full lg:w-60 shrink-0 space-y-6 self-start lg:sticky lg:top-24 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white p-6 rounded-lg shadow lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
              <h2 className="font-semibold mb-4">Filtres</h2>
              <label className="block text-sm font-medium text-gray-700 mb-6">Offres
                <select value={mode} onChange={e => setMode(e.target.value)} className="mt-1 block w-full rounded-lg border px-3 py-2">
                  <option value="all">Toutes les offres</option>
                  <option value="stock">Achat en ligne</option>
                  <option value="promo">Promotions</option>
                  <option value="quote">Sur devis</option>
                </select>
              </label>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Marque
                </label>
                <select
                  aria-label="Marque" value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
                >
                  <option value="">Toutes les marques</option>
                  {brands.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Catégorie
                </label>
                <select
                  aria-label="Catégorie" value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-green-500 focus:border-transparent"
                >
                  <option value="">Toutes les catégories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prix (FCFA)
                </label>
                <div className="space-y-2">
                  <input
                    type="range" aria-label="Prix maximum" disabled={mode === 'quote'}
                    min="0"
                    max={maxProductPrice || 1}
                    step="any"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, Number(e.target.value)])}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Plafond</span>
                    <span>{priceRange[1].toLocaleString()} FCFA</span>
                  </div>
                </div>
              </div>

              <button
                onClick={clearFilters}
                className="w-full text-brand-green-800 hover:text-brand-green-700 font-medium"
              >
                Réinitialiser les filtres
              </button>
            </div>
          </div>

          <div id="results" className="flex-1 min-w-0 scroll-mt-24">
            <div className="mb-4 flex flex-wrap gap-2 justify-between items-center">
              <a className="text-brand-green-900 font-semibold underline" href="/devis">Faire étudier mon projet</a>
              <p className="text-gray-600">
                {productsLoading ? 'Chargement des produits…' : `${filteredProducts.length} produit${filteredProducts.length !== 1 ? 's' : ''} · Page ${current} sur ${pages}`}
              </p>
              {productsError && <p className="text-sm text-red-600">{productsError}</p>}
            </div>

            {productsLoading ? (
              <div className="text-center py-12 text-gray-500">Chargement du catalogue...</div>
            ) : productsError ? (
              <div className="text-center py-12 text-red-600">Impossible d'afficher les produits pour le moment.</div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Aucun produit trouvé avec ces critères.</p>
                <button className="my-4 text-brand-green-900 underline" onClick={clearFilters}>Tout afficher</button>
                <p><a href="/devis" className="inline-block rounded-lg bg-brand-green-800 p-3 font-semibold text-white">Décrire mon besoin</a></p>
              </div>
            ) : (
              <div className="space-y-8">
                {groupedProducts.map(([category, categoryProducts]) => (
                  <section key={category} aria-label={`Catégorie ${category}`}>
                    <h2 className="text-xl font-bold text-gray-900 mb-4">{category}</h2>
                    <div
                      className={`grid gap-6 ${
                        viewMode === 'grid'
                          ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                          : 'grid-cols-1'
                      }`}
                    >
                      {categoryProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onViewDetails={onViewProduct}
                        />
                      ))}
                    </div>
                  </section>
                ))}
                {pages > 1 && <nav aria-label="Pages du catalogue" className="flex flex-wrap items-center justify-center gap-3 pb-12 text-sm font-semibold text-brand-green-900">
                  <button disabled={current === 1} className="rounded-lg border bg-white p-3 disabled:opacity-40" onClick={() => goTo(current - 1)}>Précédent</button>
                  <select aria-label="Page du catalogue" className="rounded-lg border p-3" value={current} onChange={e => goTo(Number(e.target.value))}>
                    {Array.from({ length: pages }, (_, i) => <option key={i} value={i + 1}>{i + 1} / {pages}</option>)}
                  </select>
                  <button disabled={current === pages} className="rounded-lg border bg-white p-3 disabled:opacity-40" onClick={() => goTo(current + 1)}>Suivant</button>
                </nav>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Catalog;
