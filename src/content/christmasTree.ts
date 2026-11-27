import type { ChristmasTreePuzzle } from '../types';

// Frases provisionales: cambia estos textos cuando quieras personalizar el árbol.
export const christmasTreePuzzle: ChristmasTreePuzzle = {
  type: 'christmas-tree',
  gifts: [
    { icon: '♥', message: 'Por aquel primer mensaje que lo empezó todo.' },
    { icon: '✿', message: 'Por las flores que nos hicieron hablar de una primera cita.' },
    { icon: '☼', message: 'Por los planes que empiezan con una idea y terminan siendo un recuerdo.' },
    { icon: '♫', message: 'Por todas las canciones que nos acompañan.' },
    { icon: '▣', message: 'Por las fotos que nos hacen volver a esos días.' },
    { icon: '♣', message: 'Por cada viaje en el que nos hemos perdido y reído juntos.' },
    { icon: '☂', message: 'Por los pequeños detalles que solo nosotros entendemos.' },
    { icon: '✦', message: 'Por las noches de sofá y una peli por elegir.' },
    { icon: '●', message: 'Por las comidas que siempre queremos repetir.' },
    { icon: '❋', message: 'Por Nala, Lily y todos los momentos que compartimos con ellos.' },
    { icon: '☾', message: 'Por hacer especiales incluso los días más normales.' },
    { icon: '♥', message: 'Y por todos los recuerdos que todavía nos quedan por vivir.' },
  ],
  // El destino y el texto final se pueden añadir aquí cuando estén decididos.
  trip: {
    title: '¡Nos vamos de viaje!',
    message: [
      'Tu regalo de Navidad es un viaje para los dos.',
      'Me hace ilusión descubrir otro lugar contigo y volver con una historia más que contar.',
    ],
  },
};