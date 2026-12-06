export type OrnamentId =
  | 'star'
  | 'bauble'
  | 'bell'
  | 'candle'
  | 'gift'
  | 'heart'
  | 'snowflake'
  | 'candy';

export interface TextOption {
  id: string;
  label: string;
  photo?: Photo;
}

export interface AlbumPuzzle {
  type: 'album';
  entries: { id: string; date: string; photo: Photo }[];
  extraPhotos?: Photo[];
}

export interface MysteryPuzzle {
  type: 'mystery';
  image: string;
  suspects: { id: string; name: string; statement: string }[];
  culpritId: string;
  explanation: string;
}

export interface RiverPuzzle {
  type: 'river';
  artwork: string;
  capacity: number;
}

export interface ToothbrushPuzzle {
  type: 'toothbrush';
  illustration: string;
}

export interface QuizPuzzle {
  type: 'quiz';
  rounds: (ChoosePuzzle & { photo?: Photo; zoom?: number })[];
}

export interface TextRoundsPuzzle {
  type: 'text-rounds';
  rounds: { question: string; answers: string[] }[];
}

export interface ChatPuzzle {
  type: 'chat';
  date: string;
  storyImage: string;
  messages: { id: string; sender: 'ivan' | 'pareja'; text: string; replyTo?: string }[];
}

export interface TilesPuzzle {
  type: 'tiles';
  photo: Photo;
  size: number;
}

export interface MemoryPuzzle {
  type: 'memory';
  photos: Photo[];
}

export interface RecallPuzzle {
  type: 'recall';
  items: string[];
  options: string[];
}

export type PackingCell = readonly [x: number, y: number];
export interface PackingPuzzle {
  type: 'packing';
  columns: number;
  rows: number;
  pieces: { id: string; label: string; icon: string; color: string; cells: PackingCell[] }[];
}

/** Elegir: una pregunta con varias opciones y una sola correcta. */
export interface ChoosePuzzle {
  type: 'choose';
  question: string;
  options: TextOption[];
  correctId: string;
}

/** Ordenar: `correctOrder` lista los ids de `items` en el orden correcto. */
export interface OrderPuzzle {
  type: 'order';
  prompt: string;
  layout?: 'album';
  albumPhotos?: Photo[];
  items: TextOption[];
  correctOrder: string[];
}

/** Emparejar: cada pareja une un elemento de la izquierda con uno de la derecha. */
export interface MatchPuzzle {
  type: 'match';
  prompt: string;
  pairs: { id: string; left: string; right: string }[];
}

export interface WordSearchPuzzle {
  type: 'word-search';
  prompt: string;
  words: string[];
  grid: string[][];
}

export interface DifferencesPuzzle {
  type: 'differences';
  prompt: string;
  original: string;
  modified: string;
  differences: { id: string; x: number; y: number; radius: number }[];
}

/**
 * Mensaje cifrado (César). Se muestra `phrase` desplazada `shift` letras y hay que
 * escribir la respuesta (cualquiera de `answers`, sin exigir exactitud).
 */
export interface CipherPuzzle {
  type: 'cipher';
  prompt: string;
  /** Frase original, sin cifrar (se muestra cifrada). */
  phrase: string;
  shift: number;
  /** Respuestas aceptadas; la primera es la que se muestra como solución. */
  answers: string[];
}

export interface TreeNode {
  id: string;
  /** Parentesco que se muestra en el nodo (corto; sin dar el nombre). */
  label: string;
  /** Nombres aceptados para esta persona (variantes, apodos). */
  answers: string[];
  /** Nodos con el mismo `group` son intercambiables (p. ej. dos hermanos). */
  group?: string;
  /** Fila del árbol (0 = la generación más antigua, arriba). */
  generation: number;
  /** Posición horizontal; admite decimales para centrar una tarjeta entre otras dos. */
  row: number;
}

/** Una familia: los `parents` se unen y de ellos cuelgan los `children` (ids de nodos). */
export interface TreeFamily {
  parents: string[];
  children: string[];
}

/** Árbol genealógico dibujado con nodos: hay que escribir el nombre de cada persona. */
export interface TreePuzzle {
  type: 'tree';
  prompt: string;
  nodes: TreeNode[];
  families: TreeFamily[];
  /** Títulos opcionales de cada generación, de arriba abajo. */
  generationLabels?: string[];
}

