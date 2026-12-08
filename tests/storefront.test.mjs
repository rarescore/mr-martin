import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { FLAVORS, REELS, SEEDS, PRODUCT_COPY, bagSizes, sizeToken, sizedPrice } from '../src/martin/data.ts';
import { withLine, readCart, writeCart } from '../src/martin/cart.ts';
const asset = (url) => new URL('../public' + url.split('?')[0], import.meta.url);
const articles = JSON.parse(readFileSync(new URL('../src/site/articles.json', import.meta.url), 'utf8'));
test('all 12 products retain unique IDs, valid palettes, packs, photos, and models', () => {
  assert.equal(FLAVORS.length, 12);
  assert.equal(new Set(FLAVORS.map(f => f.id)).size, 12);
  for (const f of FLAVORS) {
    for (const c of [f.color, f.paper, f.ink, f.accent]) assert.match(c, /^#[\da-f]{6}$/i);
    assert.ok(PRODUCT_COPY[f.id]);
    assert.ok(f.packs.every(p => p.price > 0 && p.count > 0));
    for (const u of [f.front, f.back, f.model]) assert.ok(existsSync(asset(u)), u);
  }
});
test('dynamic studio galleries and sunflower/pumpkin seed sprites exist', () => {
  for (const id of ['salted','unsalted','alpine','salted-jumbo','dill-pickle','creamy-ranch','chili-pineapple','chili-lime','alfredo-garlic','pumpkin']) {
    for (let n=1;n<=5;n++) assert.ok(existsSync(asset(`/products/${id}-${n}.webp`)));
  }
  for (const u of [...SEEDS,...Array.from({length:4},(_,i)=>`/bags/bits/pumpkin-${i}.png`)]) assert.ok(existsSync(asset(u)));
});
test('article covers and reel video/poster pairs exist', () => {
  assert.equal(articles.length, 16);
  assert.equal(REELS.length, 9);
  for (const a of articles) assert.ok(existsSync(asset(a.cover)),a.cover);
  for (const r of REELS) {
    assert.ok(existsSync(asset(r.poster)), r.poster);
    if (r.src) assert.ok(existsSync(asset(r.src)), r.src);
  }
});
test('cart combines matching variants without mutating input', () => {
  const line = {key:'salted-149-1', name:'Salted', detail:'1 bag', price:8.99, img:'/bags/salted-front.webp'};
  const first=withLine([],line), next=withLine(first,line);
  assert.equal(first[0].qty,1);assert.equal(next[0].qty,2);
  assert.equal(withLine(next,{...line,key:'salted-450-1'}).length,2);
});
test('cart works with blocked storage and on the server', () => {
  assert.deepEqual(readCart(),[]);assert.doesNotThrow(()=>writeCart([]));
  globalThis.window={localStorage:{getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}}};
  try {assert.deepEqual(readCart(),[]);assert.doesNotThrow(()=>writeCart([]));} finally {delete globalThis.window;}
});
test('model manifest contains no orphan files', () => {
  const manifest=JSON.parse(readFileSync(asset('/models/bags/manifest.json'),'utf8'));
  const actual=readdirSync(asset('/models/bags')).filter(n=>n.endsWith('.glb')).sort();
  const sizeModels = ['salted-jumbo', 'premium-jumbo'].flatMap((id) => bagSizes(id).map((size) => size.model).filter(Boolean));
  const expected = [...FLAVORS.map((f) => f.model.split('/').pop()), ...sizeModels.map((model) => model.split('/').pop())].sort();
  assert.deepEqual(actual, expected);
  assert.ok(manifest.every(m=>actual.includes(m.file)));
});
test('pricing helpers retain existing behavior', () => {
  assert.equal(bagSizes('salted').length,1);assert.equal(bagSizes('salted')[0].label,'5.25 oz');
  assert.equal(bagSizes('unsalted').length,1);assert.equal(bagSizes('unsalted')[0].label,'5.25 oz');
  assert.deepEqual(bagSizes('salted-jumbo').map(s=>s.label),['15.9 oz','5.25 oz']);
  assert.deepEqual(bagSizes('premium-jumbo').map(s=>s.label),['15.9 oz','5.25 oz']);
  assert.equal(sizeToken(bagSizes('salted-jumbo')[0]),'bag');
  assert.equal(sizeToken(bagSizes('premium-jumbo')[1]),'5.25 oz');
  assert.equal(bagSizes('pumpkin'),null);assert.equal(sizedPrice(8.99,8.99,14.99),14.99);
});
