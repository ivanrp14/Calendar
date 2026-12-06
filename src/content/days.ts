import { dms } from '../lib/geo';
import type { CalendarDay } from '../types';
import { laterDays } from './laterDays';
import firstConversation from '../assets/photos/primera-conversacion.jpeg';
import toothbrushArt from '../assets/illustrations/cepillo-fondo.png';
import kinderBueno from '../assets/illustrations/kinder-bueno-white.png';
import catMouse from '../assets/illustrations/raton-gatito-rosa.avif';
import sofaMystery from '../assets/illustrations/misterio-sofa.png';
import schokoBons from '../assets/illustrations/kinder-schoko-bons-white.webp';
import patoAmor from '../assets/illustrations/pato-del-amor.jpg';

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
      icon: '💐',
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

  // ── Día 3 · Ruta en coche ─────
  {
    number: 3,
    title: 'Una última gasolinera',
    reward: {
      title: 'Una cartita para ti',
      description: 'Un sobre para Paulikuskis.',
      letter: {
        greeting: 'Hola, Paulikuskis:',
        paragraphs: [
          'Te escribo esta mini cartita solo para agradecerte este añito que llevamos juntos. Ha sido complicado, pero hemos llegado hasta aquí. Y yo creo que el esfuerzo que hemos puesto los dos, sobre todo tú, ha valido la pena. Sé que los sacrificios que hacemos el uno por el otro valen y valdrán la pena siempre.',
          'Cuando pasen los años y los aniversarios y nos pasen cosas buenas, las valoraremos muchísimo. Echaremos la vista atrás y sabremos que esos problemas y las cosas malas que hayan pasado no se comparan con todas las cosas buenas que nos quedan por vivir.',
          'Aunque no sea tan moñas como tú, o al menos no lo parezca tanto, estoy deseando que lleguen esos días y tengamos todo lo que siempre hemos querido. Aunque, pensándolo bien, el camino hasta allí va a ser lo bonito.',
          'Porque por muchas ganas que tenga de todo lo que nos espera, también me gusta mucho lo que ya tenemos. Me gusta contarte cualquier tontería que me ha pasado y que acabemos riéndonos de otra cosa. Me gusta que hasta ir a por un batido de pistacho pueda ser un plan que me haga ilusión solo porque voy contigo. Y me encanta que un día cualquiera pueda acabar siendo uno de esos que luego recordamos con un «¿te acuerdas?».',
          'Gracias por las veces que has tenido paciencia conmigo y por todo lo que has hecho para que sigamos aquí. A veces doy por hecho que sabes lo mucho que lo valoro y luego se me olvida decírtelo. Hoy quería que lo tuvieras por escrito, por si un día te apetece volver a leerlo.',
          'Tengo ganas de seguir haciendo planes contigo, de cumplir los que llevamos tiempo imaginando y de que nos salgan otros que ni se nos habían ocurrido. Y, entre tanto plan, también quiero más ratos de sofá, más abrazos de esos que duran un poquito más y más noches en las que digamos «venga, una más» y al final veamos tres.',
          'Qué suerte haber contestado a aquella historia de las flores. Si pudiera volver a ese día, te escribiría otra vez. Y si me volvieras a decir que era un puntazo para una primera cita, me volvería a poner igual de contento.',
          'Te quiero muchísimo, Paulikuskis. Y sí, después de escribirte todo esto, igual resulta que soy un poquito más moñas de lo que digo.',
        ],
        signature: 'Con todo mi amor, de tu Ivanchi',
      },
    },
    instructions: 'Vamos a recrear nuestro viaje de verano. ¿Te acuerdas de lo que nos costó calcular si nos quedaba gasolina para el siguiente tramo? Ahora te toca a ti. Sal de Venecia, pasa una vez por cada parada y llega a Pula. Pulsa una parada en el mapa para conducir hasta ella. Las carreteras indican cuánta gasolina gastas y solo puedes repostar una vez.',
    allowReveal: false,
    ornament: 'gift',
    puzzle: { type: 'road-trip' },
  },


  // ── Día 4 · Mapa ────────────────────────────────────────────────
  {
    number: 4,
    title: 'Nuestro mapa',
    reward: {
      title: 'Noche de cine con nachos',
      description: 'Tú eliges la peli que quieras ver. Yo pongo los nachos y la vemos juntos.',
      icon: '🎬',
    },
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
    instructions: 'Encuentra las siete palabras escondidas. Pueden ir en horizontal, en vertical o en diagonal, en ambos sentidos.',
    reward: {
      title: 'Un ratón gatito rosa',
      description: 'Un ratoncito con forma de gato para ti, Paulikuskis.',
      image: catMouse,
    },
    allowReveal: false,
    ornament: 'heart',
    puzzle: {
      type: 'word-search',
      prompt: 'Arrastra de la primera letra a la última, o toca ambas letras por separado.',
      words: ['SOPITA', 'CACHONDA', 'GUITONS', 'PAULIKUSKIS', 'MOCHI', 'DESCOMER', 'LIBRITOS'],
      grid: [
        "OUATNFCXERDTNV".split(''),
        "CCAJUIJREERMEZ".split(''),
        "ISTDAAEMVCJXVU".split(''),
        "PQICISOETSUNEH".split(''),
        "ZAPKACATUAKLFD".split(''),
        "UEOUSCSNOTIUGA".split(''),
        "RBSERUHCCBQLPO".split(''),
        "KFDNUMKORTOJEH".split(''),
        "TEXLEGIINCFUHN".split(''),
        "HOCPMMTTLDRETC".split(''),
        "CKUIKONTUUALOX".split(''),
        "SRMTSCIKMPALEU".split(''),
        "AFQCCHUGCPKPIN".split(''),
        "DCRAOICRSZENLR".split(''),
      ],
    },
  },
  {
    number: 6, title: 'El misterio del sofá', allowReveal: false, ornament: 'star',
    instructions: 'Alguien se ha meado en el sofá. Los cinco estaban en casa y solo uno ha sido. La persona culpable ha mentido y los otros cuatro dicen la verdad.',
    reward: {
      title: 'Kinder Schoko-Bons White',
      description: 'Un paquete de Kinder Schoko-Bons White para ti.',
      image: schokoBons,
    },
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
    number: 7,
    reward: {
      title: 'El pato del amor',
      description: 'Te quiero pato-da la vida ❤️',
      image: patoAmor,
    },
    title: 'El coche atrapado',
    instructions: 'Hemos ido de compras en tu coche, contigo al volante después de sacarte el carnet. Hemos aparcado un poco mal y ahora nuestro coche está atrapado. ¡Ayúdame a sacarlo del aparcamiento!',
    allowReveal: false,
    ornament: 'bauble',
    puzzle: { type: 'trapped-car' },
  },
  {
    number: 8,
    title: 'El ahorcado',
    instructions: 'Adivina las cuatro palabras. Tienes seis fallos por palabra y puedes volver a intentarlo.',
    allowReveal: false,
    ornament: 'bell',
    puzzle: { type: 'hangman', words: ['SIFILIS', 'BESUGO', 'MIKASA', 'LEGENDARIO'] },
    reward: {
      title: 'Tarde de cocina juntos',
      description: 'Cocinamos tu postre favorito o tu plato favorito. Tú eliges y yo pago los ingredientes.',
    },
  },
  {
    number: 9,
    title: 'Así empezó todo',
    instructions: 'Nuestra primera conversación se ha desordenado. Elige qué mensaje iba después para reconstruirla.',
    allowReveal: false,
    ornament: 'candy',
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
    reward: {
      title: 'Una mini cartita de regalo',
      description: 'Un sobre para Paulikuskis.',
      letter: {
        greeting: 'Hola, Paulikuskis',
        paragraphs: [
          'Te escribo esta mini cartita de regalo solo para recordarte que contestar a esa historia es lo mejor que he podido hacer nunca. Aunque me costó pensar algo guay para impresionarte, lo conseguí, jeje.',
          'Sé que no es la típica historia de amor a primera vista como las de tus series favoritas, pero para mí es perfecta tal y como es por todo lo que vino después. Me alegro de que haya sido así.',
        ],
        signature: 'Te quiero mucho, Paulikuskis.',
      },
    },
  },
  ...laterDays,
];