export interface MapTarget {
  id: string;
  /** Título corto para la lista / el paso (opcional). */
  title?: string;
  question: string;
  lat: number;
  lng: number;
  /** Margen de error para darlo por bueno. */
  radiusKm: number;
  /** Nombre del sitio, para mostrar la solución. */
  label?: string;
  photo?: Photo;
}

export interface PhotoMapPuzzle {
  type: 'photo-map';
  prompt: string;
  targets: {
    id: string;
    photo: Photo;
    location?: { lat: number; lng: number; radiusKm: number; label: string };
  }[];
}

export interface HangmanPuzzle {
  type: 'hangman';
  words: string[];
}

export interface MenuPuzzle {
  type: 'menu';
  courses: { id: string; title: string; options: TextOption[]; correctId: string }[];
}

export interface MadridBarPuzzle {
  type: 'madrid-bar';
}

export interface PetHotelPuzzle {
  type: 'pet-hotel';
  background: string;
  portraits: string;
}

export interface VenicePuzzle {
  type: 'venice-route';
  memories: { node: number; photo: Photo }[];
}

export interface FirstDatePuzzle {
  type: 'first-date';
}

export interface UmbrellasPuzzle {
  type: 'umbrellas';
}

export type LateThreePuzzle = { type: 'pistachio' } | { type: 'cinema-seats' } | { type: 'window-letter' } | { type: 'supply-packing' };

export interface PetAgesPuzzle {
  type: 'pet-ages';
  illustration: string;
}

export interface CouchStairsPuzzle {
  type: 'couch-stairs';
}

export interface ChristmasTreePuzzle {
  type: 'christmas-tree';
  gifts: { icon: string; message: string }[];
  trip: { title: string; message: string[] };
}

/** Geoguessr: colocar un pin en el mapa por cada pregunta. */
export interface MapPuzzle {
  type: 'map';
  prompt: string;
  targets: MapTarget[];
}

export type Puzzle = { type: 'trapped-car' } | { type: 'grandma-safe' } | { type: 'road-trip' } | ChoosePuzzle | OrderPuzzle | MatchPuzzle | WordSearchPuzzle | DifferencesPuzzle | CipherPuzzle | TreePuzzle | MapPuzzle | PhotoMapPuzzle | HangmanPuzzle | MenuPuzzle | QuizPuzzle | TextRoundsPuzzle | TilesPuzzle | MemoryPuzzle | RecallPuzzle | ChatPuzzle | PackingPuzzle | AlbumPuzzle | MysteryPuzzle | RiverPuzzle | ToothbrushPuzzle | MadridBarPuzzle | PetHotelPuzzle | VenicePuzzle | FirstDatePuzzle | UmbrellasPuzzle | LateThreePuzzle | PetAgesPuzzle | CouchStairsPuzzle | ChristmasTreePuzzle;

/** Premio de una casilla. Texto libre; nunca guardes códigos canjeables aquí. */
export interface Reward {
  title: string;
  description: string;
  image?: string;
  icon?: string;
  letter?: { greeting: string; paragraphs: string[]; signature: string };
}

/** Foto local (importada desde src/assets/photos). */
export interface Photo {
  src: string;
  /** Descripción para lectores de pantalla. */
  alt: string;
  /** Texto opcional escrito bajo la polaroid. */
  caption?: string;
  /** Encuadre en la miniatura cuadrada, p. ej. 'center 25%'. */
  focus?: string;
}

export interface CalendarDay {
  /** 1..24 */
  number: number;
  title: string;
  instructions: string;
  /** Opcional: sin pista, no se ofrece el botón de pista. */
  hint?: string;
  /**
   * Si es `false`, no se ofrece «Revelar la solución» (el jugador tiene que resolverlo).
   * Por defecto se puede revelar.
   */
  allowReveal?: boolean;
  ornament?: OrnamentId;
  /** Sin puzle (o puzle inválido) = casilla sin configurar. */
  puzzle?: Puzzle;
  /** Sin premio = no se muestra ninguna tarjeta de premio. */
  reward?: Reward;
  /** Foto-recuerdo que aparece tras resolver la casilla. */
  photo?: Photo;
}

export type SolveMethod = 'solved' | 'revealed';

export interface Progress {
  /** número de casilla -> cómo se completó */
  completed: Record<number, SolveMethod>;
  /** casillas en las que se pidió pista */
  hinted: number[];
}

export interface MadridDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export type CalendarStatus =
  | { phase: 'before' }
  | { phase: 'open'; today: number }
  | { phase: 'after' };
