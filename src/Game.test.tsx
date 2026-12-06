import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TEXTS } from './config';
import { days } from './content/days';
import { demoDays } from './content/demo';
import { mergeDays } from './content';
import { Game } from './Game';
import { DEMO_PROGRESS_KEY, PROGRESS_KEY } from './lib/storage';
import type { CalendarStatus } from './types';

const demo = mergeDays(days, demoDays);
const day24: CalendarStatus = { phase: 'open', today: 24 };

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

async function solveDay24(user: ReturnType<typeof userEvent.setup>) {
  for (const [left, right] of [
    ['Estrella', 'Amarillo'],
    ['Bola', 'Rojo'],
    ['Lazo', 'Verde'],
  ] as const) {
    await user.click(screen.getByRole('button', { name: new RegExp(left) }));
    await user.click(screen.getByRole('button', { name: new RegExp(right) }));
  }
  await user.click(screen.getByRole('button', { name: 'Comprobar' }));
}

describe('interfaz', () => {
  it('recupera y combina el progreso en la nube con el que ya estaba en el navegador', async () => {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ completed: { 2: 'solved' }, hinted: [] }));
    const fetchProgress = vi.fn(async () => Response.json({ completed: { 1: 'solved', 2: 'revealed' }, hinted: [3] }));
    vi.stubGlobal('fetch', fetchProgress);
    try {
      render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} cloudSync />);
      expect(await screen.findByText('2 de 24 luces encendidas')).toBeTruthy();
      expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY)!)).toEqual({
        completed: { 1: 'solved', 2: 'solved' }, hinted: [3],
      });
      expect(fetchProgress).toHaveBeenCalledWith('/api/progress', expect.objectContaining({ method: 'POST' }));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('el hotel comprueba las condiciones y permite intercambiar huéspedes entre puertas', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 10,/ }));
    const check = screen.getByRole('button', { name: 'Comprobar habitaciones' }) as HTMLButtonElement;
    expect(check.disabled).toBe(true);
    for (const [index, name] of ['Nala', 'Luka', 'Lily', 'Maya', 'Merlin'].entries()) {
      await user.click(screen.getByRole('button', { name }));
      await user.click(screen.getByRole('button', { name: 'Habitación ' + (index + 1) + ', libre' }));
    }
    await user.click(check);
    expect(screen.getByText(/aún no cumple todas las condiciones/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Habitación 1, Nala' }));
    await user.click(screen.getByRole('button', { name: 'Habitación 2, Luka' }));
    await user.click(check);
    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Volver a jugar' })).toBeTruthy();
  });

  it('muestra la explicación del misterio solo después de acertar', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 6,/ }));
    expect(screen.queryByText('Así se resuelve el caso')).toBeNull();
    await user.click(screen.getByRole('radio', { name: /^Lily/ }));
    await user.click(screen.getByRole('button', { name: 'Acusar' }));
    expect(screen.queryByText('Así se resuelve el caso')).toBeNull();
    await user.click(screen.getByRole('radio', { name: /^Merlin/ }));
    await user.click(screen.getByRole('button', { name: 'Acusar' }));
    expect(screen.getByText('Así se resuelve el caso')).toBeTruthy();
    expect(screen.getByText(/Si Luka mintiera/)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}').completed).toEqual({ 6: 'solved' });
  });
  it('permite volver a jugar el álbum si ya se había completado', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ completed: { 12: 'solved' }, hinted: [] }));
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 12,/ }));
    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Volver a jugar' }));
    expect(screen.getByText('Fotos colocadas 0 de 7')).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}').completed).toEqual({ 12: 'solved' });
  });
  it('el ahorcado permite reintentar y requiere resolver las cuatro palabras', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 8,/ }));
    expect(screen.queryByRole('button', { name: 'Revelar la solución' })).toBeNull();
    for (const letter of ['A', 'B', 'C', 'D', 'E', 'G']) {
      await user.click(screen.getByRole('button', { name: 'Letra ' + letter }));
    }
    await user.click(screen.getByRole('button', { name: 'Volver a intentarlo' }));
    for (const [index, word] of ['SIFILIS', 'BESUGO', 'MIKASA', 'LEGENDARIO'].entries()) {
      for (const letter of new Set(word)) {
        await user.click(screen.getByRole('button', { name: 'Letra ' + letter }));
      }
      expect(screen.queryByText('¡Resuelto!')).toBeNull();
      await user.click(screen.getByRole('button', { name: index === 3 ? 'Terminar' : 'Siguiente palabra' }));
    }
    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    expect(screen.getByText('Tarde de cocina juntos')).toBeTruthy();
    expect(screen.getByText(/yo pago los ingredientes/)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}').completed).toEqual({ 8: 'solved' });
  });

  it('el día 7 permite deshacer y guarda el puzle al sacar el coche', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 7,/ }));
    expect(screen.getByRole('button', { name: 'Mover Nuestro coche 1 casilla a la derecha' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mover Nuestro coche 2 casillas a la derecha' })).toBeNull();
    const board = screen.getByRole('group', { name: 'Aparcamiento de seis por seis casillas' });
    vi.spyOn(board, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 360, 360));
    const blueCar = screen.getByRole('button', { name: /^Coche 1,/ });
    for (const [type, y] of [['pointerdown', 210], ['pointermove', 270], ['pointerup', 270]] as const) {
      fireEvent(blueCar, Object.assign(new Event(type, { bubbles: true }), {
        isPrimary: true, button: 0, pointerId: 1, clientX: 330, clientY: y,
      }));
    }
    expect(screen.getByText('1 movimiento')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByText('0 movimientos')).toBeTruthy();
    await user.click(blueCar);
    await user.keyboard('{ArrowDown}');
    expect(screen.getByText('1 movimiento')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Deshacer' }));

    const route = [
      ['Coche 1', '1 casilla hacia abajo'],
      ['Coche 8', '2 casillas hacia abajo'],
      ['Coche 5', '2 casillas a la derecha'],
      ['Coche 7', '4 casillas a la derecha'],
      ['Coche 4', '2 casillas hacia arriba'],
      ['Nuestro coche', '3 casillas a la derecha'],
      ['Furgoneta 2', '2 casillas hacia arriba'],
      ['Furgoneta 6', '2 casillas hacia arriba'],
      ['Coche 3', '3 casillas a la izquierda'],
      ['Furgoneta 2', '2 casillas hacia abajo'],
      ['Nuestro coche', '2 casillas a la izquierda'],
      ['Coche 4', '3 casillas hacia abajo'],
      ['Coche 5', '1 casilla a la izquierda'],
      ['Coche 7', '1 casilla a la izquierda'],
      ['Coche 8', '2 casillas hacia arriba'],
      ['Nuestro coche', '3 casillas a la derecha'],
    ];
    for (const [car, move] of route) {
      await user.click(screen.getByRole('button', { name: new RegExp('^' + car + ',') }));
      await user.click(screen.getByRole('button', { name: `Mover ${car} ${move}` }));
    }
    await user.click(screen.getByRole('button', { name: '¡Hemos salido!' }));
    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}').completed).toEqual({ 7: 'solved' });
  });

  it('el día 9 desbloquea la carta al reconstruir la primera conversación', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 9,/ }));
    expect(screen.getByRole('heading', { name: 'Así empezó todo' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Abrir carta' })).toBeNull();
    for (const message of [/esta bien saber/, /hombre es un puntazo/, /jajajajja ya ves/, /cuando dices que la tenemos/, /para ir encargandolas/, /mmmm yo cuando acabe/]) {
      await user.click(screen.getByRole('button', { name: message }));
    }
    await user.click(screen.getByRole('button', { name: 'Guardar nuestra conversación' }));
    expect(screen.getByRole('button', { name: 'Abrir carta' })).toBeTruthy();
    const letter = within(document.querySelector<HTMLDialogElement>('.reward-letter-dialog')!);
    expect(letter.getByText(/contestar a esa historia/)).toBeTruthy();
    expect(letter.getByText('Te quiero mucho, Paulikuskis.')).toBeTruthy();
  });

  it('el día 13 conserva los diales tras un fallo y guarda el reloj al abrir la caja fuerte', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 13,/ }));
    expect(screen.getByRole('heading', { name: 'La caja fuerte de la Dolores' })).toBeTruthy();
    expect(screen.queryByText('Nuestra foto en el coche')).toBeNull();

    const open = screen.getByRole('button', { name: 'Abrir la caja fuerte' });
    const left = screen.getByRole('button', { name: 'Subir dial izquierdo' });
    await user.click(left);
    await user.click(open);
    expect(screen.getByText(/La caja sigue cerrada/)).toBeTruthy();
    expect(screen.getByLabelText('Cifra del dial izquierdo').textContent).toBe('1');
    expect(window.localStorage.getItem(PROGRESS_KEY)).toBeNull();

    for (let turn = 0; turn < 3; turn++) {
      await user.click(left);
      await user.click(screen.getByRole('button', { name: 'Bajar dial derecho' }));
    }
    const center = screen.getByRole('button', { name: 'Bajar dial central' });
    await user.click(center);
    await user.click(center);
    await user.click(open);

    expect(screen.getByText(/La caja está abierta/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Recoger el reloj' }));
    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}').completed).toEqual({ 13: 'solved' });
  });

  it('antes del 1 de diciembre: portada con todas las casillas bloqueadas y mensaje de bienvenida', () => {
    render(<Game days={demo} status={{ phase: 'before' }} storageKey={DEMO_PROGRESS_KEY} />);
    expect(screen.getByText(TEXTS.welcomeMessage)).toBeTruthy();
    const cells = screen.getAllByRole('button', { name: /^Casilla \d+/ });
    expect(cells).toHaveLength(24);
    expect(cells.every((c) => (c as HTMLButtonElement).disabled)).toBe(true);
  });

  it('una casilla sin configurar no se puede abrir ni completar', async () => {
    const user = userEvent.setup();
    const unfinished = days.map((day) => day.number === 10 ? { number: 10, title: '', instructions: '' } : day);
    render(<Game days={unfinished} status={day24} storageKey={PROGRESS_KEY} />);
    const cell = screen.getByRole('button', { name: /^Casilla 10,/ }) as HTMLButtonElement;
    expect(cell.disabled).toBe(true);
    await user.click(cell);
    expect(screen.queryByRole('heading', { name: 'Casilla 10' })).toBeNull();
    expect(window.localStorage.getItem(PROGRESS_KEY)).toBeNull();
  });

  it('el día 24 funciona sin progreso previo y un premio ausente no rompe la interfaz', async () => {
    const user = userEvent.setup();
    render(<Game days={demo} status={day24} storageKey={DEMO_PROGRESS_KEY} isDemo />);
    expect(window.localStorage.getItem(DEMO_PROGRESS_KEY)).toBeNull();

    await user.click(screen.getByRole('button', { name: /^Casilla 24/ }));
    expect(screen.getByText(/resoluble con lo que ves aquí/)).toBeTruthy();
    await solveDay24(user);

    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Explicación' })).toBeNull();
    expect(screen.queryByText('Tu premio')).toBeNull();
    // progreso guardado solo en la clave de demo
    expect(JSON.parse(window.localStorage.getItem(DEMO_PROGRESS_KEY) ?? '{}').completed).toEqual({ 24: 'solved' });
    expect(window.localStorage.getItem(PROGRESS_KEY)).toBeNull();
  });

  it('pista y después solución dan acceso al mismo contenido', async () => {
    const user = userEvent.setup();
    render(<Game days={demo} status={day24} storageKey={DEMO_PROGRESS_KEY} isDemo />);
    await user.click(screen.getByRole('button', { name: /^Casilla 1,/ }));
    expect(screen.queryByRole('button', { name: 'Revelar la solución' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Pedir una pista' }));
    expect(screen.getByText(/lo más alto del árbol/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Revelar la solución' }));
    expect(screen.getByText('Solución')).toBeTruthy();
    expect(screen.getByText('Una estrella')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Explicación' })).toBeNull();
  });

  it('muestra el premio solo si está configurado', async () => {
    const user = userEvent.setup();
    const withReward = demo.map((d) =>
      d.number === 1 ? { ...d, reward: { title: 'Premio de prueba', description: 'Texto de prueba' } } : d,
    );
    render(<Game days={withReward} status={day24} storageKey={DEMO_PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 1,/ }));
    await user.click(screen.getByRole('button', { name: 'Pedir una pista' }));
    await user.click(screen.getByRole('button', { name: 'Revelar la solución' }));
    expect(screen.getByText('Tu premio')).toBeTruthy();
    expect(screen.getByText('Premio de prueba')).toBeTruthy();
  });

  it('muestra el premio del primer día en la colección cuando se carga el progreso guardado', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify({ completed: { 1: 'solved' }, hinted: [] }));
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    try {
      await user.click(screen.getByRole('link', { name: 'Colección de premios' }));
      expect(await screen.findByText('Kinder Bueno White')).toBeTruthy();
      expect(screen.getByText('1 de 24 regalos desbloqueados')).toBeTruthy();
      expect(screen.getAllByText('Regalo cerrado')).toHaveLength(23);
      expect(screen.queryByText('¡Nos vamos de viaje!')).toBeNull();
    } finally {
      window.history.replaceState(null, '', window.location.pathname);
    }
  });

  it('día 2: muestra el mensaje cifrado y acepta una respuesta aproximada', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 2,/ }));
    expect(screen.getByText('¿Txh oh glfh xq ehvxjr d rwur ehvxjr?')).toBeTruthy();
    await user.type(screen.getByRole('textbox'), 'QUIERES SER MI NOVIA');
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    expect(screen.getByText('Un ramo de flores')).toBeTruthy();
    expect(screen.getByText('💐')).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}').completed).toEqual({ 2: 'solved' });
  });

  it('día 3: permite un solo repostaje y entrega la carta al llegar tras las siete paradas', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    try {
      render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
      await user.click(screen.getByRole('button', { name: /^Casilla 3,/ }));
      const mapControls = within(screen.getByRole('group', { name: 'Mapa del viaje' }));
      expect(screen.queryByRole('button', { name: 'Abrir carta' })).toBeNull();

      // El atajo gasta menos, pero deja paradas sin visitar.
      await user.click(mapControls.getByRole('button', { name: /^Ir a Bolonia/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Mirador alpino/ }));
      await user.click(mapControls.getByRole('button', { name: 'Repostar' }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Liubliana/ }));
      expect(screen.queryByRole('button', { name: 'Repostar' })).toBeNull();
      await user.click(mapControls.getByRole('button', { name: /^Ir a Pula/ }));
      expect(screen.getByRole('status').textContent).toContain('visitar las seis paradas anteriores');

      await user.click(screen.getByRole('button', { name: 'Reiniciar ruta' }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Verona/ }));
      await user.click(mapControls.getByRole('button', { name: 'Repostar' }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Bolonia/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Mirador alpino/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Liubliana/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Paso costero/ }));
      expect(screen.getByRole('status').textContent).toContain('Te quedan 1 L');

      await user.click(screen.getByRole('button', { name: 'Reiniciar ruta' }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Verona/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Bolonia/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Mirador alpino/ }));
      expect(screen.getByText('0 / 10 L')).toBeTruthy();
      await user.click(mapControls.getByRole('button', { name: 'Repostar' }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Liubliana/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Paso costero/ }));
      await user.click(mapControls.getByRole('button', { name: /^Ir a Pula/ }));
      expect(screen.getByRole('button', { name: 'Abrir carta' })).toBeTruthy();
      expect(screen.queryByRole('dialog')).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });


  it('día 5: muestra las palabras, permite arrastrar o tocar y desbloquea el ratón', async () => {
    const user = userEvent.setup();
    const { container } = render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 5,/ }));
    const wordBank = screen.getByRole('list', { name: 'Palabras por descubrir' });
    expect(within(wordBank).getAllByRole('listitem')).toHaveLength(7);
    expect(within(wordBank).getByText('DESCOMER').classList.contains('is-found')).toBe(false);
    expect(screen.getByText('Palabras encontradas: 0 de 7 · Quedan: 7')).toBeTruthy();
    const paths = [
      [2, 1, 12, 11], [3, 3, 10, 10], [7, 2, 0, 9], [4, 11, 11, 4],
      [5, 12, 5, 6], [6, 2, 1, 2], [9, 5, 13, 5],
    ];
    for (const [index, [fromRow, fromColumn, toRow, toColumn]] of paths.entries()) {
      const first = container.querySelector(`.word-cell[data-row="${fromRow}"][data-column="${fromColumn}"]`)!;
      const last = container.querySelector(`.word-cell[data-row="${toRow}"][data-column="${toColumn}"]`)!;
      if (index === 4) {
        await user.click(first);
        await user.click(last);
      } else {
        fireEvent.pointerDown(first, { pointerId: 1 });
        fireEvent.pointerUp(last, { pointerId: 1 });
      }
      if (index === 0) {
        expect(within(wordBank).getByText('PAULIKUSKIS').classList.contains('is-found')).toBe(true);
        expect(first.classList.contains('is-found')).toBe(true);
        expect(screen.getByText('Palabras encontradas: 1 de 7 · Quedan: 6')).toBeTruthy();
      }
    }
    expect(screen.getByText('Un ratón gatito rosa')).toBeTruthy();
    expect(container.querySelector('.reward-image')?.getAttribute('src')).toContain('raton-gatito-rosa.avif');
    expect(screen.queryByRole('button', { name: 'Revelar la solución' })).toBeNull();
  });


  it('el incidente del cepillo no muestra pista ni solución', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 1,/ }));
    expect(screen.queryByRole('button', { name: 'Pedir una pista' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Revelar la solución' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Activar la gravedad' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Vaso' }));
    expect(screen.getByRole('slider', { name: 'Desplazar el vaso' })).toBeTruthy();
  });

  it('el día 2 no ofrece revelar la solución (solo diccionario)', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 2,/ }));
    expect(screen.getByText('Diccionario')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Revelar la solución' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pedir una pista' })).toBeNull();
  });

  it('día 4: el mapa enseña una pregunta cada vez', async () => {
    const user = userEvent.setup();
    render(<Game days={days} status={day24} storageKey={PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 4,/ }));
    expect(screen.getByText(/Pregunta 1 de 5/)).toBeTruthy();
    expect(screen.getByText(/¿En qué lugar nos dimos el primer beso\?/)).toBeTruthy();
    expect((screen.getByRole('button', { name: /Comprobar/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('la foto-recuerdo de una casilla solo aparece tras resolverla', async () => {
    const user = userEvent.setup();
    const withPhoto = demo.map((d) =>
      d.number === 1 ? { ...d, photo: { src: '/prueba.jpg', alt: 'Foto de prueba' } } : d,
    );
    render(<Game days={withPhoto} status={day24} storageKey={DEMO_PROGRESS_KEY} />);
    await user.click(screen.getByRole('button', { name: /^Casilla 1,/ }));
    expect(screen.queryByAltText('Foto de prueba')).toBeNull();
    await user.click(screen.getByRole('radio', { name: 'Una estrella' }));
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(screen.getByText('Un recuerdo')).toBeTruthy();
    expect(screen.getByAltText('Foto de prueba')).toBeTruthy();
  });

  it('el cordel de fotos abre y cierra la foto ampliada', async () => {
    const user = userEvent.setup();
    const photos = [
      { src: '/a.jpg', alt: 'Foto A' },
      { src: '/b.jpg', alt: 'Foto B', caption: 'Texto B' },
    ];
    render(<Game days={days} status={{ phase: 'before' }} storageKey={PROGRESS_KEY} photos={photos} />);
    await user.click(within(screen.getByRole('region', { name: TEXTS.galleryTitle })).getByRole('button', { name: 'Ampliar foto: Foto A' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByAltText('Foto A')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Foto siguiente' }));
    expect(screen.getByAltText('Foto B')).toBeTruthy();
    expect(screen.getAllByText('Texto B').length).toBeGreaterThan(0);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('si no se puede guardar, la app sigue funcionando y avisa', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    render(<Game days={demo} status={day24} storageKey={DEMO_PROGRESS_KEY} isDemo />);
    await user.click(screen.getByRole('button', { name: /^Casilla 24/ }));
    await solveDay24(user);
    expect(screen.getByText('¡Resuelto!')).toBeTruthy();
    expect(screen.getByText(/no permite guardar/)).toBeTruthy();
  });
});
