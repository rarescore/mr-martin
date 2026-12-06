export function packSlots(count: number, width: number, height: number) {
  if (count <= 1) return [{ x: 0, y: 0, z: 0, ry: 0 }];
  const cols = count === 12 ? 4 : 3;
  const rows = Math.ceil(count / cols);
  const gapX = width * 1.45;
  const gapY = height * 1.28;
  const placed: { x: number; y: number; z: number; ry: number }[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, count - row * cols);
    placed.push({
      x: (col - (inRow - 1) / 2) * gapX,
      y: ((rows - 1) / 2 - row) * gapY,
      z: 0,
      ry: 0,
    });
  }
  return placed;
}

