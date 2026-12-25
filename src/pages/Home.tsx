import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Package, Sparkles } from 'lucide-react';
import { canBuy } from '../utils/catalog';
import { callLink } from '../utils/contact';
import { productImageUrl } from '../utils/productImage';
import ProjectLinks from '../components/ProjectLinks';
import ProductCard from '../components/ProductCard';
import VideoHero from '../components/VideoHero';
import { fetchHomeBanner, type HomeBannerSettings } from '../services/homeBanner';
import { Product } from '../types';
import { useExperience } from '../contexts/ExperienceContext';
import { useData } from '../contexts/DataContext';

// Campagne locale à l’accueil. Les réglages enregistrés restent intacts.
// Une autre campagne ou un retour au carrousel garde la priorité.
function bannerForHome(settings: HomeBannerSettings, now = Date.now()): HomeBannerSettings {
  if (
    now < Date.parse('2026-12-22T00:00:00Z') ||
    now >= Date.parse('2026-12-26T00:00:00Z') ||
    settings.mode !== 'video' ||
    settings.title !== 'Sécurisez vos accès' ||
    settings.subtitle !== 'Des solutions de contrôle d’accès adaptées à votre site.' ||
    settings.button_label !== 'Découvrir les solutions' ||
    (settings.poster_url && settings.poster_url !== '/hero/securite-solutions.svg')
  ) return settings;

  return {
    mode: 'video',
    video_url: '/hero/secunologie-noel-2026-hikvision.mp4',
    poster_url: '/hero/secunologie-noel-2026-hikvision.jpg',
    title: 'À Noël, offrez la sécurité',
    subtitle: 'Installation à Abidjan.',
    button_label: 'Demander un devis gratuit',
    button_page: 'contact',
  };
}

interface HomeProps {
  onNavigate: (page: string, id?: string) => void;
  onViewProduct: (product: Product) => void;
}

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  showCopy?: boolean;
}

const heroSlides: HeroSlide[] = [
  {
    id: 'security-solutions',
    image: '/hero/securite-solutions.svg',
    alt: 'Montage de solutions de sécurité Secunologie',
  },
  {
    id: 'smart-attendance',
    image: '/hero/pointage-intelligent.svg',
    alt: 'Visuel de pointage intelligent Secunologie',
  },
  {
    id: 'secunologie-logo',
    image: '/hero/secunologie-logo-slide.svg',
    alt: 'Logo Secunologie Côte d’Ivoire',
    showCopy: true,
  },
];

