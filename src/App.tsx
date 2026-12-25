import ProtectedRoute from './components/ProtectedRoute';
import { useState, useEffect, lazy, Suspense } from 'react';
import Header from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';
import { CartProvider } from './contexts/CartContext';
import { DataProvider } from './contexts/DataContext';
import { ExperienceProvider, useExperience } from './contexts/ExperienceContext';
import { Product } from './types';
import ProductDetailsModal from './components/ProductDetailsModal';
import { useData } from './contexts/DataContext';
import { productPath, callLink } from './utils/contact';
import { canBuy, unitPrice } from './utils/catalog';
import { findProject } from './utils/projects';
import { productImageUrl } from './utils/productImage';
import logo from './assets/logo.svg';
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Project = lazy(() => import('./pages/Project'));

const Home = lazy(() => import('./pages/Home'));
const Catalog = lazy(() => import('./pages/Catalog'));
const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogArticle = lazy(() => import('./pages/BlogArticle'));
const Contact = lazy(() => import('./pages/Contact'));
const Cart = lazy(() => import('./pages/Cart'));
const Account = lazy(() => import('./pages/Account'));
const Signup = lazy(() => import('./pages/Signup'));

const pages = {
  home: ['Sécurité électronique à Abidjan', 'Étude, installation et maintenance de caméras, alarmes, vidéophones et contrôle d’accès en Côte d’Ivoire.'],
  catalog: ['Catalogue et prix', 'Recherchez une référence, consultez sa disponibilité ou demandez un devis avec installation.'],
  services: ['Installation et maintenance à Abidjan', 'Étude de site, installation, audit et maintenance de vos équipements de sécurité.'],
  about: ['Notre équipe en Côte d’Ivoire', 'Découvrez Secunologie, nos métiers et notre adresse à Abobo-Té.'],
  blog: ['Conseils et actualités', 'Découvrez nos conseils pour choisir et entretenir vos équipements.'],
  'blog-article': ['Conseils de sécurité', 'Les conseils de Secunologie en Côte d’Ivoire.'],
  contact: ['Contact et demande de devis', 'Contactez notre équipe à Abidjan par téléphone, WhatsApp ou formulaire.'],
  devis: ['Préparer mon devis', 'Décrivez votre site et préparez une demande de devis sans créer de compte.'],
  solutions: ['Solutions par projet', 'Découvrez les solutions pour votre site en Côte d’Ivoire.'],
  account: ['Espace client', 'Vos demandes et vos commandes.'],
  cart: ['Panier', 'Vérifiez votre sélection et préparez un devis.'],
  signup: ['Créer un compte', 'Créez votre espace client.'],
  admin: ['Administration', 'Administration Secunologie.'],
};
type Page = keyof typeof pages;

function readRoute() {
  const [first, second] = location.pathname.replace(/^\/+/, '').split('/');
  const key = first.toLowerCase();
  let id = '';
  try { id = decodeURIComponent(second || ''); } catch { /* Lien mal formé */ }
  const page: Page = key === 'blog' && id ? 'blog-article'
    : Object.prototype.hasOwnProperty.call(pages, key) ? key as Page : 'home';
  const productId = page === 'catalog' ? id : '';
  const background = productId && history.state?.fromHome ? 'home' : page;
  return { page: background, id, productId, query: location.search };
}

