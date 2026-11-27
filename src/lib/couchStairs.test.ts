import { expect, it } from 'vitest';
import { COUCH_START, CRATES_START, couchAtHome, pivotCouch, shiftCouchCrate, slideCouch } from './couchStairs';

it('necesita despejar los carriles y permite colocar el sofá tras cinco giros', () => {
  const landing = slideCouch(COUCH_START, 0, -2);
  expect(pivotCouch(landing, 0, -1)).toBeNull();
  const books = shiftCouchCrate(landing, CRATES_START, 0, 2)!;
  const horizontal = pivotCouch(landing, 0, -1, books)!;
  expect(horizontal).toEqual({ x: 2, y: 12, direction: 0 });

  const second = slideCouch(horizontal, 8, 0, books);
  expect(pivotCouch(second, 1, 1, books)).toBeNull();
  const dishes = shiftCouchCrate(second, books, 1, 2)!;
  const up = pivotCouch(second, 1, 1, dishes)!;
  const topRight = slideCouch(up, 0, -4, dishes);
  const left = pivotCouch(topRight, 0, 1, dishes)!;
  const door = slideCouch(left, -6, 0, dishes);
  const doorway = pivotCouch(door, 1, -1, dishes)!;
  const blocked = slideCouch(doorway, 0, -3, dishes);
  expect(blocked).not.toBe(doorway);
  expect(pivotCouch(blocked, 0, 1, dishes)).toBeNull();
  const blankets = shiftCouchCrate(doorway, dishes, 2, 3)!;
  const inside = slideCouch(doorway, 0, -3, blankets);
  const aligned = pivotCouch(inside, 0, 1, blankets)!;
  expect(couchAtHome(slideCouch(aligned, -2, 0, blankets))).toBe(true);
});
