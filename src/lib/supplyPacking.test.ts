import { expect, it } from 'vitest';
import { SUPPLIES, checkSupplies, supplyWeights, type SupplyLocation } from './supplyPacking';

it('hay un único reparto permitido con las tres mochilas al mismo peso', () => {
  const valid: SupplyLocation[][] = [];
  function search(assignment: SupplyLocation[]) {
    const item = SUPPLIES[assignment.length];
    if (!item) {
      if (checkSupplies(assignment) === 'ok') valid.push(assignment);
      return;
    }
    for (const bag of item.allowed) search([...assignment, bag]);
  }
  search([]);
  expect(valid).toHaveLength(1);
  expect(supplyWeights(valid[0]!)).toEqual([13, 13, 13]);

  const together = [1, 1, 2, 2, 0, 1, 0, 0, 0] as const;
  expect(supplyWeights(together)).toEqual([13, 13, 13]);
  expect(checkSupplies(together)).toBe('medical');
});