function AppShell() {
  const [route, setRoute] = useState(readRoute);
  const [draft, setDraft] = useState('');
  const { products, productsLoading } = useData();
  const { trackViewedProduct, setGlobalSearch } = useExperience();
  const { page, id, productId, query } = route;
  const product = productId ? products.find(p => p.id === productId) : undefined;
  const project = page === 'solutions' ? findProject(id) : undefined;

  useEffect(() => {
    const pop = () => { setRoute(readRoute()); setDraft(''); };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);

  useEffect(() => {
    if (product) trackViewedProduct(product);
  }, [product, trackViewedProduct]);

  useEffect(() => {
    const [name, summary] = pages[page];
    document.title = (product?.name || project?.title || name) + ' | Secunologie';
    const description = (product?.description || project?.summary || summary).slice(0, 165);
    const meta = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value);
    meta('meta[name="description"]', description);
    meta('meta[property="og:title"]', document.title);
    meta('meta[property="og:description"]', description);
    meta('meta[property="og:url"]', location.origin + location.pathname);
    const photo = product && productImageUrl(product.image, product.name);
    const absoluteImage = photo ? new URL(photo, location.origin).href : undefined;
    meta('meta[property="og:image"]', absoluteImage || new URL(logo, location.origin).href);
    meta('meta[name="robots"]', ['admin','cart','account','signup'].includes(page) || (productId && !productsLoading && !product)
      ? 'noindex,follow' : 'index,follow');
    const company = {
      '@type': 'LocalBusiness', name: 'Secunologie', url: location.origin + '/',
      telephone: callLink.slice(4), address: {
        '@type': 'PostalAddress', addressCountry: 'CI', addressLocality: 'Abidjan',
        streetAddress: 'Abobo-Té, Carrefour Menuiserie',
      },
    };
    const schema = product && canBuy(product) ? {
      '@type': 'Product', name: product.name, sku: product.id, image: absoluteImage,
      description: product.description || undefined,
      brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
      offers: {
        '@type': 'Offer', priceCurrency: 'XOF', price: unitPrice(product),
        availability: 'https://schema.org/InStock', url: location.origin + productPath(product.id),
      },
    } : !productId && (page === 'home' || page === 'contact') ? company : null;
    if (!schema) return;
    const linkedData = document.createElement('script');
    linkedData.type = 'application/ld+json';
    linkedData.textContent = JSON.stringify({ '@context': 'https://schema.org', ...schema });
    document.head.appendChild(linkedData);
    return () => linkedData.remove();
  }, [page, product, project, productId, productsLoading]);

  function navigate(target: string, key?: string, quote = '') {
    const base = Object.prototype.hasOwnProperty.call(pages, target) ? target : 'home';
    let url = base === 'home' ? '/' : '/' + base;
    if (base === 'blog-article' && key) url = '/blog/' + encodeURIComponent(key);
    if (base === 'contact' && key) url += '?sujet=' + encodeURIComponent(key);
    history.pushState(null, '', url);
    setDraft(quote);
    setRoute(readRoute());
    window.scrollTo(0, 0);
  }

  function view(p: Product) {
    history.pushState({ overlay: true, fromHome: page === 'home' }, '', productPath(p.id));
    setRoute(readRoute());
  }

  function close() {
    if (history.state?.overlay) history.back();
    else {
      history.replaceState(null, '', '/catalog');
      setRoute(readRoute());
    }
  }

  function search(term: string, category?: string | null) {
    setGlobalSearch(term, category ?? null);
    navigate('catalog');
  }
  const quote = (text: string) => navigate('contact', 'devis', text);

  function renderPage() {
    switch (page) {
      case 'home': return <Home onNavigate={navigate} onViewProduct={view} />;
      case 'catalog': return <Catalog onViewProduct={view} />;
      case 'services': return <Services onNavigate={navigate} />;
      case 'solutions':
      case 'devis': return <Project key={id} id={id} onQuote={quote} />;
      case 'about': return <About />;
      case 'blog': return <Blog onNavigate={navigate} />;
      case 'blog-article': return <BlogArticle key={id} articleId={id} onNavigate={navigate} />;
      case 'contact': {
        const params = new URLSearchParams(query);
        const selected = params.get('produit');
        if (selected && productsLoading) return <p role="status" className="p-8">Chargement de la référence…</p>;
        const p = products.find(item => item.id === selected);
        return <Contact key={query} topic={params.get('sujet') || ''} draft={draft} product={p} />;
      }
      case 'cart': return <Cart onNavigate={navigate} onQuote={quote} />;
      case 'account': return <Account onNavigate={navigate} />;
      case 'admin': return <ProtectedRoute onNavigate={navigate} requireAdmin><AdminDashboard /></ProtectedRoute>;
      case 'signup': return <Signup onNavigate={navigate} />;
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header currentPage={page} onNavigate={navigate} onSearch={search} />
      <main className="flex-1">
        {productId && !productsLoading && !product && (
          <p role="status" className="bg-orange-50 p-4 text-center">Cette référence est indisponible. <a href="/contact?sujet=devis" className="underline">Demander conseil</a></p>
        )}
        <Suspense fallback={<p role="status" className="p-6">Chargement…</p>}>{renderPage()}</Suspense>
      </main>
      <Footer />
      <ChatBot />
      {product && <ProductDetailsModal key={product.id} product={product} onClose={close} />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <ExperienceProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </ExperienceProvider>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
