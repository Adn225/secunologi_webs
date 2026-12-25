// Node 22.18+ or 24: node --test tests/storefront.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canBuy, cartTotal, isPublicProduct, lineTotal, money, publicCopy,
  searchProducts, storefrontProduct, unitPrice, validItem, visibleArticle,
} from '../src/utils/catalog.ts';
import { productPath, callLink, whatsapp } from '../src/utils/contact.ts';
import { productImageUrl } from '../src/utils/productImage.ts';

const example = {
  id: '123', name: 'DS-K7P02 Bouton de sortie', brand: 'Générique', category: 'Accessoires',
  price: 8000, instock: true, description: 'Le **bouton** de sortie. Prix 1,00 FCFA.',
  features: [], image: '',
};

test('Les tarifs symboliques ne permettent aucun achat, même en stock', () => {
  for (const price of [null, '', 0, 1, '1', -5, NaN, Infinity]) {
    const p = { ...example, price, promo_price: 0.5 };
    assert.equal(unitPrice(p), null);
    assert.equal(money(unitPrice(p)), 'Sur devis');
    assert.equal(canBuy(p), false);
    assert.equal(validItem({ product: p, quantity: 1 }), false);
  }
  assert.equal(isPublicProduct({ ...example, price: null }), false);
  assert.equal(canBuy({ ...example, instock: false }), false);
  for (const quantity of [-1, 0, 1.5, Infinity]) assert.equal(validItem({ product: example, quantity }), false);
});

test('Seul un tarif promotionnel valide modifie le prix du panier', () => {
  for (const promo_price of [0, 1, 8000, 9000, NaN, null]) assert.equal(unitPrice({ ...example, promo_price }), 8000);
  const item = { product: { ...example, promo_price: 6560 }, quantity: 2 };
  assert.equal(lineTotal(item), 13120);
  assert.equal(cartTotal([item, { product: example, quantity: 1 }]), 21120);
  assert.equal(cartTotal([{ product: { ...example, price: 147136.59 }, quantity: 3 }]), 441409.77);
});

test('Le filtre public laisse les données de gestion intactes', () => {
  for (const name of ['AVOIR', 'REMISE', 'RESTE À PAYER', 'Down Payment (POS)', 'MOT DE PASSE']) {
    assert.equal(isPublicProduct({ ...example, name }), false);
  }
  assert.equal(isPublicProduct({ ...example, name: 'Détecteur de mouvement' }), true);
  const item = storefrontProduct(Object.freeze({ ...example, features: null, purchase_price: 500 }));
  assert.equal(item.description, 'Le bouton de sortie.');
  assert.equal('purchase_price' in item, false);
  assert.deepEqual(item.features, []);
  assert.equal(publicCopy('4 mégapixels. Prix **8 000 FCFA**. Boîtier métal.'), '4 mégapixels. Boîtier métal.');
  assert.equal(visibleArticle("TItre de l'article"), false);
});

test('Les accents, espaces, tirets et synonymes conduisent aux mêmes résultats', () => {
  const list = [example, { ...example, id: '2', name: 'Caméra solaire' }, { ...example, id: '3', name: 'Pointeuse' }];
  for (const [a,b] of [['caméra','CAMERA'],['DS-K7P02','DSK7P02'],['badgeuse','pointeuse']]) {
    assert.deepEqual(searchProducts(list,a), searchProducts(list,b));
    assert.equal(searchProducts(list,a).length, 1);
  }
  assert.equal(searchProducts(list,'solaire camera')[0].id, '2');
  assert.equal(searchProducts(list,'DS K7P02')[0].id, '123');
});

test('La vraie photo et les suffixes des références restent prioritaires', () => {
  const original = 'https://example.org/product.jpg';
  assert.equal(productImageUrl(original, 'DS-7616NI-Q2'), original);
  assert.match(productImageUrl('', 'DS-7616NI-Q2'), /galon\.page/);
  assert.equal(productImageUrl('', 'DS-7616NI-Q2/16P'), undefined);
  const url = productImageUrl('https://samr.pythonanywhere.com/media/products/images/pending/a%20b.jpg');
  assert.equal(url, 'https://gestion-stock-218e94d0.vm.galon.page/media/products/images/pending/a%20b.jpg');
});

test('Liens de contact et de partage', () => {
  assert.equal(callLink, 'tel:+2250596322580');
  const text = 'Vidéo & alarme + pose #1';
  assert.equal(new URL(whatsapp(text)).searchParams.get('text'), text);
  assert.equal(productPath('ABC/1'), '/catalog/ABC%2F1');
});
