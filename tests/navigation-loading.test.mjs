import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = p => readFileSync(new URL('../src/'+p,import.meta.url),'utf8');
test('route layouts are linked from the root head, not loaded after route mount',()=>{
 const root=source('routes/__root.tsx');
 for(const css of ['martin/page.css','site/site.css','about/page.css','components/page-wipe.css']) assert.ok(root.includes(css+'?url'));
 for(const css of ['martinCss','siteCss','aboutCss','wipeCss']) assert.ok(root.includes('rel: "stylesheet", href: '+css));
 for(const p of ['martin/page.tsx','martin/product-page.tsx','martin/shop-page.tsx','site/shell.tsx','about/page.tsx','components/page-wipe.tsx']) assert.doesNotMatch(source(p),/^import ["'][^"']+\.css["']/m);
});
test('transition artwork remains hidden until the intentional wipe starts',()=>{
 const wipe=source('components/page-wipe.tsx');
 assert.match(wipe,/className="page-wipe" aria-hidden="true" hidden/);
 assert.match(wipe,/wipe.hidden = false/); assert.match(wipe,/wipe.hidden = true/);
 assert.match(source('components/page-wipe.css'),/\.page-wipe\[hidden\]\s*\{\s*display:\s*none !important/);
});
test('normal 3D initialization does not mount a temporary 2D image',()=>{
 const view=source('martin/product-view.tsx');
 assert.doesNotMatch(view,/product-model-fallback/);
 assert.doesNotMatch(view,/showFallback/);
 assert.match(view,/Loading product/);
 assert.match(view,/catch \{ setFailedUrl\(url\); return; \}/);
});
