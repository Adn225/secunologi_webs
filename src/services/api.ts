import { supabase } from '../utils/supabase';
import type { Product } from '../types';
import { isPublicProduct, storefrontProduct } from '../utils/catalog';

const fields = 'id,name,brand,category,price,promo_price,image,description,features,instock';

function publicQuery() {
  return supabase.from('products').select(fields).not('price', 'is', null);
}

export async function fetchProducts(): Promise<Product[]> {
  // Separate server batches from the visible 24-item pages. Keep a stable sort
  // so two consecutive requests never split a category in a random order.
  const result = new Map<string, Product>();
  const size = 500;
  for (let start = 0; ; start += size) {
    const { data, error } = await publicQuery().order('category').order('id').range(start, start + size - 1);
    if (error) throw new Error('Impossible de charger le catalogue.');
    for (const row of data) {
      if (isPublicProduct(row)) result.set(String(row.id), storefrontProduct(row));
    }
    if (data.length < size) break;
  }
  return [...result.values()];
}

export async function fetchCartProducts(ids: string[]) {
  const result: Product[] = [];
  const unique = [...new Set(ids)];
  for (let start = 0; start < unique.length; start += 40) {
    const { data, error } = await publicQuery().in('id', unique.slice(start, start + 40));
    if (error) throw new Error('Vérification des articles indisponible. Veuillez réessayer.');
    result.push(...data.filter(isPublicProduct).map(storefrontProduct));
  }
  return result;
}

export interface ContactPayload {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  message: string;
}

// Fonction pour envoyer le message vers Supabase
export const submitContact = async (payload: ContactPayload): Promise<ContactResponse> => {
  const { error } = await supabase
    .from('contact_messages')
    .insert([
      {
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null, // Optionnel, on met null si vide
        subject: payload.subject,
        message: payload.message
      }
    ]);

  if (error) {
    console.error('Erreur Supabase lors de l\'envoi:', error);
    throw new Error('Désolé, une erreur est survenue lors de l\'envoi de votre message.');
  }

  return { message: 'Votre message a bien été envoyé ! Notre équipe Secunologie vous contactera rapidement.' };
};