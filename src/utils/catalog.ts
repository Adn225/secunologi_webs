import type { Product, CartItem } from '../types';

// Keep the inventory intact. These rules describe the public storefront only.
export const normalize = (value: string) => (value || '').normalize('NFD')
  .replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const internalNames = new Set([
  'reste a payer', 'mot de passe', 'down payment pos', 'discount', 'remise', 'avoir',
  'standard delivery', 'transport frais d expedition', 'livraision', 'devis d installation',
  'installation et configuration', 'installation et mise en service',
]);

export function isPublicProduct(p: Pick<Product, 'id' | 'name' | 'description'> & { price: number | null }) {
  return Boolean(p?.id != null && p.price != null && p.name?.trim()) &&
    !internalNames.has(normalize(p.name)) && !/test d.ajout de produit via supabase/i.test(p.description || '') &&
    !(Number(p.price) <= 1 && /^\d+$/.test(p.name.trim()));
}

export function validPrice(value: unknown) {
  const price = Number(value);
  return Number.isFinite(price) && price > 1;
}

export function unitPrice(p: Pick<Product, 'price' | 'promo_price'>) {
  const price = Number(p.price);
  if (!validPrice(price)) return null;
  const promo = Number(p.promo_price);
  return validPrice(promo) && promo < price ? promo : price;
}

export const canBuy = (p: Product) => isPublicProduct(p) && p.instock === true && unitPrice(p) !== null;
const francs = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
export const money = (price: number | null) => price == null ? 'Sur devis' : francs.format(price) + ' FCFA';
export const lineTotal = (item: CartItem) => Math.round((unitPrice(item.product) ?? 0) * 100) * item.quantity / 100;
export const cartTotal = (items: CartItem[]) => Math.round(items.reduce((n, item) => n + lineTotal(item), 0) * 100) / 100;
export const validQuantity = (n: number) => Number.isSafeInteger(n) && n > 0;
export const validItem = (item: CartItem) => !!item?.product && canBuy(item.product) && validQuantity(item.quantity);

const families: Record<string, string> = {
  accessoire: 'Accessoires', 'accessoires generaux': 'Accessoires',
  'accessoire connecteur': 'Connecteurs', alarme: 'Alarmes', 'alarme intrusion': 'Alarmes',
  'video surveillance camera ip': 'Caméras IP', 'video suveillance camera ip tube': 'Caméras IP',
  'video suveillance camera ip ptz': 'Caméras PTZ', 'video suveillance dvr': 'DVR',
  'video suveillance camera analogique': 'Caméras analogiques',
  'video suveillance camera analogique tube': 'Caméras analogiques',
  'controle d acces lecteur autonome': 'Contrôle d’accès', cctv: 'Vidéosurveillance',
  switch: 'Switchs', extender: 'Extendeurs', 'non classe': 'Autres équipements',
};

// Several imports put unrelated products under "DVR". Only override a
// family when the name or exact product series identifies the equipment.
function publicCategory(row: Product) {
  const category = normalize(row.category);
  const label = normalize(row.name);
  if (/^(?:main d oeuvre|configuration$|installation )/.test(label)) return 'Prestations';
  if (/^(?:cables?|cordon|rouleau de cable|bobine de cable|cat [56] )/.test(label)) return 'Câbles et cordons';
  if (/^(?:disque|ssd|hdd|carte memoire)\b/.test(label)) return 'Stockage';
  if (/^(?:dvr\b|i?ds 7[12]\d\d[hq])/.test(label)) return 'DVR';
  if (/^(?:nvr\b|i?ds 7[67]\d\d[n])/.test(label)) return 'NVR';
  if (/^(?:switch|commutateur)\b/.test(label)) return /\bpoe\b/.test(label) ? 'Switchs PoE' : 'Switchs';
  if (/^(?:ecran|moniteur video)\b/.test(label)) return 'Écrans';
  if (/^(?:pointeuse|ds k1t|ds k1f|ds k2m|ds k11|ds k18|controle d acces)/.test(label)) return 'Contrôle d’accès';
  if (/^(?:interphone|videophone|visiophone|platine de rue|ds kis|ds kd|ds kh|ds kv)/.test(label)) return 'Interphones';
  if (/^(?:alarme|sirene|ds pw|ds pd|ds ps)/.test(label)) return 'Alarmes';
  if (/^camera .*solaire/.test(label)) return 'Caméras solaires';
  if (category === 'video suveillance dvr' || category === 'videosurveillance cctv') return 'Vidéosurveillance et accessoires';
  return families[category] || row.category?.trim() || 'Autres équipements';
}

