import type { CalendarDay } from '../types';
import { photos } from './photos';
import firstConversation from '../assets/photos/primera-conversacion.jpeg';
import sofaMystery from '../assets/illustrations/misterio-sofa.png';
import hotelBackground from '../assets/illustrations/hotel-fondo.png';
import agesAlbum from '../assets/illustrations/album-nala-lily.jpg';
import { venicePuzzle } from './venice';
import { christmasTreePuzzle } from './christmasTree';

// Primera versión. Cambia aquí las preguntas, fotos y respuestas de los días 10–24.
export const laterDays: CalendarDay[] = [
  {
    number: 10, title: 'Una noche en el hotel de los cinco', allowReveal: false, ornament: 'heart',
    instructions: 'Hay cinco habitaciones y cinco huéspedes exigentes. Lee sus condiciones y decide quién duerme en cada puerta.',
    puzzle: { type: 'pet-hotel', background: hotelBackground, portraits: sofaMystery },
  },
  {
    number: 11, title: 'Un recuerdo en piezas', allowReveal: false, ornament: 'gift',
    instructions: 'Nuestra foto se ha roto en nueve trocitos. Júntalos para recuperar el recuerdo.',
    puzzle: { type: 'tiles', photo: photos.venecia, size: 3 },
    photo: photos.venecia,
  },
  {
    number: 12, title: 'Nuestro álbum', allowReveal: false, ornament: 'bauble',
    instructions: 'Cada página tiene una fecha. Encuentra la foto que pertenece a cada una y completa nuestro álbum.',
    // Fechas tomadas de los metadatos o del nombre de archivo. Revisar con las fechas originales.
    puzzle: { type: 'album', entries: [
      { id: 'guino', date: '13 de septiembre de 2025', photo: photos.guino },
      { id: 'barca', date: '21 de diciembre de 2025', photo: photos.barca },
      { id: 'abrazo', date: '1 de enero de 2026', photo: photos.abrazo },
      { id: 'coche', date: '3 de abril de 2026', photo: photos.coche },
      { id: 'flores', date: '24 de mayo de 2026', photo: photos.flores },
      { id: 'postre', date: '28 de agosto de 2026', photo: photos.postre },
      { id: 'pasta', date: '29 de agosto de 2026', photo: photos.pasta },
    ], extraPhotos: [
      photos.infancia, photos.infanciaDiferencias, photos.venecia, photos.espejo,
      photos.besoMirador, photos.atardecer, photos.tarta, photos.miradorMorritos,
      photos.mirador, photos.gato, photos.noche, photos.arboles, photos.primeraConversacion,
    ] },
  },
  {
    number: 13, title: 'Así empezó todo', allowReveal: false, ornament: 'heart',
    instructions: 'Nuestra primera conversación se ha desordenado. Elige qué mensaje iba después para reconstruirla.',
    puzzle: {
      type: 'chat',
      date: '3 de junio · 20:42',
      storyImage: firstConversation,
      messages: [
        { id: 'flores', sender: 'ivan', text: 'esta bien saber cuales son tus favoritas asi ya se cuales regalarte 😌' },
        { id: 'cita', sender: 'pareja', text: 'hombre es un puntazo para una primera cita eh :)' },
        { id: 'risa', sender: 'ivan', text: 'jajajajja ya ves' },
        { id: 'cuando', sender: 'ivan', text: 'cuando dices que la tenemos?' },
        { id: 'encargo', sender: 'ivan', text: 'para ir encargandolas' },
        { id: 'examenes', sender: 'pareja', text: 'mmmm yo cuando acabe exámenes', replyTo: 'cuando' },
      ],
    },
  },
  {
    number: 14, title: 'El misterio del sofá', allowReveal: false, ornament: 'star',
    instructions: 'Alguien se ha meado en el sofá. Los cinco estaban en casa y solo uno ha sido. La persona culpable ha mentido y los otros cuatro dicen la verdad.',
    puzzle: {
      type: 'mystery',
      image: sofaMystery,
      culpritId: 'merlin',
      explanation: 'Si Luka mintiera, él sería el culpable. Pero entonces Lily también mentiría al decir que Luka no fue. Así que Luka dice la verdad: el culpable es Merlin o Nala. Si fuera Nala, Lily y Maya mentirían a la vez. Por tanto, fue Merlin. Su «yo no fui» es la única mentira y los otros cuatro dicen la verdad.',
      suspects: [
        { id: 'lily', name: 'Lily', statement: 'Ni Nala ni Luka lo hicieron. ¡Podéis investigar todo lo que queráis!' },
        { id: 'nala', name: 'Nala', statement: 'No fueron ni Maya ni Lily. No perdáis de vista a los demás…' },
        { id: 'luka', name: 'Luka', statement: 'Ha sido Merlin o ha sido Nala. Solo uno de los dos pudo hacerlo.' },
        { id: 'maya', name: 'Maya', statement: 'Nala es inocente, y yo también. ¡Esa mancha no es cosa nuestra!' },
        { id: 'merlin', name: 'Merlin', statement: 'Yo no fui. Aunque… he de admitir que el sofá parecía muy cómodo.' },
      ],
    },
  },
  {
    number: 15, title: 'Parejas de recuerdos', allowReveal: false, ornament: 'heart',
    instructions: 'Da la vuelta a las cartas y encuentra las seis parejas de fotos.',
    puzzle: { type: 'memory', photos: [photos.noche, photos.venecia, photos.coche, photos.pasta, photos.flores, photos.gato] },
  },
  {
    number: 16, title: 'Perdidos entre los canales de Venecia', allowReveal: false, ornament: 'star',
    instructions: 'Seis fotos de nuestro viaje se han quedado en los canales. Sube a la góndola, recupéralas y llega al muelle antes de quedarte sin remadas.',
    puzzle: venicePuzzle,
  },
  {
    number: 17, title: 'La travesía del río', allowReveal: false, ornament: 'snowflake',
    instructions: 'Ayuda a tres ovejas y dos lobos a cruzar el río. La barca lleva uno o dos animales y al menos uno debe viajar en cada trayecto. En cada orilla, si hay ovejas, nunca puede haber más lobos que ovejas.',
    puzzle: { type: 'river', sheep: 3, wolves: 2, capacity: 2 },
  },
  {
    number: 18, title: 'Aquí cabe todo', allowReveal: false, ornament: 'gift',
    instructions: 'Nos vamos de viaje y falta cerrar la maleta. Encaja todos los objetos sin que se solapen ni sobresalgan. Puedes girarlos.',
    puzzle: {
      type: 'packing', columns: 6, rows: 5,
      pieces: [
        { id: 'neceser', label: 'Neceser', icon: '🧴', color: '#dfc0ab', cells: [[2, 0], [0, 1], [1, 1], [2, 1], [3, 1]] },
        { id: 'camara', label: 'Cámara', icon: '📷', color: '#b0c7ba', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
        { id: 'ropa', label: 'Ropa doblada', icon: '👕', color: '#d4b2c8', cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]] },
        { id: 'cepillo', label: 'Cepillo de dientes', icon: '🪥', color: '#e3ce9c', cells: [[0, 0], [0, 1]] },
        { id: 'cargador', label: 'Cargador', icon: '🔌', color: '#b9bed8', cells: [[0, 0], [1, 0], [1, 1]] },
        { id: 'toalla', label: 'Toalla', icon: '🧣', color: '#b0cbd7', cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]] },
        { id: 'zapatos', label: 'Zapatillas', icon: '👟', color: '#d8bd9c', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
      ],
    },
  },
  {
    number: 19, title: 'Los paraguas de MacLaren’s', allowReveal: false, ornament: 'candle',
    instructions: 'Cuatro personas dejaron sus paraguas en el guardarropa y el camarero los desordenó. Colócalos según las pistas para descubrir dónde va el amarillo y qué recuerdo esconde.',
    puzzle: { type: 'umbrellas' },
    photo: photos.flores,
  },
  {
    number: 20, title: 'Dos batidos de pistacho', allowReveal: false, ornament: 'bell',
    instructions: 'Solo queda una jarra de batido de pistacho. Reparte el contenido a partes iguales entre la jarra y el vaso grande sin tirar nada.',
    puzzle: { type: 'pistachio' },
  },
  {
    number: 21, title: 'El cine de dos entradas', allowReveal: false, ornament: 'bauble',
    instructions: 'Nos han dado dos entradas con el número borrado. Examina la sala y encuentra las únicas dos butacas que encajan con lo que recordamos.',
    puzzle: { type: 'cinema-seats' },
  },
  {
    number: 22, title: '¿Cuántos meses tienen Nala y Lily?', allowReveal: false, ornament: 'heart',
    instructions: 'Alguien olvidó anotar sus edades en el álbum. Lee las notas y deduce cuántos meses tiene hoy cada una en este acertijo.',
    puzzle: { type: 'pet-ages', illustration: agesAlbum },
  },
  {
    number: 23, title: '¡PIVOT!', allowReveal: false, ornament: 'star',
    instructions: 'Como Ross y Rachel en Friends, tenemos que mover el sofá hasta el salón. Esta vez ha llegado en cuatro piezas desordenadas: usa la plataforma y los apartaderos para colocarlas en su sitio. ¡PIVOT!',
    puzzle: { type: 'couch-stairs' },
  },
  {
    number: 24, title: 'Nuestro árbol de Navidad', allowReveal: false, ornament: 'heart',
    instructions: 'Es Nochebuena. Bajo el árbol hay regalos para ti. Coge uno y ábrelo para descubrir su mensaje.',
    puzzle: christmasTreePuzzle,
    reward: {
      title: christmasTreePuzzle.trip.title,
      description: christmasTreePuzzle.trip.message.join(' '),
    },
  },
];
