export interface Point { x: number; y: number }
export interface PhotoFragment { id: number; points: Point[]; x: number; y: number; width: number; height: number }

// Adjacent fragments share precisely the same tear.
export function tornPhoto(size: number, height: number, seed: number): PhotoFragment[] {
  let state = seed >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const w = 1000 / size;
  const h = height / size;
  const vertices = Array.from({ length: size + 1 }, (_, row) =>
    Array.from({ length: size + 1 }, (_, column) => ({
      x: column * w + (column > 0 && column < size ? (random() - 0.5) * w * 0.28 : 0),
      y: row * h + (row > 0 && row < size ? (random() - 0.5) * h * 0.28 : 0),
    })),
  );
  const tear = (start: Point, end: Point, straight: boolean) => {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    return Array.from({ length: 13 }, (_, step) => {
      const offset = straight || step === 0 || step === 12 ? 0 : (random() - 0.5) * Math.min(w, h) * 0.12;
      return { x: start.x + dx * step / 12 - dy / length * offset, y: start.y + dy * step / 12 + dx / length * offset };
    });
  };
  const horizontal = vertices.map((row, index) => row.slice(0, size).map((point, column) => tear(point, row[column + 1]!, index === 0 || index === size)));
  const vertical = vertices.slice(0, size).map((row, index) => row.map((point, column) => tear(point, vertices[index + 1]![column]!, column === 0 || column === size)));
  return Array.from({ length: size ** 2 }, (_, id) => {
    const row = Math.floor(id / size);
    const column = id % size;
    const points = [...horizontal[row]![column]!, ...vertical[row]![column + 1]!,
      ...[...horizontal[row + 1]![column]!].reverse(), ...[...vertical[row]![column]!].reverse()];
    const x = Math.min(...points.map((point) => point.x));
    const y = Math.min(...points.map((point) => point.y));
    return { id, points, x, y, width: Math.max(...points.map((point) => point.x)) - x, height: Math.max(...points.map((point) => point.y)) - y };
  });
}
