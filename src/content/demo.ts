import type { CalendarDay } from '../types';

/**
 * EJEMPLOS FICTICIOS SOLO PARA DESARROLLO. No contienen nada real.
 * Solo se usan desde el panel de desarrollo (`npm run dev`); la web de producción
 * nunca los carga. Ningún ejemplo tiene premio, a propósito.
 * Mecánicas: día 1 = elegir, día 3 = ordenar, día 24 = emparejar.
 */
export const demoDays: CalendarDay[] = [
  {
    number: 1,
    title: 'DEMO · Elegir',
    instructions: 'Ejemplo ficticio de la mecánica «Elegir». Lee la pregunta y toca la opción que creas correcta.',
    hint: 'Piensa en lo que se pone en lo más alto del árbol.',
    ornament: 'star',
    puzzle: {
      type: 'choose',
      question: '¿Qué adorno se coloca normalmente en la punta del árbol?',
      options: [
        { id: 'a', label: 'Una campana' },
        { id: 'b', label: 'Una estrella' },
        { id: 'c', label: 'Un bastón de caramelo' },
      ],
      correctId: 'b',
    },
  },
  {
    number: 3,
    title: 'DEMO · Ordenar',
    instructions: 'Ejemplo ficticio de la mecánica «Ordenar». Ordena las tarjetas de la más pequeña a la más grande.',
    hint: 'Una gota de nieve es más pequeña que un muñeco, y un muñeco más que una montaña.',
    ornament: 'snowflake',
    puzzle: {
      type: 'order',
      prompt: 'Ordena de más pequeño a más grande:',
      items: [
        { id: 'montana', label: 'Montaña nevada' },
        { id: 'copo', label: 'Copo de nieve' },
        { id: 'muneco', label: 'Muñeco de nieve' },
        { id: 'bola', label: 'Bola de nieve' },
      ],
      correctOrder: ['copo', 'bola', 'muneco', 'montana'],
    },
  },
  {
    number: 24,
    title: 'DEMO · Emparejar',
    instructions:
      'Ejemplo ficticio de la mecánica «Emparejar», resoluble con lo que ves aquí. En este árbol de demo la estrella es amarilla, la bola es roja y el lazo es verde. Toca un elemento y luego su pareja.',
    hint: 'Usa los colores que se citan en las instrucciones.',
    ornament: 'heart',
    puzzle: {
      type: 'match',
      prompt: 'Une cada adorno con su color:',
      pairs: [
        { id: 'estrella', left: 'Estrella', right: 'Amarillo' },
        { id: 'bola', left: 'Bola', right: 'Rojo' },
        { id: 'lazo', left: 'Lazo', right: 'Verde' },
      ],
    },
  },
];
