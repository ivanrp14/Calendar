import type { CalendarDay } from '../types';
import { photos } from './photos';
import hotelGuests from '../assets/illustrations/hotel-huespedes.png';
import hotelBackground from '../assets/illustrations/hotel-fondo.png';
import riverArtwork from '../assets/illustrations/rio-mascotas.png';
import agesAlbum from '../assets/illustrations/album-nala-lily.jpg';
import pinkCase from '../assets/illustrations/funda-rosa.jpg';
import { venicePuzzle } from './venice';
import { christmasTreePuzzle } from './christmasTree';

// Primera versión. Cambia aquí las preguntas, fotos y respuestas de los días 10–24.
export const laterDays: CalendarDay[] = [
  {
    number: 10, title: 'Una noche en el hotel de los cinco', allowReveal: false, ornament: 'heart',
    instructions: 'Hay cinco habitaciones y cinco huéspedes exigentes. Lee sus condiciones y decide quién duerme en cada puerta.',
    reward: {
      title: 'Una funda rosa',
      description: 'Una funda rosa para ti, Paulikuskis.',
      image: pinkCase,
    },
    puzzle: { type: 'pet-hotel', background: hotelBackground, portraits: hotelGuests },
  },
  {
    number: 11, title: 'Un recuerdo en piezas', allowReveal: false, ornament: 'gift',
    instructions: 'Nuestra foto de pequeños se ha roto en 25 trocitos. Júntalos para recuperar el recuerdo.',
    reward: {
      title: 'Un juguete para los dos',
      description: 'Un juguete para disfrutar los dos juntos, jeje.',
      icon: '😏',
    },
    puzzle: { type: 'tiles', photo: photos.infancia, size: 5 },
    photo: photos.infancia,
  },
  {
    number: 12, title: 'Nuestro álbum', allowReveal: false, ornament: 'bauble',
    instructions: 'Cada página tiene una fecha. Encuentra la foto que pertenece a cada una y completa nuestro álbum.',
    reward: {
      title: 'Una cena de sushi por tu cumple',
      description: 'En un mes es tu cumpleaños, así que te adelanto el regalito: una cena de sushi.',
      icon: '🍣',
    },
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
    number: 13, title: '¿Cuántos meses tienen Nala y Lily?', allowReveal: false, ornament: 'heart',
    instructions: 'Alguien olvidó anotar sus edades en el álbum. Lee las notas y deduce cuántos meses tiene hoy cada una en este acertijo.',
    reward: {
      title: 'Una escapada a donde tú elijas',
      description: 'Tú eliges el destino y yo pongo el coche y la gasolina.',
      icon: '🚗',
    },
    puzzle: { type: 'pet-ages', illustration: agesAlbum },
  },
  {
    number: 14,
    title: 'Parejas de recuerdos',
    reward: {
      title: 'Premio secreto',
      description: 'Pista: mira en un calcetín de un gran hombre.',
      icon: '🎁',
    },
    instructions: 'Da la vuelta a las cartas y encuentra las seis parejas de fotos.',
    allowReveal: false,
    ornament: 'star',
    puzzle: { type: 'memory', photos: [photos.noche, photos.venecia, photos.coche, photos.pasta, photos.flores, photos.gato] },
  },
  {
    number: 15, title: 'Encuentra las 10 diferencias', allowReveal: false, ornament: 'heart',
    instructions: 'Compara las dos fotos y toca las diferencias en la foto modificada.',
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
    number: 16, title: 'Perdidos entre los canales de Venecia', allowReveal: false, ornament: 'star',
    reward: {
      title: 'Un paseo con perritos',
      description: 'Vale por una visita juntos a un centro de adopción de animales para sacar a pasear a los perritos.',
      icon: '🐾',
    },
    instructions: 'Seis fotos de nuestro viaje se han quedado en los canales. Sube a la góndola, recupéralas y llega al muelle antes de quedarte sin remadas.',
    puzzle: venicePuzzle,
  },
  {
    number: 17, title: 'La travesía del río', allowReveal: false, ornament: 'snowflake',
    instructions: 'Lleva a Nala, Luka y Lily a la otra orilla con sus tres cuencos de pienso. La barca puede llevar una o dos fichas en cada viaje, entre mascotas y cuencos.',
    puzzle: { type: 'river', artwork: riverArtwork, capacity: 2 },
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
    number: 22, title: 'La caja fuerte de la Dolores', allowReveal: false, ornament: 'heart',
    instructions: 'Tenemos que encontrar el reloj de oro de mi abuela para venderlo y poder pagar nuestra casa nueva. Lo guardó en esta caja fuerte y nos dejó una nota con tres pistas. ¿Podrás averiguar la combinación?',
    puzzle: { type: 'grandma-safe' },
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
