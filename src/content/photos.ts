import type { Photo } from '../types';
import { venicePuzzle } from './venice';
import atardecer from '../assets/photos/atardecer.jpg';
import besoMirador from '../assets/photos/beso-mirador.jpg';
import espejo from '../assets/photos/espejo.jpg';
import gato from '../assets/photos/gato.jpg';
import infancia from '../assets/photos/infancia.jpg';
import infanciaDiferencias from '../assets/photos/infancia-diferencias.jpg';
import mirador from '../assets/photos/mirador.jpg';
import miradorMorritos from '../assets/photos/mirador-morritos.jpg';
import tarta from '../assets/photos/tarta.jpg';
import venecia from '../assets/photos/venecia.jpg';
import noche from '../assets/photos/72C2F52E_IMG_6259.jpg';
import arboles from '../assets/photos/8954BDAD_IMG_6320.jpg';
import coche from '../assets/photos/IMG20260403114424.jpg';
import flores from '../assets/photos/IMG20260524131555.jpg';
import postre from '../assets/photos/IMG20260828114314.jpg';
import pasta from '../assets/photos/IMG20260829211146.jpg';
import abrazo from '../assets/photos/A8D444CD-025A-4992-8343-0A4464775036.JPG?url';
import barca from '../assets/photos/IMG_6869.jpg';
import guino from '../assets/photos/IMG_6365.jpg';
import primeraConversacion from '../assets/photos/primera-conversacion.jpeg';

/**
 * Fotos disponibles. Añade `caption` para escribir algo bajo la polaroid.
 * AVISO: una vez publicada la web, cualquiera con el enlace puede ver estas fotos.
 */
export const photos = {
  abrazo: { src: abrazo, alt: 'Los dos abrazados frente al espejo' },
  barca: { src: barca, alt: 'Selfie con la camiseta del Barça' },
  guino: { src: guino, alt: 'Guiñando un ojo en una calle empedrada' },
  primeraConversacion: { src: primeraConversacion, alt: 'Captura de nuestra primera conversación' },
  noche: { src: noche, alt: 'Los dos de noche, con un edificio iluminado al fondo' },
  arboles: { src: arboles, alt: 'Selfie de los dos bajo los árboles' },
  coche: { src: coche, alt: 'Selfie de los dos dentro del coche' },
  flores: { src: flores, alt: 'Los dos al aire libre, con vestido de flores y polo blanco' },
  postre: { src: postre, alt: 'Probando un postre en una mesa de madera' },
  pasta: { src: pasta, alt: 'Comiendo pasta junto a una lámpara roja' },
  infancia: { src: infancia, alt: 'Foto de infancia de los dos', focus: 'center 35%' },
  infanciaDiferencias: { src: infanciaDiferencias, alt: 'Foto de infancia con diez diferencias' },
  venecia: { src: venecia, alt: 'Selfie sobre el Gran Canal de Venecia', focus: 'center 30%' },
  espejo: { src: espejo, alt: 'Foto en el espejo, abrazados', focus: 'center 35%' },
  besoMirador: { src: besoMirador, alt: 'Un beso en un mirador sobre el mar', focus: 'center 30%' },
  atardecer: { src: atardecer, alt: 'Selfie al atardecer', focus: 'center 30%' },
  tarta: { src: tarta, alt: 'Juntos de noche con una tarta con velas', focus: 'center 40%' },
  miradorMorritos: { src: miradorMorritos, alt: 'Haciendo morritos en un mirador', focus: 'center 30%' },
  mirador: { src: mirador, alt: 'Juntos en un mirador sobre el mar', focus: 'center 30%' },
  gato: { src: gato, alt: 'Con el gato en brazos', focus: 'center 40%' },
} satisfies Record<string, Photo>;

/**
 * Fotos del cordel de la portada (visibles desde el primer día).
 * Si quieres que una foto sea sorpresa de una casilla, quítala de aquí
 * y úsala como `photo` en days.ts.
 */
export const galleryPhotos: Photo[] = [
  photos.atardecer,
  photos.besoMirador,
  photos.espejo,
  photos.infancia,
  photos.venecia,
  photos.tarta,
  photos.miradorMorritos,
  photos.mirador,
  photos.gato,
  photos.abrazo,
  photos.barca,
  photos.guino,
  photos.noche,
  photos.arboles,
  photos.coche,
  photos.flores,
  photos.postre,
  photos.pasta,
  ...venicePuzzle.memories.map(({ photo }) => photo),
];
