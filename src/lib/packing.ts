import type { PackingCell, PackingPuzzle } from '../types';

export interface PackedPiece { id: string; x: number; y: number; rotation: number }

export function rotatePacking(cells: readonly PackingCell[], rotation: number): PackingCell[] {
  let result = cells.map(([x, y]) => [x, y] as PackingCell);
  for (let turn = 0; turn < rotation % 4; turn++) {
    result = result.map(([x, y]) => [-y, x]);
  }
  const minX = Math.min(...result.map(([x]) => x));
  const minY = Math.min(...result.map(([, y]) => y));
  return result.map(([x, y]) => [x - minX, y - minY]);
}

export function occupiedPacking(puzzle: PackingPuzzle, placement: PackedPiece): PackingCell[] {
  const piece = puzzle.pieces.find((entry) => entry.id === placement.id)!;
  return rotatePacking(piece.cells, placement.rotation).map(([x, y]) => [x + placement.x, y + placement.y]);
}

export function canPack(puzzle: PackingPuzzle, placements: PackedPiece[], candidate: PackedPiece): boolean {
  const occupied = new Set(placements.filter((entry) => entry.id !== candidate.id)
    .flatMap((entry) => occupiedPacking(puzzle, entry).map(([x, y]) => x + ',' + y)));
  return occupiedPacking(puzzle, candidate).every(([x, y]) =>
    x >= 0 && y >= 0 && x < puzzle.columns && y < puzzle.rows && !occupied.has(x + ',' + y),
  );
}