const Home: React.FC<HomeProps> = ({ onNavigate, onViewProduct }) => {
  const { products, productsLoading, productsError } = useData();
  const featuredProducts = useMemo(() => {
    const available = products.filter(p => canBuy(p) && !!productImageUrl(p.image, p.name));
    const selection = new Set<Product>();
    for (const kind of [/^DS-2CD/i, /^DS-K1T/i, /^(?:i?DS-7|NVR |DVR )/i, /^cam[eé]ra/i]) {
      const match = available.find(p => kind.test(p.name));
      if (match) selection.add(match);
    }
    return [...selection, ...available.filter(p => !selection.has(p))].slice(0, 3);
  }, [products]);
  const { recentlyViewedProducts, lastAddedProduct } = useExperience();
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [banner, setBanner] = useState<HomeBannerSettings | null>(null);
  const videoBanner = banner?.mode === 'video' ? banner : null;

  useEffect(() => {
    const controller = new AbortController();
    fetchHomeBanner(controller.signal)
      .then(settings => {
        if (!controller.signal.aborted) setBanner(bannerForHome(settings));
      })
      .catch(() => {
        // The carousel remains available while the settings are unavailable.
      });
    return () => controller.abort();
  }, []);


  useEffect(() => {
    if (videoBanner) return;
    const interval = window.setInterval(() => {
      setActiveHeroIndex(currentIndex => (currentIndex + 1) % heroSlides.length);
    }, 10000);

    return () => window.clearInterval(interval);
  }, [videoBanner]);

  const preferredCategories = useMemo(() => {
    const categories = new Set<string>();
    recentlyViewedProducts.forEach(product => categories.add(product.category));
    if (lastAddedProduct) {
      categories.add(lastAddedProduct.category);
    }
    return Array.from(categories);
  }, [recentlyViewedProducts, lastAddedProduct]);

  const recommendedProducts = useMemo(() => products.filter(product =>
    preferredCategories.includes(product.category) && canBuy(product)
    && !recentlyViewedProducts.includes(product) && !featuredProducts.includes(product)
  ).slice(0, 6), [products, preferredCategories, recentlyViewedProducts, featuredProducts]);

  const recentlyViewedToShow = recentlyViewedProducts.slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50">
      {videoBanner ? (
        <VideoHero settings={videoBanner} onNavigate={page => onNavigate(page, page === 'contact' && /devis/i.test(videoBanner.button_label)
          ? (/Noël/i.test(videoBanner.title) ? 'noel' : 'devis') : undefined)} />
      ) : (
        <section className="relative min-h-[560px] overflow-hidden bg-brand-green-900 text-white">
          <div className="absolute inset-0">
            {heroSlides.map((slide, index) => (
              <div
                key={slide.id}
                role="img"
                aria-label={slide.alt}
                className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
                  index === activeHeroIndex ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ backgroundImage: `url(${slide.image})` }}
                aria-hidden={index !== activeHeroIndex}
              />
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/35" />
          <div className="relative max-w-7xl mx-auto min-h-[560px] px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex min-h-[560px] flex-col justify-between">
              <div className="grid flex-1 grid-cols-1 items-center lg:grid-cols-2">
                <div className="max-w-2xl">
                  {heroSlides[activeHeroIndex].showCopy ? (
                    <>
                      <div className="inline-flex items-center px-4 py-1 mb-4 rounded-full bg-white/10 text-sm backdrop-blur-sm">
                        <Sparkles className="h-4 w-4 text-orange-300 mr-2" />
                        Abidjan · Côte d’Ivoire
                      </div>
                      <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                        Sécurisez votre monde avec
                        <span className="text-orange-300"> SecunologieCI</span>
                      </h1>
                      <p className="text-xl mb-8 max-w-xl text-brand-green-100">
                        Nous étudions votre site, installons vos équipements et assurons leur maintenance.
                      </p>
                    </>
                  ) : (
                    <div className="hidden lg:block h-48" aria-hidden="true" />
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => onNavigate('catalog')}
                    className="bg-orange-700 text-white px-8 py-4 rounded-lg font-semibold hover:bg-orange-800 transition-colors flex items-center justify-center shadow-lg"
                  >
                    Voir le catalogue <ArrowRight className="ml-2 h-5 w-5" />
                  </button>
                  <button onClick={() => onNavigate('devis')} className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-brand-green-800 transition-colors flex items-center justify-center backdrop-blur-sm">
                    Préparer mon devis
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  {heroSlides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveHeroIndex(index)}
                      className={`h-2.5 rounded-full transition-all ${
                        index === activeHeroIndex ? 'w-10 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                      }`}
                      aria-label={`Afficher le slide ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <ProjectLinks />

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Équipements disponibles</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Retrouvez les prix du catalogue et demandez un devis avec installation pour chaque référence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {productsLoading ? (
              <div className="md:col-span-3 text-center text-gray-500 py-8">Chargement des produits phares...</div>
            ) : productsError ? (
              <div className="md:col-span-3 text-center text-red-600 py-8">Impossible de charger les produits phares.</div>
            ) : featuredProducts.length === 0 ? (
              <div className="md:col-span-3 text-center text-gray-500 py-8">
                Aucun produit disponible pour le moment.
              </div>
            ) : (
              featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} onViewDetails={onViewProduct} />
              ))
            )}
          </div>

          <div className="text-center">
            <button
              onClick={() => onNavigate('catalog')}
              className="bg-brand-green-800 text-white px-8 py-3 rounded-lg font-semibold hover:bg-brand-green-700 transition-colors"
            >
              Voir tous les produits
            </button>
          </div>
        </div>
      </section>

      {/* Recommended for you */}
      {recommendedProducts.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Recommandé pour vous</h2>
                <p className="text-gray-600">
                  Dans les catégories que vous avez consultées.
                </p>
              </div>
              <button
                onClick={() => onNavigate('catalog')}
                className="text-brand-green-800 hover:text-brand-green-700 font-medium flex items-center"
              >
                Explorer toutes les catégories <ArrowRight className="ml-2 h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-4 snap-x">
              {recommendedProducts.map(product => (
                <div key={product.id} className="min-w-[280px] snap-start">
                  <ProductCard product={product} onViewDetails={onViewProduct} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently viewed */}
      {recentlyViewedToShow.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6">
              <Package className="h-5 w-5 text-brand-green-800" />
              <h2 className="text-2xl font-semibold text-gray-900">Retrouvez vos derniers articles consultés</h2>
            </div>
            <div className="flex gap-6 overflow-x-auto pb-4 snap-x">
              {recentlyViewedToShow.map(product => (
                <div key={product.id} className="min-w-[260px] snap-start">
                  <ProductCard product={product} onViewDetails={onViewProduct} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t bg-white px-5 py-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="text-2xl font-bold text-brand-green-900">Votre système est déjà installé ?</h2>
            <p className="mt-2 max-w-xl text-slate-600">Faites vérifier la relecture des images, les alertes et les accès. Retrouvez nos prestations de maintenance et d’audit.</p>
          </div>
          <a href="/services" className="inline-flex items-center gap-2 rounded-lg border border-brand-green-800 px-5 py-3 font-semibold text-brand-green-900">
            Consulter les services <ArrowRight size={18} />
          </a>
        </div>
      </section>
      <section className="py-16 bg-brand-green-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Prêt à sécuriser votre espace ?</h2>
          <p className="text-xl mb-8 text-brand-green-100">
            Contactez nos experts pour un devis gratuit et personnalisé
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('devis')}
              className="bg-orange-700 text-white px-8 py-4 rounded-lg font-semibold hover:bg-orange-800 transition-colors"
            >
              Demander un devis
            </button>
            <a href={callLink} className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-brand-green-800 transition-colors">
              Nous appeler
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
