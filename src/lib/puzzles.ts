import type { CalendarDay, Puzzle, TreeNode } from '../types';
import { formatCoords } from './geo';
import { matchesAnswer, normalizeText } from './text';
import { VENICE_DOCKS, VENICE_END, VENICE_START } from './veniceRoute';

const blank = (s: string | undefined): boolean => !s || s.trim() === '';

function duplicates(ids: string[]): boolean {
  return new Set(ids).size !== ids.length;
}

/** Devuelve la lista de problemas de un puzle (vacía = válido). */
export function validatePuzzle(puzzle: Puzzle): string[] {
  const errors: string[] = [];
  switch (puzzle.type) {
    case 'trapped-car':
    case 'grandma-safe':
    case 'road-trip':
      break;
    case 'christmas-tree':
      if (puzzle.gifts.length !== 12 || puzzle.gifts.some((gift) => blank(gift.icon) || blank(gift.message)) ||
        blank(puzzle.trip.title) || puzzle.trip.message.length === 0 || puzzle.trip.message.some(blank)) errors.push('Faltan regalos o el mensaje del viaje.');
      break;
    case 'couch-stairs':
      break;
    case 'pet-ages':
      if (blank(puzzle.illustration)) errors.push('Falta la ilustración del álbum de Nala y Lily.');
      break;
    case 'supply-packing':
    case 'pistachio':
    case 'cinema-seats':
    case 'window-letter':
    case 'umbrellas':
    case 'first-date':
      break;
    case 'venice-route':
      if (puzzle.memories.length < 4 || puzzle.memories.length > 6 ||
        new Set(puzzle.memories.map(({ node }) => node)).size !== puzzle.memories.length ||
        puzzle.memories.some(({ node, photo }) => !Number.isInteger(node) || !VENICE_DOCKS[node] ||
          node === VENICE_START || node === VENICE_END || blank(photo.src) || blank(photo.alt))) {
        errors.push('Faltan recuerdos válidos en los canales.');
      }
      break;
    case 'pet-hotel':
      if (blank(puzzle.background) || blank(puzzle.portraits)) errors.push('Faltan las imágenes del hotel.');
      break;
    case 'madrid-bar':
      break;
    case 'toothbrush':
      if (blank(puzzle.illustration)) errors.push('Falta la ilustración del cepillo.');
      break;
    case 'river':
      if (blank(puzzle.artwork) || puzzle.capacity !== 2) errors.push('El río necesita la ilustración y una barca de dos plazas.');
      break;
    case 'mystery':
      if (blank(puzzle.image) || blank(puzzle.explanation) || puzzle.suspects.length < 2 || duplicates(puzzle.suspects.map((suspect) => suspect.id)) ||
        puzzle.suspects.some((suspect) => blank(suspect.id) || blank(suspect.name) || blank(suspect.statement)) ||
        !puzzle.suspects.some((suspect) => suspect.id === puzzle.culpritId)) errors.push('El misterio necesita sospechosos y una solución válida.');
      break;
    case 'album':
      if (puzzle.entries.length < 2 || duplicates(puzzle.entries.map((entry) => entry.id)) ||
        puzzle.entries.some((entry) => blank(entry.id) || blank(entry.date) || blank(entry.photo.src) || blank(entry.photo.alt))) errors.push('El álbum necesita fechas y fotos válidas.');
      break;
    case 'packing': {
      if (!Number.isInteger(puzzle.columns) || !Number.isInteger(puzzle.rows) || puzzle.columns < 2 || puzzle.rows < 2) errors.push('La maleta necesita dimensiones válidas.');
      if (!puzzle.pieces.length || duplicates(puzzle.pieces.map((piece) => piece.id))) errors.push('Los objetos necesitan identificadores únicos.');
      for (const piece of puzzle.pieces) {
        if (blank(piece.label) || !piece.cells.length || duplicates(piece.cells.map(([x, y]) => x + ',' + y)) ||
          piece.cells.some(([x, y]) => !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0)) errors.push('Hay objetos con forma inválida.');
      }
      if (puzzle.pieces.reduce((area, piece) => area + piece.cells.length, 0) !== puzzle.rows * puzzle.columns) errors.push('Los objetos deben llenar la maleta.');
      break;
    }
    case 'chat': {
      if (blank(puzzle.date) || blank(puzzle.storyImage) || puzzle.messages.length < 2) errors.push('La conversación necesita una fecha, una historia y mensajes.');
      if (duplicates(puzzle.messages.map((message) => message.id)) || puzzle.messages.some((message) => blank(message.id) || blank(message.text))) errors.push('Hay mensajes vacíos o repetidos.');
      if (puzzle.messages.some((message, index) => message.replyTo && !puzzle.messages.slice(0, index).some((previous) => previous.id === message.replyTo))) errors.push('La respuesta debe citar un mensaje anterior.');
      break;
    }
    case 'quiz':
      if (!puzzle.rounds.length) errors.push('Faltan preguntas.');
      for (const round of puzzle.rounds) errors.push(...validatePuzzle(round));
      break;
    case 'text-rounds':
      if (!puzzle.rounds.length || puzzle.rounds.some((round) => blank(round.question) || !round.answers.length || round.answers.some(blank))) errors.push('Cada reto necesita una pregunta y respuestas.');
      break;
    case 'tiles':
      if (!Number.isInteger(puzzle.size) || puzzle.size < 2 || puzzle.size > 5 || blank(puzzle.photo.src)) errors.push('El puzle necesita foto y un tamaño entre 2 y 5.');
      break;
    case 'memory':
      if (puzzle.photos.length < 2 || puzzle.photos.length > 8 || duplicates(puzzle.photos.map((photo) => photo.src)) || puzzle.photos.some((photo) => blank(photo.src) || blank(photo.alt))) errors.push('El memory necesita entre 2 y 8 fotos diferentes.');
      break;
    case 'recall':
      if (!puzzle.items.length || duplicates(puzzle.items) || duplicates(puzzle.options) || puzzle.options.length <= puzzle.items.length || puzzle.options.some(blank) || puzzle.items.some((item) => !puzzle.options.includes(item))) errors.push('La maleta necesita objetos y opciones únicas.');
      break;
    case 'hangman': {
      if (!puzzle.words.length || puzzle.words.some((word) => !/^[A-ZÑ]+$/.test(word))) errors.push('El ahorcado necesita palabras en mayúsculas.');
      break;
    }
    case 'menu': {
      if (!puzzle.courses.length || duplicates(puzzle.courses.map((course) => course.id))) errors.push('Los platos necesitan identificadores únicos.');
      for (const course of puzzle.courses) {
        if (blank(course.title) || course.options.length < 2 || !course.options.some((option) => option.id === course.correctId) ||
          duplicates(course.options.map((option) => option.id)) || course.options.some((option) => blank(option.label))) errors.push('Cada plato necesita opciones y una respuesta correcta.');
      }
      break;
    }
    case 'photo-map': {
      if (!puzzle.targets.length || duplicates(puzzle.targets.map((target) => target.id))) errors.push('El mapa necesita fotos con identificadores únicos.');
      for (const target of puzzle.targets) {
        if (blank(target.photo.src) || blank(target.photo.alt)) errors.push('Falta la foto.');
        const location = target.location;
        if (location && (!(Math.abs(location.lat) <= 90) || !(Math.abs(location.lng) <= 180) || !(location.radiusKm > 0) || blank(location.label))) errors.push('El lugar necesita coordenadas y margen válidos.');
      }
      break;
    }
    case 'choose': {
      if (blank(puzzle.question)) errors.push('Falta la pregunta.');
      if (puzzle.options.length < 2) errors.push('Hacen falta al menos 2 opciones.');
      const ids = puzzle.options.map((o) => o.id);
      if (duplicates(ids)) errors.push('Hay ids de opción repetidos.');
      if (puzzle.options.some((o) => blank(o.id) || blank(o.label))) errors.push('Hay opciones vacías.');
      if (!ids.includes(puzzle.correctId)) errors.push('`correctId` no coincide con ninguna opción.');
      break;
    }
    case 'order': {
      if (blank(puzzle.prompt)) errors.push('Falta el enunciado.');
      if (puzzle.items.length < 2) errors.push('Hacen falta al menos 2 tarjetas.');
      const ids = puzzle.items.map((i) => i.id);
      if (duplicates(ids)) errors.push('Hay ids de tarjeta repetidos.');
      if (puzzle.items.some((i) => blank(i.id) || blank(i.label))) errors.push('Hay tarjetas vacías.');
      const order = puzzle.correctOrder;
      const isPermutation =
        order.length === ids.length && !duplicates(order) && order.every((id) => ids.includes(id));
      if (!isPermutation) errors.push('`correctOrder` debe contener cada tarjeta exactamente una vez.');
      break;
    }
    case 'match': {
      if (blank(puzzle.prompt)) errors.push('Falta el enunciado.');
      if (puzzle.pairs.length < 2) errors.push('Hacen falta al menos 2 parejas.');
      if (duplicates(puzzle.pairs.map((p) => p.id))) errors.push('Hay ids de pareja repetidos.');
      if (puzzle.pairs.some((p) => blank(p.id) || blank(p.left) || blank(p.right))) {
        errors.push('Hay parejas con campos vacíos.');
      }
      if (duplicates(puzzle.pairs.map((p) => p.left)) || duplicates(puzzle.pairs.map((p) => p.right))) {
        errors.push('Los elementos de cada columna deben ser distintos entre sí.');
      }
      break;
    }
    case 'word-search': {
      const width = puzzle.grid[0]?.length ?? 0;
      if (puzzle.words.length === 0 || puzzle.words.some((word) => normalizeText(word) === '')) errors.push('Hace falta al menos una palabra.');
      if (duplicates(puzzle.words.map(normalizeText))) errors.push('Las palabras deben ser distintas.');
      if (puzzle.grid.length === 0 || width === 0 || puzzle.grid.some((row) => row.length !== width || row.some((cell) => !/^[A-ZÑ]$/i.test(cell)))) {
        errors.push('La cuadrícula debe ser rectangular y contener letras.');
      }
      break;
    }
    case 'differences': {
      if (blank(puzzle.original) || blank(puzzle.modified) || puzzle.differences.length === 0) errors.push('El puzle necesita dos imágenes y diferencias.');
      if (duplicates(puzzle.differences.map((difference) => difference.id))) errors.push('Hay diferencias repetidas.');
      if (puzzle.differences.some(({ x, y, radius }) => x < 0 || x > 100 || y < 0 || y > 100 || radius <= 0)) errors.push('Las diferencias deben estar dentro de las imágenes.');
      break;
    }
    case 'cipher': {
      if (blank(puzzle.prompt)) errors.push('Falta el enunciado.');
      if (blank(puzzle.phrase)) errors.push('Falta la frase a cifrar.');
      if (!Number.isInteger(puzzle.shift) || puzzle.shift % 26 === 0) {
        errors.push('`shift` debe ser un entero distinto de 0 (o múltiplo de 26).');
      }
      if (puzzle.answers.length === 0 || puzzle.answers.some((a) => normalizeText(a) === '')) {
        errors.push('Hace falta al menos una respuesta aceptada, y no vacía.');
      }
      break;
    }
    case 'tree': {
      if (blank(puzzle.prompt)) errors.push('Falta el enunciado.');
      const nodes = puzzle.nodes;
      const ids = nodes.map((n) => n.id);
      if (nodes.length < 2) errors.push('Hacen falta al menos 2 nodos en el árbol.');
      if (duplicates(ids)) errors.push('Hay ids de nodo repetidos.');
      if (nodes.some((n) => blank(n.label) || n.answers.length === 0 || n.answers.some((a) => normalizeText(a) === ''))) {
        errors.push('Cada nodo necesita etiqueta y al menos un nombre válido.');
      }
      if (nodes.some((n) => !Number.isInteger(n.generation) || n.generation < 0 || !Number.isFinite(n.row) || n.row < 0)) {
        errors.push('Cada nodo necesita `generation` (entero ≥ 0) y `row` (≥ 0).');
      }
      const overlapping = nodes.some((n, i) => nodes.some((m, j) => j > i && m.generation === n.generation && Math.abs(m.row - n.row) < 1));
      if (overlapping) errors.push('Hay nodos que se solapan (misma columna y filas a menos de 1 de distancia).');
      for (const f of puzzle.families) {
        if (f.parents.length === 0 || f.children.length === 0) errors.push('Cada familia necesita padres e hijos.');
        if ([...f.parents, ...f.children].some((id) => !ids.includes(id))) errors.push('Una familia usa un id de nodo que no existe.');
      }
      break;
    }    case 'map': {
      if (blank(puzzle.prompt)) errors.push('Falta el enunciado.');
      if (puzzle.targets.length < 1) errors.push('Hace falta al menos 1 lugar.');
      if (duplicates(puzzle.targets.map((t) => t.id))) errors.push('Hay ids de lugar repetidos.');
      for (const t of puzzle.targets) {
        if (blank(t.question)) errors.push(`Lugar ${t.id}: falta la pregunta.`);
        if (!(Math.abs(t.lat) <= 90) || !(Math.abs(t.lng) <= 180)) errors.push(`Lugar ${t.id}: coordenadas fuera de rango.`);
        if (!(t.radiusKm > 0)) errors.push(`Lugar ${t.id}: el margen de error debe ser mayor que 0.`);
      }
      break;
    }
  }
  return errors;
}

