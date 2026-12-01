import { describe, expect, it } from 'vitest';
import { days } from '../content/days';
import type { CipherPuzzle, MapPuzzle, TreePuzzle } from '../types';
import { checkMap, dms, formatCoords, haversineKm, project, unproject, WORLD_H, WORLD_W } from './geo';
import { checkCipher, checkTree, describeSolution, isPlayable, validatePuzzle } from './puzzles';
import { caesar, matchesAnswer, normalizeText } from './text';
import { satelliteOverview, satelliteTiles } from './satellite';

const cipher = days[1]?.puzzle as CipherPuzzle;
const tree: TreePuzzle = {
      type: 'tree',
      prompt: 'Escribe el nombre en cada nodo:',
      generationLabels: ['Abuelos', 'Padres y tíos', 'Hermanos y primos'],
      nodes: [
        // Fila 0 · abuelos
        { id: 'abuela-p', label: 'Madre de mi padre', answers: ['Guadalupe', 'Lupe'], generation: 0, row: 0.625 },
        { id: 'abuelo-p', label: 'Padre de mi padre', answers: ['Antonio'], generation: 0, row: 1.625 },
        { id: 'abuela-m', label: 'Madre de mi madre', answers: ['Dolores'], generation: 0, row: 3.875 },
        // Fila 1 · padres y tíos
        { id: 'soraya', label: 'Hermana de mi padre', answers: ['Soraya'], generation: 1, row: 0 },
        { id: 'juanma', label: 'Su marido', answers: ['Juanma'], generation: 1, row: 1 },
        { id: 'jose', label: 'Mi padre', answers: ['José'], generation: 1, row: 2.25, group: 'padres' },
        { id: 'loli', label: 'Mi madre', answers: ['Loli'], generation: 1, row: 3.25, group: 'padres' },
        { id: 'antonio-m', label: 'Hermano de mi madre', answers: ['Antonio'], generation: 1, row: 4.5 },
        { id: 'rosa', label: 'Su mujer', answers: ['Rosa'], generation: 1, row: 5.5 },
        // Fila 2 · hermanos y primos
        { id: 'irene', label: 'Prima', answers: ['Irene'], generation: 2, row: 0, group: 'primos-p' },
        { id: 'alejandro', label: 'Primo', answers: ['Alejandro'], generation: 2, row: 1, group: 'primos-p' },
        { id: 'yo', label: 'Yo', answers: ['Iván'], generation: 2, row: 2.25 },
        { id: 'hermano', label: 'Mi hermano', answers: ['Mark'], generation: 2, row: 3.25 },
        { id: 'eric', label: 'Primo', answers: ['Eric'], generation: 2, row: 4.5, group: 'primos-m' },
        { id: 'pol', label: 'Primo', answers: ['Pol'], generation: 2, row: 5.5, group: 'primos-m' },
      ],
      families: [
        { parents: ['abuela-p', 'abuelo-p'], children: ['jose', 'soraya'] },
        { parents: ['abuela-m'], children: ['loli', 'antonio-m'] },
        { parents: ['jose', 'loli'], children: ['yo', 'hermano'] },
        { parents: ['soraya', 'juanma'], children: ['irene', 'alejandro'] },
        { parents: ['antonio-m', 'rosa'], children: ['eric', 'pol'] },
      ],
    };
const map = days[3]?.puzzle as MapPuzzle;

describe('contenido real de los días 1 a 4', () => {
  it('son jugables y de los tipos esperados', () => {
    expect(days.slice(0, 4).map((d) => d.puzzle?.type)).toEqual(['toothbrush', 'cipher', 'road-trip', 'map']);
    for (const d of days.slice(0, 4)) expect(isPlayable(d)).toBe(true);
  });
  it('los días 1 y 2 no tienen pista', () => {
    expect(days[0]?.hint).toBeFalsy();
    expect(days[1]?.hint).toBeFalsy();
  });
});

