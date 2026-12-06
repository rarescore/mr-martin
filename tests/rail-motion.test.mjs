import { test } from 'node:test';
import assert from 'node:assert/strict';
import { railDockProgress, railPosition } from '../src/martin/rail-motion.ts';
import { readFileSync } from 'node:fs';

test('vertical flight eases onto the card instead of finishing at the bottom edge', () => {
  for (const vh of [600, 768, 900, 1080]) {
    assert.equal(railDockProgress(vh, vh, vh + 200), 0);
    assert.equal(railDockProgress(vh, vh - 40, vh + 80), 0);
    const mid = railDockProgress(vh, vh - 200, vh * 0.575);
    assert.ok(Math.abs(mid - 0.5) < 0.02, mid);
    assert.equal(railDockProgress(vh, vh - 400, vh * 0.15), 1);
    assert.equal(railDockProgress(vh, vh - 500, vh * 0.05), 1);
  }
});
test('horizontal position tracks partial movements in either direction without rounding', () => {
  const centers = [{index:0,center:200},{index:1,center:600},{index:2,center:1050}];
  assert.deepEqual([0,200,300,500,600,825,1050,1400,825,300].map(x=>railPosition(centers,x)),[0,0,.25,.75,1,1.5,2,2,1.5,.25]);
  assert.equal(railPosition([], 200), null);
});
test('visible homepage rail never gets programmatically centered or mandatory snapping', () => {
  const page=readFileSync(new URL('../src/martin/page.tsx',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/martin/page.css',import.meta.url),'utf8');
  assert.match(page,/railBelow && shopAligned !== active/);
  assert.match(page,/const docked = railHasControl \|\| dropT >= 1/);
  assert.match(page,/data-card-render="on"/);
  assert.doesNotMatch(page,/shopOwns|shopGate|followTimer|p3 >= 0\.98/);
  assert.match(css,/\.page:not\(\.shop-page\) \.cards \{[^}]*scroll-snap-type: none;/);
});
