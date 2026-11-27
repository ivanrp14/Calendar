import type { VenicePuzzle } from '../types';
import burano from '../assets/photos/venecia-ruta/burano.jpg';
import libreria from '../assets/photos/venecia-ruta/libreria.jpg';
import pasta from '../assets/photos/venecia-ruta/pasta.jpg';
import beso from '../assets/photos/venecia-ruta/beso.jpg';
import plaza from '../assets/photos/venecia-ruta/plaza.jpg';
import helados from '../assets/photos/venecia-ruta/helados.jpg';

export const venicePuzzle: VenicePuzzle = {
  type: 'venice-route',
  memories: [
    { node: 8, photo: { src: burano, alt: 'Una copa junto al canal de casas de colores', caption: 'Una copa con vistas a las casas de Burano.' } },
    { node: 5, photo: { src: libreria, alt: 'Un gato dormido encima de una pila de libros', caption: 'El gato de la librería eligió la mejor cama.' } },
    { node: 7, photo: { src: pasta, alt: 'Dos raciones de pasta para llevar', caption: 'Dos pastas y un descanso en el camino.' } },
    { node: 11, photo: { src: beso, alt: 'Un beso con el Gran Canal al fondo', caption: 'Un beso sobre el Gran Canal.' } },
    { node: 10, photo: { src: plaza, alt: 'Foto delante del campanario de San Marcos', caption: 'La foto de rigor en la plaza de San Marcos.' } },
    { node: 14, photo: { src: helados, alt: 'Dos helados junto a una calle de Venecia', caption: 'Dos helados para seguir el paseo.' } },
  ],
};
