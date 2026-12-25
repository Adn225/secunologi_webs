/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';
import { supabase } from '../utils/supabase';
import { cartTotal, validItem, validQuantity } from '../utils/catalog';
import { useAuth } from './AuthContext';
import { useData } from './DataContext';

type Row = { product_id: string; quantity: number };
type Action =
  | { type: 'ADD_ITEM'; payload: { product: Product; quantity?: number } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'REMOVE_CONFIRMED'; payload: CartItem[] }
  | { type: 'SET_CART'; payload: CartItem[] };

const CartContext = createContext<{
  state: { items: CartItem[]; total: number };
  dispatch: Dispatch<Action>;
  finishCheckout: (confirmed: CartItem[]) => Promise<void>;
  ready: boolean;
  notice: string;
} | null>(null);

function reducer(items: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, quantity = 1 } = action.payload;
      if (!validItem({ product, quantity })) return items;
      const existing = items.find(i => i.product.id === product.id);
      if (!existing) return [...items, { product, quantity }];
      const next = existing.quantity + quantity;
      return validQuantity(next) ? items.map(i => i === existing ? { product, quantity: next } : i) : items;
    }
    case 'UPDATE_QUANTITY': {
      const { id, quantity } = action.payload;
      if (quantity === 0) return items.filter(i => i.product.id !== id);
      if (!validQuantity(quantity)) return items;
      return items.map(i => i.product.id === id ? { ...i, quantity } : i);
    }
    case 'REMOVE_ITEM': return items.filter(i => i.product.id !== action.payload);
    case 'REMOVE_CONFIRMED': {
      const ordered = new Map(action.payload.map(i => [i.product.id, i.quantity]));
      return items.flatMap(item => {
        const quantity = item.quantity - (ordered.get(item.product.id) ?? 0);
        return quantity > 0 ? [{ ...item, quantity }] : [];
      });
    }
    case 'SET_CART': return action.payload.filter(validItem);
  }
}

const guestKey = 'secunologie:guest-cart';

function readGuest(signedIn: boolean): Row[] {
  try {
    const saved = localStorage.getItem(guestKey);
    // The old client cached full products. Reuse only the IDs and quantities
    // of a guest basket, then obtain current stock and prices from the catalog.
    if (saved == null && !signedIn) {
      const legacy: CartItem[] = JSON.parse(localStorage.getItem('cartItems') || '[]');
      if (Array.isArray(legacy)) return legacy.filter(i => i?.product?.id != null && validQuantity(i.quantity))
        .map(i => ({ product_id: String(i.product.id), quantity: i.quantity }));
    }
    const rows: Row[] = JSON.parse(saved || '[]');
    return Array.isArray(rows) ? rows.filter(r => r?.product_id && validQuantity(r.quantity)) : [];
  } catch { return []; }
}

function writeGuest(rows: Row[]) {
  try { localStorage.setItem(guestKey, JSON.stringify(rows)); }
  catch { /* Le panier en mémoire reste disponible sans stockage. */ }
}

// Only sync deliberate changes. Never clear an entire cloud cart during a restore.
async function sync(userId: string, previous: Row[], next: Row[]) {
  const before = new Map(previous.map(r => [String(r.product_id), r.quantity]));
  for (const row of next) {
    const old = before.get(row.product_id);
    before.delete(row.product_id);
    if (old === row.quantity) continue;
    const { error } = old == null
      ? await supabase.from('cart_items').insert({ user_id: userId, ...row })
      : await supabase.from('cart_items').update({ quantity: row.quantity })
        .eq('user_id', userId).eq('product_id', row.product_id);
    if (error) throw error;
  }
  await removeCloudRows(userId, [...before.keys()]);
}

async function removeCloudRows(userId: string, ids: string[]) {
  for (let start = 0; start < ids.length; start += 40) {
    const { error } = await supabase.from('cart_items').delete()
      .eq('user_id', userId).in('product_id', ids.slice(start, start + 40));
    if (error) throw error;
  }
}

