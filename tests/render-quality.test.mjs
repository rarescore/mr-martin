import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bagRenderSize } from '../src/martin/render-quality.ts';
test('Retina quality accounts for the full padded CSS canvas', () => {
  assert.equal(bagRenderSize(900, 2).height, 1920);
  assert.equal(bagRenderSize(900, 3).height, 2560);
});
test('resolution never shrinks during animation', () => {
  const large = bagRenderSize(1100, 2);
  assert.deepEqual(bagRenderSize(300, 2, large.height), large);
});
test('buffers have a predictable aspect and memory cap', () => {
  for (const dpr of [1, 2, 3, 4]) {
    const {width,height} = bagRenderSize(4000, dpr);
    assert.equal(height, 2560);
    assert.equal(width, Math.round(height * 867 / 1400));
  }
});
