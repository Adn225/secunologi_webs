import { useEffect, useRef, useState } from 'react';
import { Link, Printer, ShoppingCart, X } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../contexts/CartContext';
import { useExperience } from '../contexts/ExperienceContext';
import { canBuy, money, unitPrice } from '../utils/catalog';
import { productLink } from '../utils/contact';
import ProductImage from './ProductImage';

type Props = { product: Product; onClose: () => void };

export default function ProductDetailsModal({ product, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { dispatch, ready } = useCart();
  const { trackAddedToCart } = useExperience();
  const [copied, setCopied] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const link = productLink(product.id);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = was; element.close(); };
  }, []);

  async function copyLink() {
    try { await navigator.clipboard.writeText(link); setCopied(true); }
    catch { setShowLink(true); }
  }

  return (
    <dialog ref={dialog} aria-labelledby="product-name" onCancel={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      className="product-sheet m-auto max-h-[92dvh] w-[94vw] max-w-4xl overflow-y-auto rounded-2xl bg-white text-slate-900 backdrop:bg-black/60">
      <div>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-3">
          <span className="font-bold text-brand-green-900">Secunologie · Fiche produit</span>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-gray-100 print:hidden" aria-label="Fermer la fiche"><X size={20} /></button>
        </div>
        <div className="grid gap-5 p-5 md:grid-cols-[2fr_3fr] md:p-8">
          <ProductImage loading="eager" src={product.image} alt={product.name} className="h-40 w-full object-contain md:h-72" />
          <div className="min-w-0 break-words">
            <p className="text-sm text-slate-600">{[product.brand, product.category, 'Réf. catalogue ' + product.id].filter(Boolean).join(' · ')}</p>
            <h2 id="product-name" className="my-3 text-2xl font-bold">{product.name}</h2>
            <strong className="mr-3 text-xl text-brand-green-900">{money(unitPrice(product))}</strong>
            {product.promo_price && <del className="text-slate-500">{money(product.price)}</del>}
            <p className="mt-1 text-sm">{product.instock ? 'En stock' : 'Disponibilité à confirmer'}</p>
            <div className="my-5 flex flex-wrap gap-2 print:hidden">
              {canBuy(product) && <button disabled={!ready} onClick={() => {
                dispatch({ type: 'ADD_ITEM', payload: { product } });
                trackAddedToCart(product);
                onClose();
              }} className="inline-flex items-center gap-2 rounded-lg bg-brand-green-800 px-4 py-3 text-sm font-bold text-white">
                <ShoppingCart size={17} />Ajouter au panier
              </button>}
              <a className="rounded-lg bg-brand-green-50 px-4 py-3 text-sm font-bold text-brand-green-900"
                href={'/contact?sujet=devis&produit=' + encodeURIComponent(product.id)}>Demander un devis avec pose</a>
            </div>
            <p className="mb-4 text-sm leading-6 text-slate-700">{product.description || 'Contactez notre équipe pour vérifier les caractéristiques et la compatibilité de cette référence.'}</p>
            {product.features.length > 0 && <ul className="mb-4 list-inside list-disc space-y-1 text-sm">
              {product.features.map((f, i) => <li key={i}>{f}</li>)}
            </ul>}
            <div className="flex flex-wrap gap-4 border-t pt-4 text-sm font-semibold text-brand-green-900 print:hidden">
              <button className="flex items-center gap-2" onClick={copyLink}><Link size={16} />{copied ? 'Lien copié' : 'Copier le lien'}</button>
              <button className="flex items-center gap-2" onClick={() => window.print()}><Printer size={16} />Imprimer ou enregistrer en PDF</button>
            </div>
            {showLink && <input className="mt-2 w-full border p-2 print:hidden" readOnly aria-label="Lien de la fiche" onFocus={e => e.target.select()} value={link} />}
            <p className="mt-6 hidden text-sm print:block">{link}</p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