/** Problemas de una casilla completa. Vacía = jugable. */
export function validateDay(day: CalendarDay): string[] {
  if (!day.puzzle) return ['Sin puzle: casilla sin configurar.'];
  const errors = validatePuzzle(day.puzzle);
  if (blank(day.title)) errors.push('Falta el título.');
  if (blank(day.instructions)) errors.push('Faltan las instrucciones.');
  return errors;
}

/** Una casilla solo es jugable (y completable) si tiene un puzle válido y todos sus textos. */
export function isPlayable(day: CalendarDay): boolean {
  return validateDay(day).length === 0;
}

export function hasReward(day: CalendarDay): boolean {
  return !!day.reward && !blank(day.reward.title) && !blank(day.reward.description);
}

export function checkChoice(puzzle: Extract<Puzzle, { type: 'choose' }>, selectedId: string | null): boolean {
  return selectedId !== null && selectedId === puzzle.correctId;
}

export function checkOrder(puzzle: Extract<Puzzle, { type: 'order' }>, currentOrder: string[]): boolean {
  return (
    currentOrder.length === puzzle.correctOrder.length &&
    currentOrder.every((id, i) => id === puzzle.correctOrder[i])
  );
}

/** `assignments`: id de la pareja de la izquierda -> id de la pareja elegida a la derecha. */
export function checkMatch(
  puzzle: Extract<Puzzle, { type: 'match' }>,
  assignments: Record<string, string>,
): boolean {
  return puzzle.pairs.every((p) => assignments[p.id] === p.id);
}

