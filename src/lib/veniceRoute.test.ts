import { expect, it } from 'vitest';
import { venicePuzzle } from '../content/venice';
import { VENICE_CHANNELS, VENICE_END, VENICE_LIMIT, VENICE_START, checkVeniceMove } from './veniceRoute';

it('Venecia tiene un recorrido completo único dentro del límite de remadas', () => {
  const photos = venicePuzzle.memories.map(({ node }) => node);
  const routes: number[][] = [];

  function search(path: number[]) {
    const current = path[path.length - 1];
    if (current === VENICE_END) {
      routes.push(path);
      return;
    }
    for (const { from, to } of VENICE_CHANNELS) {
      const next = from === current ? to : to === current ? from : -1;
      if (next !== -1 && checkVeniceMove(path, next, photos) === 'ok') search([...path, next]);
    }
  }

  search([VENICE_START]);
  expect(routes).toHaveLength(1);
  expect(routes[0]).toHaveLength(VENICE_LIMIT + 1);
  expect(checkVeniceMove([12, 8], 12, photos)).toBe('used');
  expect(checkVeniceMove([12, 8, 4], 0, photos)).toBe('blocked');
  expect(checkVeniceMove([12, 8, 4, 5, 6, 7], 6, photos)).toBe('current');
  expect(checkVeniceMove([12, 8, 4, 5, 1, 2], 3, photos)).toBe('missing');
});