describe('texto', () => {
  it('normaliza tildes, signos y espacios', () => {
    expect(normalizeText('  ¿Quiénes   SON?! ')).toBe('quienes son');
  });
  it('César: cifra, descifra y conserva signos', () => {
    expect(caesar('¿Qué le dice un besugo a otro besugo?', 3)).toBe('¿Txh oh glfh xq ehvxjr d rwur ehvxjr?');
    const text = 'Hola, mundo xyz';
    expect(caesar(caesar(text, 3), -3)).toBe(text);
  });
  it('tolera mayúsculas, signos, algún error y texto alrededor', () => {
    const answers = ['¿Quieres ser mi novia?'];
    expect(matchesAnswer('quieres ser mi novia', answers)).toBe(true);
    expect(matchesAnswer('¿QUIERES SER MI NOVIA?', answers)).toBe(true);
    expect(matchesAnswer('quieres ser mi novía', answers)).toBe(true);
    expect(matchesAnswer('quiere ser mi novia', answers)).toBe(true);
    expect(matchesAnswer('Pues... ¿quieres ser mi novia?', answers)).toBe(true);
    expect(matchesAnswer('quiero ser tu novio', answers)).toBe(false);
    expect(matchesAnswer('', answers)).toBe(false);
  });
  it('los nombres cortos no admiten errores', () => {
    expect(matchesAnswer('pol', ['Pol'])).toBe(true);
    expect(matchesAnswer('pal', ['Pol'])).toBe(false);
    expect(matchesAnswer('jose', ['José'])).toBe(true);
  });
});

describe('cifrado (día 2)', () => {
  it('acepta la respuesta sin exigir exactitud', () => {
    expect(checkCipher(cipher, 'quieres ser mi novia')).toBe(true);
    expect(checkCipher(cipher, '¿Quieres ser mi novia?')).toBe(true);
    expect(checkCipher(cipher, 'hola')).toBe(false);
  });
  it('la solución muestra la frase y la respuesta', () => {
    expect(describeSolution(cipher)).toEqual([
      'Mensaje: ¿Qué le dice un besugo a otro besugo?',
      'Respuesta: ¿Quieres ser mi novia?',
    ]);
  });
  it('valida la definición', () => {
    expect(validatePuzzle(cipher)).toEqual([]);
    expect(validatePuzzle({ ...cipher, shift: 0 })).not.toEqual([]);
    expect(validatePuzzle({ ...cipher, shift: 26 })).not.toEqual([]);
    expect(validatePuzzle({ ...cipher, answers: [] })).not.toEqual([]);
  });
});

const nodes = tree.nodes;
const fullAnswers = (): Record<string, string> => Object.fromEntries(nodes.map((n) => [n.id, n.answers[0] as string]));

describe('árbol genealógico (día 3)', () => {
  it('tiene 15 personas con la familia indicada', () => {
    expect(nodes).toHaveLength(15);
    const names = nodes.map((n) => n.answers[0]);
    for (const n of ['Iván', 'Mark', 'José', 'Loli', 'Guadalupe', 'Soraya', 'Juanma', 'Irene', 'Alejandro', 'Dolores', 'Rosa', 'Eric', 'Pol']) {
      expect(names).toContain(n);
    }
  });
  it('todo correcto', () => {
    expect(Object.values(checkTree(tree, fullAnswers())).every(Boolean)).toBe(true);
  });
  it('acepta variantes (Lupe) y no exige tildes ni mayúsculas', () => {
    const r = checkTree(tree, { ...fullAnswers(), 'abuela-p': 'lupe', yo: 'ivan', jose: 'JOSE' });
    expect(Object.values(r).every(Boolean)).toBe(true);
  });
  it('los primos son intercambiables, pero no se puede repetir persona', () => {
    const swapped = checkTree(tree, { ...fullAnswers(), irene: 'Alejandro', alejandro: 'Irene' });
    expect(swapped.irene && swapped.alejandro).toBe(true);
    const repeated = checkTree(tree, { ...fullAnswers(), irene: 'Irene', alejandro: 'Irene' });
    expect([repeated.irene, repeated.alejandro].filter(Boolean)).toHaveLength(1);
  });
  it('marca solo las casillas incorrectas o vacías', () => {
    const r = checkTree(tree, { ...fullAnswers(), hermano: '' });
    expect(r.hermano).toBe(false);
    expect(r.yo).toBe(true);
  });
  it('valida la definición', () => {
    expect(validatePuzzle(tree)).toEqual([]);
    const dup = {
      ...tree,
      nodes: [
        { id: 'x', label: 'l', answers: ['a'], generation: 0, row: 0 },
        { id: 'x', label: 'l', answers: ['b'], generation: 0, row: 1 },
      ],
      families: [],
    };
    expect(validatePuzzle(dup)).not.toEqual([]);
  });
});

