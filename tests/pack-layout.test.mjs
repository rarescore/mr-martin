import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packSlots } from '../src/martin/pack-layout.ts';
for (const count of [1,3,6,12]) {
  test(`pack preview renders ${count} distinct bags in centered, non-overlapping rows`, () => {
    const slots = packSlots(count, 1, 2);
    assert.equal(slots.length, count);
    assert.equal(new Set(slots.map(s => `${s.x},${s.y},${s.z}`)).size, count);
    assert.ok(Math.abs(slots.reduce((sum,s)=>sum+s.x,0)) < 0.000001);
    assert.ok(Math.abs(slots.reduce((sum,s)=>sum+s.y,0)) < 0.000001);
    for (let i=0;i<slots.length;i++) for (let j=i+1;j<slots.length;j++) assert.ok(Math.abs(slots[i].x-slots[j].x)>=1 || Math.abs(slots[i].y-slots[j].y)>=2);
  });
}