function SessionCart({ children, userId }: { children: ReactNode; userId?: string }) {
  const { products, productsLoading, productsError } = useData();
  const [items, dispatch] = useReducer(reducer, []);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const previous = useRef<Row[]>([]);
  const queue = useRef(Promise.resolve());
  const disabled = useRef(false);
  const importing = useRef(false);

  useEffect(() => {
    if (productsLoading || productsError) return;
    let active = true;
    async function restore() {
      const guest = readGuest(Boolean(userId));
      // Never restore an old account basket as a guest on a later sign-out.
      if (userId && !guest.length) writeGuest([]);
      let cloud: Row[] = [];
      if (userId) {
        const { data, error } = await supabase.from('cart_items').select('product_id,quantity').eq('user_id', userId);
        if (!active) return;
        if (error) {
          disabled.current = true;
          setNotice('Synchronisation indisponible. Votre panier en ligne reste inchangé.');
        } else {
          cloud = data;
          importing.current = guest.length > 0;
        }
      }

      const catalog = new Map(products.map(p => [p.id, p]));
      const restored = new Map<string, CartItem>();
      for (const row of [...cloud, ...guest]) {
        const product = catalog.get(String(row.product_id));
        if (!product || !validItem({ product, quantity: row.quantity })) {
          if (!disabled.current) setNotice('Certains articles ne sont plus en vente directe. Contactez-nous pour un devis.');
          continue;
        }
        const quantity = Math.max(restored.get(product.id)?.quantity ?? 0, row.quantity);
        restored.set(product.id, { product, quantity });
      }
      previous.current = cloud.filter(row => restored.has(String(row.product_id)));
      dispatch({ type: 'SET_CART', payload: [...restored.values()] });
      setReady(true);
    }
    void restore();
    return () => { active = false; };
  }, [userId, products, productsLoading, productsError]);

  useEffect(() => {
    if (!ready) return;
    const rows = items.map(i => ({ product_id: i.product.id, quantity: i.quantity }));
    if (!userId) { writeGuest(rows); return; }
    const before = previous.current;
    previous.current = rows;
    queue.current = queue.current.then(async () => {
      if (disabled.current) return;
      await sync(userId, before, rows);
      if (importing.current) {
        importing.current = false;
        writeGuest([]);
      }
    }).catch(() => {
      disabled.current = true;
      setNotice('Les dernières modifications du panier n’ont pas pu être synchronisées.');
    });
  }, [items, userId, ready]);

  // Once an order exists, clean up only its lines, even if a previous
  // cart update failed. A retry must never issue another order.
  function finishCheckout(confirmed: CartItem[]) {
    if (!userId) return Promise.resolve();
    const ids = new Set(confirmed.map(item => item.product.id));
    previous.current = previous.current.filter(row => !ids.has(String(row.product_id)));
    queue.current = queue.current.then(async () => {
      const guest = readGuest(true);
      if (guest.length) writeGuest(guest.filter(row => !ids.has(String(row.product_id))));
      try {
        await removeCloudRows(userId, [...ids]);
      } catch {
        await removeCloudRows(userId, [...ids]);
      }
      disabled.current = false;
      setNotice('');
    }).catch(() => {
      disabled.current = true;
      setNotice('Votre demande est enregistrée. Certains articles peuvent rester dans le panier en ligne. Vérifiez votre historique avant toute nouvelle commande.');
    });
    dispatch({ type: 'REMOVE_CONFIRMED', payload: confirmed });
    return queue.current;
  }

  return (
    <CartContext.Provider value={{
      state: { items, total: cartTotal(items) }, dispatch, finishCheckout, ready, notice: productsError || notice,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return <SessionCart key={user?.id || 'guest'} userId={user?.id}>{children}</SessionCart>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used within a CartProvider');
  return cart;
}