// Discard sentences containing old prices, including 1,00 FCFA and spaced thousands.
export function publicCopy(input: string) {
  return (input || '').replace(/\*\*|^#{1,6}\s+/gm, '').split(/\r?\n|(?<=[.!?])\s+/)
    .map(part => part.trim()).filter(part => part && !/(?:\bf\s*cfa\b|\bxof\b|[0-9]\s*f\b|\bfrancs?\b|couture|vestimentaire)/i.test(part))
    .join(' ').replace(/\s+/g, ' ').trim();
}

export function storefrontProduct(row: Product): Product {
  const brand = (row.brand || '').trim();
  const name = row.name.trim().replace(/\s+/g, ' ');
  const wrongCopy = /^boutton$/i.test(name) && /DS-K7P07-991/i.test(row.description) && /couture/i.test(row.description);
  const price = Number(row.price);
  const promo = Number(row.promo_price);
  const generic = ['generique', 'hikvi', ''].includes(normalize(brand));
  const explicitBrand = name.match(/\b(Hikvision|Dahua|EZVIZ|Huawei)\b/i)?.[0];
  const labels = ['Hikvision', 'Dahua', 'EZVIZ', 'Huawei'];
  return {
    id: String(row.id), name: wrongCopy ? 'Bouton DS-K7P07-991' : name.startsWith('*Installation') ? name.slice(1).replace(/\s*\*+/g, ' · ') : name,
    brand: generic ? labels.find(b => b.toLowerCase() === explicitBrand?.toLowerCase()) ?? '' : brand,
    category: publicCategory(row),
    price: Number.isFinite(price) ? price : 0,
    promo_price: validPrice(promo) && promo < price ? promo : null,
    description: wrongCopy ? '' : publicCopy(row.description),
    features: Array.isArray(row.features) ? row.features.filter(f => typeof f === 'string').map(publicCopy).filter(Boolean) : [],
    image: typeof row.image === 'string' ? row.image.trim() : '', instock: row.instock === true,
  };
}

const terms: Record<string, string> = {
  badgeuse: 'pointeuse', badgeuses: 'pointeuse', pointeuses: 'pointeuse',
  pointage: 'pointeuse', cameras: 'camera', alarmes: 'alarme',
  videophones: 'videophone', interphone: 'videophone', interphones: 'videophone',
  commutateur: 'switch', switchs: 'switch', portier: 'videophone',
};
const words = (s: string) => s.split(' ').map(w => Object.prototype.hasOwnProperty.call(terms, w) ? terms[w] : w);
const index = new WeakMap<Product, { name: string; text: string; compact: string }>();
function searchIndex(p: Product) {
  let cached = index.get(p);
  if (!cached) {
    const name = normalize(p.name);
    const full = normalize([name, p.category, p.brand, p.description, ...p.features].join(' '));
    cached = { name: name.replace(/ /g, ''), text: words(full).join(' '), compact: full.replace(/ /g, '') };
    index.set(p, cached);
  }
  return cached;
}

export function searchProducts(products: Product[], query: string) {
  const key = normalize(query);
  if (!key) return products;
  const compact = key.replace(/ /g, '');
  const tokens = words(key);
  const model = /\d/.test(compact) && /[a-z]/.test(compact);
  const matches: Product[][] = [[], [], [], []];
  for (const p of products) {
    const data = searchIndex(p);
    if (data.name === compact) matches[0].push(p);
    else if (data.name.startsWith(compact)) matches[1].push(p);
    else if (data.name.includes(compact)) matches[2].push(p);
    else if ((model && data.compact.includes(compact)) || tokens.every(t => data.text.includes(t))) matches[3].push(p);
  }
  return matches.flat();
}

export const visibleArticle = (title: string) => Boolean(title?.trim()) && normalize(title) !== 'titre de l article';
