import { dms } from '../lib/geo';
import type { CalendarDay } from '../types';
import { photos } from './photos';
import { laterDays } from './laterDays';
import toothbrushArt from '../assets/illustrations/cepillo-fondo.png';
import kinderBueno from '../assets/illustrations/kinder-bueno-white.png';

/**
 * ============================================================
 *  CONTENIDO REAL DEL CALENDARIO  ←  EDITA ESTE ARCHIVO
 * ============================================================
 */

/** Casilla sin configurar: aparece como "pronto" y no se puede abrir ni completar. */
export const unconfigured = (number: number): CalendarDay => ({
  number,
  title: '',
  instructions: '',
});

export const days: CalendarDay[] = [
  // ── Día 1 · El incidente del cepillo ────────────────────────────
  {
    number: 1,
    title: 'El incidente del cepillo de dientes',
    instructions: 'El cepillo ha acabado en el techo. Construye un recorrido para que caiga dentro del vaso.',
    allowReveal: false,
    ornament: 'heart',
    reward: {
      title: 'Kinder Bueno White',
      description: 'Un Kinder Bueno White para celebrar tu primer puzle resuelto.',
      image: kinderBueno,
    },
    puzzle: {
      type: 'toothbrush',
      illustration: toothbrushArt,
    },
  },

  // ── Día 2 · Mensaje cifrado ─────────────────────────────────────
  {
    number: 2,
    title: 'Un mensaje en clave',
    instructions:
      'Busca cada letra del mensaje en el diccionario y sustitúyela por la letra de al lado.',
    allowReveal: false,
    ornament: 'bell',
    reward: {
      title: 'Un ramo de flores',
      description: 'Un ramo para ti, como en nuestra primera conversación.',
    },
    puzzle: {
      type: 'cipher',
      prompt: 'Descifra el mensaje y responde a la pregunta:',
      phrase: '¿Qué le dice un besugo a otro besugo?',
      shift: 3,
      answers: ['¿Quieres ser mi novia?'],
    },
  },

  // ── Día 3 · Árbol genealógico (vertical: generation = fila) ─────
  {
    number: 3,
    title: 'Mi árbol genealógico',
    instructions:
      'Rellena los nombres de mi familia, desde mis abuelos hasta mis hermanos y primos. Las tildes son opcionales.',
    hint: 'Empieza por mí, mi hermano y mis padres, y sube o baja desde ahí.',
    ornament: 'gift',
    puzzle: {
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
    },
  },

  // ── Día 4 · Mapa ────────────────────────────────────────────────
  {
    number: 4,
    title: 'Nuestro mapa',
    instructions:
      'Explora el mapa y coloca un pin por cada lugar de nuestra historia.',
    hint: 'Casi todo está en Europa… menos una.',
    ornament: 'star',
    puzzle: {
      type: 'map',
      prompt: 'Coloca cada pin en el mapa:',
      targets: [
        {
          id: 'beso',
          title: 'El primer beso',
          question: '¿En qué lugar nos dimos el primer beso?',
          lat: dms(41, 34, 8.5, 'N'),
          lng: dms(2, 2, 26.7, 'E'),
          radiusKm: 15,
          label: 'Donde nos dimos el primer beso',
        },
        {
          id: 'bocadillo',
          title: 'El bocadillo',
          question:
            '¿Dónde nos comimos aquel bocadillo en un banco (tan bueno que pedimos otro para llevar) y el coche se quedó apestado a mar?',
          lat: dms(40, 24, 50.3, 'N'),
          lng: dms(3, 42, 11.4, 'W'),
          radiusKm: 15,
          label: 'Madrid',
        },
        {
          id: 'ciudad-italia',
          title: 'Tutta Italia',
          question: '¿Cuál es nuestra ciudad favorita de toda Italia?',
          lat: 45.4384,
          lng: 10.9916,
          radiusKm: 25,
          label: 'Verona',
        },
        {
          id: 'pistacho',
          title: 'Batido de pistacho',
          question: '¿Dónde hacen el batido de pistacho por el que recorrerías Italia otra vez?',
          lat: 45.4408,
          lng: 12.3155,
          radiusKm: 25,
          label: 'Venecia',
        },
        {
          id: 'boda',
          title: 'Cuando nos casemos',
          question: '¿Adónde vamos a ir cuando nos casemos?',
          lat: 34.6851,
          lng: 135.8048,
          radiusKm: 60,
          label: 'Nara (Japón)',
        },
      ],
    },
  },

  {
    number: 5,
    title: 'Sopa de letras',
    instructions: 'Encuentra las cinco palabras escondidas en la cuadrícula.',
    allowReveal: false,
    ornament: 'heart',
    puzzle: {
      type: 'word-search',
      prompt: 'Selecciona con el dedo o el ratón una línea de letras para encontrar las palabras.',
      words: ['SOPITA', 'CACHONDA', 'GUITONS', 'PAULIKUSKIS', 'MOCHI'],
      grid: [
        ['P','A','U','L','I','K','U','S','K','I','S','A','R','E'],
        ['M','E','L','O','N','A','T','I','S','U','R','V','Q','C'],
        ['O','C','A','C','H','O','N','D','A','B','P','E','L','N'],
        ['C','I','R','A','M','U','L','E','S','A','I','S','G','O'],
        ['H','A','N','E','V','O','R','I','T','A','B','U','S','L'],
        ['I','S','O','P','I','T','A','R','E','N','A','M','I','D'],
        ['G','U','I','T','O','N','S','E','L','U','Z','A','N','A'],
        ['R','A','C','I','M','O','L','E','S','T','I','N','A','S'],
        ['E','N','T','R','A','V','E','S','O','L','A','C','I','M'],
        ['S','A','B','O','R','E','S','T','A','R','D','E','C','O'],
        ['L','U','N','A','R','E','S','P','I','N','T','A','M','O'],
        ['A','M','O','R','C','I','T','O','S','D','E','V','E','R'],
        ['B','E','S','U','G','O','S','A','L','A','D','O','S','E'],
        ['T','E','Q','U','I','E','R','O','M','U','C','H','O','S'],
      ],
    },
  },
  {
    number: 6,
    title: 'Encuentra las 10 diferencias',
    instructions: 'Compara las dos fotos y toca las diferencias en la foto modificada.',
    allowReveal: false,
    ornament: 'star',
    puzzle: {
      type: 'differences',
      prompt: 'Toca un detalle diferente en la segunda foto para marcarlo.',
      original: photos.infancia.src,
      modified: photos.infanciaDiferencias.src,
      differences: [
        { id: 'tiara', x: 42.2, y: 18, radius: 7 },
        { id: 'coletero', x: 27.7, y: 33, radius: 5 },
        { id: 'pendientes', x: 30.8, y: 39, radius: 4 },
        { id: 'puno', x: 28, y: 70, radius: 9 },
        { id: 'una', x: 40, y: 59, radius: 5 },
        { id: 'pelo', x: 68, y: 14, radius: 12 },
        { id: 'gafas', x: 73, y: 34, radius: 8 },
        { id: 'camiseta', x: 75, y: 75, radius: 15 },
        { id: 'logo', x: 74, y: 77, radius: 5 },
        { id: 'cuadro', x: 95, y: 12, radius: 5 },
      ],
    },
  },
  {
    number: 7,
    title: '¿Dónde hicimos esta foto?',
    instructions: 'Recorre las fotos y coloca cada recuerdo en el mapa.',
    allowReveal: false,
    ornament: 'bauble',
    puzzle: {
      type: 'photo-map',
      prompt: '¿Dónde estábamos?',
      // Añadir location con lat, lng, radiusKm y label al confirmar cada lugar.
      targets: [
        { id: 'noche', photo: photos.noche },
        { id: 'arboles', photo: photos.arboles },
        { id: 'coche', photo: photos.coche },
        { id: 'flores', photo: photos.flores },
        { id: 'postre', photo: photos.postre },
        { id: 'pasta', photo: photos.pasta },
      ],
    },
  },
  {
    number: 8,
    title: 'El ahorcado',
    instructions: 'Adivina las cuatro palabras. Tienes seis fallos por palabra y puedes volver a intentarlo.',
    allowReveal: false,
    ornament: 'bell',
    puzzle: { type: 'hangman', words: ['SIFILIS', 'BESUGO', 'MIKASA', 'LEGENDARIO'] },
  },
  {
    number: 9,
    title: 'Cena en el Carnal',
    instructions: 'La carne del Carnal ya está lista, pero el local está a rebosar. Abre paso al camarero para que llegue a nuestra mesa antes de que se enfríe.',
    allowReveal: false,
    ornament: 'candy',
    puzzle: { type: 'madrid-bar' },
  },
  ...laterDays,
];

