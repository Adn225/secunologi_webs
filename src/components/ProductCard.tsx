import { useState } from 'react';
import { ArrowUpRight, Check, MessageCircle, ShoppingCart } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../contexts/CartContext';
import { useExperience } from '../contexts/ExperienceContext';
import { canBuy, money, unitPrice } from '../utils/catalog';
import { productPath, productLink, whatsapp } from '../utils/contact';
import ProductImage from './ProductImage';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
}

export default function ProductCard({ product, onViewDetails }: ProductCardProps) {
  const { state, dispatch, ready } = useCart();
  const { trackAddedToCart } = useExperience();
  const [quantity, setQuantity] = useState(0);
  const inCart = state.items.find(i => i.product.id === product.id)?.quantity ?? 0;
  const price = unitPrice(product);
  const request = price === null ? 'Je souhaiterais un devis pour' : 'Pouvez-vous confirmer la disponibilité de';
  const actionStyle = 'inline-flex items-center justify-center gap-2 rounded-lg bg-brand-green-800 px-3 py-2.5 font-semibold text-sm text-white hover:bg-brand-green-900 disabled:opacity-60';

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <a href={productPath(product.id)} onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onViewDetails(product);
      }} className="group block flex-1 p-5 focus-visible:outline-offset-[-3px]">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-brand-green-900">
          <span className="truncate">{[product.brand, product.category].filter(Boolean).join(' · ')}</span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </div>
        <ProductImage src={product.image} alt={product.name} decoding="async"
          className="my-4 h-44 w-full object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105" />
        <h3 className="line-clamp-2 break-words text-base font-bold text-slate-900 group-hover:text-brand-green-800">{product.name}</h3>
        <p className="mt-1 text-xs text-slate-500">Réf. catalogue {product.id}</p>
        {product.description && <p className="mt-2 line-clamp-2 break-words text-sm text-slate-600">{product.description}</p>}
      </a>
      <div className="px-5 pb-5">
        <div className="mb-3 flex flex-wrap items-baseline gap-x-2">
          <strong className="text-xl text-brand-green-900">{money(price)}</strong>
          {price !== null && price < product.price && <del className="text-sm text-slate-500">{money(product.price)}</del>}
        </div>
        {inCart > 0 && <p role="status" className="mb-2 text-sm text-brand-green-800">Dans le panier · {inCart}</p>}
        {!canBuy(product) ? (
          <a href={whatsapp(`Bonjour Secunologie, ${request} ${product.name} (réf. ${product.id}) ?\n${productLink(product.id)}`)}
            target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-brand-green-50 px-2 py-2.5 text-center text-sm font-semibold text-brand-green-900 hover:bg-brand-green-100">
            <MessageCircle size={16} />{price === null ? 'Demander un devis' : 'Vérifier la disponibilité'}
          </a>
        ) : quantity ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border">
              <button type="button" className="h-10 w-9" aria-label="Réduire la quantité" onClick={() => setQuantity(q => q - 1)}>−</button>
              <span className="min-w-6 text-center">{quantity}</span>
              <button type="button" className="h-10 w-9" aria-label="Augmenter la quantité" onClick={() => setQuantity(q => q + 1)}>+</button>
            </div>
            <button type="button" disabled={!ready} className={actionStyle + ' flex-1'} onClick={() => {
              dispatch({ type: 'ADD_ITEM', payload: { product, quantity } });
              trackAddedToCart(product);
              setQuantity(0);
            }}><Check size={17} />Valider</button>
          </div>
        ) : (
          <button type="button" className={actionStyle + ' w-full'} disabled={!ready} onClick={() => setQuantity(1)}>
            <ShoppingCart size={17} /> Ajouter
          </button>
        )}
      </div>
    </article>
  );
}