export function checkCipher(puzzle: Extract<Puzzle, { type: 'cipher' }>, input: string): boolean {
  return matchesAnswer(input, puzzle.answers);
}

/**
 * Resultado por nodo del árbol. Los nodos con el mismo `group` son intercambiables,
 * pero una misma persona no puede contar dos veces.
 */
export function checkTree(
  puzzle: Extract<Puzzle, { type: 'tree' }>,
  inputs: Record<string, string>,
): Record<string, boolean> {
  const groups = new Map<string, TreeNode[]>();
  for (const node of puzzle.nodes) {
    const key = node.group ?? node.id;
    groups.set(key, [...(groups.get(key) ?? []), node]);
  }
  const result: Record<string, boolean> = {};
  for (const members of groups.values()) {
    const claimed = new Set<string>();
    for (const s of members) {
      if (matchesAnswer(inputs[s.id] ?? '', s.answers)) {
        claimed.add(s.id);
        result[s.id] = true;
      }
    }
    for (const s of members) {
      if (result[s.id]) continue;
      const other = members.find((m) => !claimed.has(m.id) && matchesAnswer(inputs[s.id] ?? '', m.answers));
      if (other) claimed.add(other.id);
      result[s.id] = other !== undefined;
    }
  }
  return result;
}
/** Solución legible, igual para quien resuelve y para quien la revela. */
export function describeSolution(puzzle: Puzzle): string[] {
  switch (puzzle.type) {
    case 'trapped-car':
      return ['¡Nuestro coche ha salido del aparcamiento!'];
    case 'grandma-safe':
      return ['¡Encontraste el reloj de oro de la abuela!'];
    case 'road-trip':
      return ['¡Llegaste a Pula tras completar las siete paradas!'];
    case 'christmas-tree':
      return [puzzle.trip.title, ...puzzle.trip.message];
    case 'couch-stairs':
      return ['El sofá ya está en el salón. ¡Que empiece la peli!'];
    case 'pet-ages':
      return ['¡Las edades de Nala y Lily ya están anotadas en el álbum!'];
    case 'supply-packing':
      return ['¡Las tres mochilas están listas para la expedición!'];
    case 'pistachio':
      return ['Dos raciones iguales de batido de pistacho.'];
    case 'cinema-seats':
      return ['¡Ya tenemos nuestras dos butacas!'];
    case 'window-letter':
      return ['El sobre correcto llevaba nuestros dos nombres.'];
    case 'umbrellas':
      return ['¡Encontraste el paraguas amarillo y el recuerdo que escondía!'];
    case 'first-date':
      return ['¡Ya tenemos un hueco para nuestra primera cita!'];
    case 'venice-route':
      return ['La góndola ha llegado con todas nuestras fotos.'];
    case 'pet-hotel':
      return ['Los cinco huéspedes están en sus habitaciones. ¡Buenas noches!'];
    case 'madrid-bar':
      return ['¡El plato de carne ha llegado a nuestra mesa!'];
    case 'toothbrush':
      return ['¡El cepillo ha vuelto a su vaso!'];
    case 'river':
      return ['Nala, Luka y Lily han cruzado con los tres cuencos de pienso.'];
    case 'mystery':
      return [puzzle.suspects.find((suspect) => suspect.id === puzzle.culpritId)?.name ?? ''];
    case 'album':
      return puzzle.entries.map((entry) => entry.date + ' · ' + entry.photo.alt);
    case 'packing':
      return ['Todo dentro. ¡Nos vamos de viaje!'];
    case 'chat':
      return puzzle.messages.map((message) => (message.sender === 'ivan' ? 'Iván' : 'Tú') + ' · ' + message.text);
    case 'quiz':
      return puzzle.rounds.flatMap(describeSolution);
    case 'text-rounds':
      return puzzle.rounds.map((round) => round.answers[0]!);
    case 'tiles':
    case 'memory':
      return [];
    case 'recall':
      return puzzle.items;
    case 'hangman':
      return puzzle.words;
    case 'menu':
      return puzzle.courses.map((course) => course.options.find((option) => option.id === course.correctId)?.label ?? '');
    case 'photo-map':
      return puzzle.targets.flatMap((target) => target.location ? [target.location.label] : []);
    case 'cipher':
      return [`Mensaje: ${puzzle.phrase}`, `Respuesta: ${puzzle.answers[0] ?? ''}`];
    case 'tree':
      return puzzle.nodes.map((n) => `${n.label}: ${n.answers[0] ?? ''}`);
    case 'map':
      return puzzle.targets.map((t, i) => `${i + 1}. ${t.label ?? formatCoords(t)}`);
    case 'choose':
      return [puzzle.options.find((o) => o.id === puzzle.correctId)?.label ?? ''];
    case 'order':
      return puzzle.correctOrder.map(
        (id, i) => `${i + 1}. ${puzzle.items.find((it) => it.id === id)?.label ?? ''}`,
      );
    case 'match':
      return puzzle.pairs.map((p) => `${p.left} → ${p.right}`);
    case 'word-search':
      return puzzle.words;
    case 'differences':
      return [];
  }
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mezcla determinista que garantiza un orden distinto al original (si hay 2+ elementos). */
export function shuffleDifferent<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  if (result.length < 2) return result;
  const rand = mulberry32(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  if (result.every((item, i) => item === items[i])) result.push(result.shift() as T);
  return result;
}
