import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseConfig, fetchCatalog, createCheckout, variantKey, variantPrice } from '../src/martin/shopify.ts';
import { validateSubmission } from '../src/site/form-validation.ts';
import { submitToProvider } from '../src/site/form-provider.server.ts';
import { readFileSync, existsSync } from 'node:fs';
import { FLAVORS, bagSizes, sizeToken } from '../src/martin/data.ts';
const key=variantKey('salted','5.25 oz',3);
const gid='gid://shopify/ProductVariant/123';
const config=parseConfig('test.myshopify.com','test-token',JSON.stringify({[key]:gid}));
const variant={id:gid,availableForSale:true,price:{amount:'25.50',currencyCode:'USD'}};
const json=data=>new Response(JSON.stringify({data}),{status:200});
const catalogResponse=()=>json({nodes:[variant]});
test('configuration rejects invalid domains and IDs',()=>{
 assert.equal(parseConfig('evil.example','token','{}'),null);
 assert.equal(parseConfig('test.myshopify.com','token',JSON.stringify({[key]:'123'})),null);
 assert.ok(config);
});
test('catalog derives prices and availability from Shopify response',async()=>{
 const catalog=await fetchCatalog(config, async(url,options)=>{assert.match(url,/api\/2026-10\/graphql.json/);assert.equal(options.headers['X-Shopify-Storefront-Access-Token'],'test-token');return catalogResponse();});
 assert.equal(variantPrice(catalog,key),25.5);assert.equal(catalog[key].availableForSale,true);assert.equal(variantPrice(catalog,'not-mapped'),null);
});
test('checkout sends exact merchandise and quantity then uses returned checkout URL',async()=>{
 const checkout=await createCheckout(config,[{key,qty:2,price:25.5}],async(_url,options)=>{
  const body=JSON.parse(options.body);if(body.query.startsWith('query'))return catalogResponse();
  assert.deepEqual(body.variables.input.lines,[{merchandiseId:gid,quantity:2}]);
  return json({cartCreate:{cart:{checkoutUrl:'https://test.myshopify.com/checkouts/test',lines:{nodes:[{quantity:2,merchandise:{id:gid}}]}},userErrors:[],warnings:[]}});
 });assert.equal(checkout,'https://test.myshopify.com/checkouts/test');
});
test('stale pricing, unavailable stock, and missing mappings stop checkout',async()=>{
 await assert.rejects(createCheckout(config,[{key,qty:2,price:24}],async()=>catalogResponse()),/price has changed/);
 await assert.rejects(createCheckout(config,[{key,qty:2,price:25.5}],async()=>json({nodes:[{...variant,availableForSale:false}]})),/no longer available/);
 await assert.rejects(createCheckout(config,[{key:'bad',qty:2,price:25.5}],async()=>catalogResponse()),/no longer available/);
});
test('checkout rejects cart quantity changes, API errors, and non-HTTPS URLs',async()=>{
 const respond=(quantity,url,errors=[])=>async(_url,options)=>JSON.parse(options.body).query.startsWith('query')?catalogResponse():json({cartCreate:{cart:{checkoutUrl:url,lines:{nodes:[{quantity,merchandise:{id:gid}}]}},userErrors:errors,warnings:[]}});
 const lines=[{key,qty:2,price:25.5}];
 await assert.rejects(createCheckout(config,lines,respond(1,'https://test.myshopify.com/checkouts/test')),/quantities/);
 await assert.rejects(createCheckout(config,lines,respond(2,'http://test.myshopify.com/checkouts/test')),/Invalid checkout/);
 await assert.rejects(createCheckout(config,lines,respond(2,'https://test.myshopify.com/checkouts/test',[{message:'no'}])),/could not fulfill/);
});
test('all forms require consent, valid email, expected fields and bounded length',()=>{
 assert.deepEqual(validateSubmission({kind:'newsletter',fields:{email:'test@example.com',consent:'on'}}),{kind:'newsletter',fields:{email:'test@example.com',consent:'on'}});
 for(const fields of [{email:'x',consent:'on'},{email:'x@y.com'},{email:'x@y.com',consent:'on',junk:'x'}]) assert.throws(()=>validateSubmission({kind:'newsletter',fields}));
 assert.throws(()=>validateSubmission({kind:'contact',fields:{name:'x',email:'x@y.com',message:'a'.repeat(5001),consent:'on'}}));
 assert.throws(()=>validateSubmission({kind:'notify',fields:{email:'x@y.com',consent:'on'}}));
});
test('unconfigured form backend fails closed and provider must acknowledge success',async()=>{
 const data=validateSubmission({kind:'newsletter',fields:{email:'test@example.com',consent:'on'}});
 const old=globalThis.fetch; const keys=['MM_NEWSLETTER_WEBHOOK','MM_NEWSLETTER_WEBHOOK_TOKEN'];const env=keys.map(k=>process.env[k]);
 try {keys.forEach(k=>delete process.env[k]); assert.equal((await submitToProvider(data)).ok,false);
  process.env[keys[0]]='https://example.com/form';process.env[keys[1]]='dummy-test-token';
  globalThis.fetch=async(_url,options)=>{assert.equal(options.headers.Authorization,'Bearer dummy-test-token');return new Response(JSON.stringify({ok:true}),{status:200});};assert.equal((await submitToProvider(data)).ok,true);
  globalThis.fetch=async()=>new Response(JSON.stringify({ok:false}),{status:200});assert.equal((await submitToProvider(data)).ok,false);
 } finally {globalThis.fetch=old;keys.forEach((k,i)=>env[i]===undefined?delete process.env[k]:process.env[k]=env[i]);}
});
test('sitemap covers each sellable product and journal article without preview or search URLs',()=>{
 const sitemap=readFileSync(new URL('../public/sitemap.xml',import.meta.url),'utf8');const articles=JSON.parse(readFileSync(new URL('../src/site/articles.json',import.meta.url),'utf8'));
 for(const f of FLAVORS) assert.equal(sitemap.includes(`<loc>https://mrmartin.com/product/${f.id}</loc>`),!f.soon);
 for(const a of articles) assert.ok(sitemap.includes(`<loc>https://mrmartin.com/articles/${a.slug}</loc>`));
 assert.ok(!sitemap.includes('/search</loc>'));assert.ok(existsSync(new URL('../public/robots.txt',import.meta.url)));
});
test('variant mapping template enumerates every active size and pack combination',()=>{
 const template=JSON.parse(readFileSync(new URL('../shopify-variants.example.json',import.meta.url),'utf8'));
 const expected=FLAVORS.filter(f=>!f.soon).flatMap(f=>(bagSizes(f.id)??[null]).flatMap(size=>f.packs.map(pack=>variantKey(f.id,sizeToken(size),pack.count))));
 assert.deepEqual(Object.keys(template).sort(),expected.sort());assert.equal(Object.values(template).every(value=>value===null),true);
});
