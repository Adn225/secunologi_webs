import { useMemo, useState } from 'react';
import { Trash2, Plus, Minus, CheckCircle, MessageCircle } from 'lucide-react';
import ProductImage from '../components/ProductImage';
import TopologyPlanner from '../components/TopologyPlanner';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { fetchCartProducts } from '../services/api';
import { supabase } from '../utils/supabase';
import { cartTotal, lineTotal, money, unitPrice, validItem } from '../utils/catalog';
import { productPath, whatsapp } from '../utils/contact';

type Props = { onNavigate: (page: string) => void; onQuote: (text: string) => void };
type RequestType = 'order' | 'devis';

export default function Cart({ onNavigate, onQuote }: Props) {
  const { state: { items, total }, ready, notice, dispatch, finishCheckout } = useCart();
  const { user } = useAuth();
  const [showLargePlan, setShowLargePlan] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<RequestType | null>(null);
  const [error, setError] = useState('');
  const plan = useMemo(() => items.map(({ product, quantity }) => ({
    id: product.id, name: product.name, category: product.category, quantity,
  })), [items]);

  async function checkout(method: RequestType) {
    if (!user || submitting || !ready || !items.length || !items.every(validItem)) return;
    setSubmitting(true);
    setError('');
    try {
      const fresh = await fetchCartProducts(items.map(i => i.product.id));
      const catalog = new Map(fresh.map(p => [p.id, p]));
      const verified = items.flatMap(({ product, quantity }) => {
        const current = catalog.get(product.id);
        return current && validItem({ product: current, quantity }) ? [{ product: current, quantity }] : [];
      });
      if (verified.length !== items.length || verified.some(({ product }, index) =>
        unitPrice(product) !== unitPrice(items[index].product) || product.name !== items[index].product.name
      )) {
        dispatch({ type: 'SET_CART', payload: verified });
        setError('Le prix ou la disponibilité a changé. Vérifiez le panier actualisé avant de confirmer. Aucune demande envoyée.');
        return;
      }
      const payload = {
        total: cartTotal(verified), status: method === 'devis' ? 'Devis demandé' : 'En attente de paiement',
        items: verified.map(({ product, quantity }) => ({
          quantity, product: { ...product, price: unitPrice(product) },
        })),
      };
      const result = await supabase.from('orders').insert([{ ...payload, userId: user.id }]);
      // Only retry a schema rejection, never a timeout or an ambiguous insert.
      if (result.error) {
        if (result.error.code !== 'PGRST204' || !result.error.message.includes('userId')) throw result.error;
        const retry = await supabase.from('orders').insert([{ ...payload, user_id: user.id }]);
        if (retry.error) throw retry.error;
      }
      await finishCheckout(verified);
      setSuccess(method);
      window.scrollTo(0, 0);
    } catch {
      setError('Impossible de confirmer l’enregistrement. Vérifiez votre espace client avant de réessayer.');
    } finally { setSubmitting(false); }
  }

  const button = 'block w-full rounded-xl bg-brand-green-800 px-4 py-3 text-center text-sm font-bold text-white hover:bg-brand-green-900 disabled:opacity-50';
  const secondary = 'block w-full rounded-xl border border-brand-green-800 px-4 py-3 text-center text-sm font-bold text-brand-green-900 hover:bg-brand-green-50 disabled:opacity-50';
  const request = [
    'Bonjour Secunologie, je souhaite un devis pour les articles suivants.',
    ...items.map(({ product, quantity }) => `${quantity} × ${product.name} (réf. ${product.id})`),
    'Montant indicatif du matériel — ' + money(total) + '. Merci de préciser la pose et la livraison séparément.',
  ].join('\n');

  return (
    <div className="min-h-[60vh] bg-slate-50 px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {notice && <p role="status" className="mb-4 rounded-xl bg-orange-50 p-4 text-orange-900">{notice}</p>}
        {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
        {submitting && !items.length ? (
          <p role="status">Demande enregistrée. Mise à jour du panier…</p>
        ) : !ready ? (
          <p role="status">{notice ? 'Rechargez la page pour réessayer.' : 'Vérification du panier…'}</p>
        ) : success ? (
          <section className="mx-auto max-w-lg space-y-5 rounded-2xl bg-white p-8 text-center">
            <CheckCircle className="mx-auto text-brand-green-800" size={46} />
            <h1 className="text-2xl font-bold">{success === 'devis' ? 'Demande de devis enregistrée' : 'Commande enregistrée'}</h1>
            <p>{success === 'devis' ? 'Retrouvez votre demande dans votre espace client.' : 'Paiement en attente. Aucun débit en ligne. Contactez notre équipe pour finaliser le règlement.'}</p>
            <button className={button} onClick={() => onNavigate('account')}>Voir mon espace client</button>
            <button className={secondary} onClick={() => onNavigate('catalog')}>Retour au catalogue</button>
          </section>
        ) : !items.length ? (
          <section className="mx-auto max-w-sm space-y-6 text-center">
            <h1 className="text-2xl font-bold">Votre panier est vide</h1>
            <button className={button} onClick={() => onNavigate('catalog')}>Voir le catalogue</button>
            <a href="/devis" className={secondary}>Préparer un devis</a>
          </section>
        ) : <>
          <h1 className="mb-6 text-3xl font-bold text-brand-green-900">Votre panier</h1>
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <div className="min-w-0 space-y-4">
              {items.map(item => {
                const { product, quantity } = item;
                const update = (n: number) => dispatch({ type: 'UPDATE_QUANTITY', payload: { id: product.id, quantity: n } });
                return (
                  <article key={product.id} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-white p-4">
                    <ProductImage src={product.image} alt={product.name} className="h-16 w-16 object-contain" />
                    <div className="min-w-0 flex-1 basis-36 break-words">
                      <a href={productPath(product.id)} className="font-bold hover:underline">{product.name}</a>
                      <p className="text-sm text-slate-600">{money(unitPrice(product))} l’unité</p>
                      <strong className="text-brand-green-900">{money(lineTotal(item))}</strong>
                    </div>
                    <fieldset disabled={submitting} className="flex items-center gap-2">
                      <button aria-label="Retirer une unité" className="p-3" onClick={() => update(quantity - 1)}><Minus size={16} /></button>
                      <span>{quantity}</span>
                      <button aria-label="Ajouter une unité" className="p-3" onClick={() => update(quantity + 1)}><Plus size={16} /></button>
                      <button aria-label={'Supprimer ' + product.name} className="p-3 text-red-700" onClick={() => update(0)}><Trash2 size={18} /></button>
                    </fieldset>
                  </article>
                );
              })}
              <button className="font-semibold text-brand-green-900 underline" onClick={() => onNavigate('catalog')}>Poursuivre mes achats</button>
            </div>
            <aside className="h-fit space-y-4 rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Total du matériel</h2>
              <div className="text-2xl font-bold text-brand-green-900">{money(total)}</div>
              <p className="text-sm text-slate-600">Livraison gratuite sur Abidjan. Pose sur devis.</p>
              {!user && <button className={button} onClick={() => onQuote(request)}>Demander un devis sans compte</button>}
              {request.length < 1400 && <a className={secondary} href={whatsapp(request)} rel="noopener noreferrer" target="_blank">
                <MessageCircle size={16} className="mr-2 inline" />Devis par WhatsApp
              </a>}
              {user ? <>
                <button className={secondary} disabled={submitting} onClick={() => checkout('devis')}>Demander un devis</button>
                <p className="border-t pt-4 text-sm text-slate-600">Règlement à convenir avec l’équipe. Aucun débit lors de l’enregistrement.</p>
                <button className={button} disabled={submitting} onClick={() => checkout('order')}>
                  {submitting ? 'Vérification…' : 'Enregistrer la commande'}
                </button>
              </> : <button className={secondary} onClick={() => onNavigate('account')}>Se connecter pour commander</button>}
            </aside>
          </div>
          {!showLargePlan && items.reduce((n, item) => n + item.quantity, 0) > 50 ? (
            <button className="mt-6 rounded-lg border p-3 text-sm" onClick={() => setShowLargePlan(true)}>Afficher le schéma de cette grande installation</button>
          ) : (
            <div className="mt-8 min-w-0 overflow-auto">
              <p className="mb-3 text-sm text-slate-600">Schéma indicatif à faire valider. Les éléments d’infrastructure ajoutés au schéma ne sont pas facturés dans le panier.</p>
              <TopologyPlanner items={plan} />
            </div>
          )}
        </>}
      </div>
    </div>
  );
}