describe('mapa (día 4)', () => {
  const at = (id: string) => map.targets.find((t) => t.id === id)!;
  const guessesAt = (offset: { lat: number; lng: number }) =>
    Object.fromEntries(map.targets.map((t) => [t.id, { lat: t.lat + offset.lat, lng: t.lng + offset.lng }]));

  it('convierte grados, minutos y segundos', () => {
    expect(dms(41, 34, 8.5, 'N')).toBeCloseTo(41.56903, 4);
    expect(dms(2, 2, 26.7, 'E')).toBeCloseTo(2.04075, 4);
    expect(dms(3, 42, 11.4, 'W')).toBeCloseTo(-3.70317, 4);
    expect(at('bocadillo').lat).toBeCloseTo(40.41397, 4);
    expect(at('bocadillo').lng).toBeCloseTo(-3.70317, 4);
  });
  it('las coordenadas de Verona, Venecia y Nara son las esperadas', () => {
    expect(haversineKm(at('ciudad-italia'), { lat: 45.4384, lng: 10.9916 })).toBeLessThan(0.1);
    expect(at('pistacho').lng).toBeGreaterThan(12);
    expect(at('boda').lng).toBeGreaterThan(135);
  });
  it('acierta con la posición exacta y con un pequeño margen', () => {
    expect(Object.values(checkMap(map, guessesAt({ lat: 0, lng: 0 }))).every((r) => r.ok)).toBe(true);
    const near = checkMap(map, guessesAt({ lat: 0.05, lng: 0.05 }));
    expect(Object.values(near).every((r) => r.ok)).toBe(true);
  });
  it('falla fuera del margen y devuelve la distancia', () => {
    const far = checkMap(map, guessesAt({ lat: 1, lng: 1 }));
    expect(Object.values(far).every((r) => !r.ok)).toBe(true);
    expect(far['ciudad-italia']?.distanceKm).toBeGreaterThan(100);
  });
  it('Padua (a ~35 km de Venecia) no vale para Verona', () => {
    const padua = { lat: 45.4064, lng: 11.8768 };
    expect(checkMap(map, { 'ciudad-italia': padua })['ciudad-italia']?.ok).toBe(false);
  });
  it('lo que no se ha marcado no tiene resultado', () => {
    expect(checkMap(map, {})).toEqual({});
  });
  it('la proyección es reversible', () => {
    const p = { lat: 41.5, lng: 2.04 };
    const back = unproject(project(p).x, project(p).y);
    expect(back.lat).toBeCloseTo(p.lat, 6);
    expect(back.lng).toBeCloseTo(p.lng, 6);
  });
  it('alinea las teselas satelitales y utiliza la imagen local en la vista mundial', () => {
    expect(satelliteTiles({ x0: 0, y0: 0, width: WORLD_W, height: WORLD_H }, 1200)).toEqual([]);
    expect(satelliteOverview.y + satelliteOverview.size / 2).toBeCloseTo(WORLD_H / 2);

    const { x, y } = project(at('ciudad-italia'));
    const tiles = satelliteTiles({ x0: x - 4, y0: y - 4, width: 8, height: 8 }, 800);
    const covering = tiles.find((tile) => x >= tile.x && x < tile.x + tile.size && y >= tile.y && y < tile.y + tile.size);
    expect(covering?.href).toMatch(/\/8\/91\/135\.jpeg$/);
  });
  it('valida la definición y muestra la solución', () => {
    expect(validatePuzzle(map)).toEqual([]);
    expect(validatePuzzle({ ...map, targets: [{ ...at('beso'), lat: 120 }] })).not.toEqual([]);
    expect(validatePuzzle({ ...map, targets: [{ ...at('beso'), radiusKm: 0 }] })).not.toEqual([]);
    expect(describeSolution(map)[4]).toBe('5. Nara (Japón)');
    expect(formatCoords({ lat: 41.569, lng: -2.04 })).toBe('41.569°N, 2.040°W');
  });
});
