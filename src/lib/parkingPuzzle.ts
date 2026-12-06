export const parkingSize = 6;
export const parkingExit = 16;

export const parkingCars = [
  { name: 'Nuestro coche', step: 1, length: 2, kind: 'coupe', start: 12 },
  { name: 'Coche 1', step: 6, length: 2, kind: 'saloon', start: 23 },
  { name: 'Furgoneta 2', step: 6, length: 3, kind: 'van', start: 20 },
  { name: 'Coche 3', step: 1, length: 2, kind: 'coupe', start: 27 },
  { name: 'Coche 4', step: 6, length: 2, kind: 'saloon', start: 15 },
  { name: 'Coche 5', step: 1, length: 2, kind: 'saloon', start: 2 },
  { name: 'Furgoneta 6', step: 6, length: 3, kind: 'van', start: 18 },
  { name: 'Coche 7', step: 1, length: 2, kind: 'coupe', start: 6 },
  { name: 'Coche 8', step: 6, length: 2, kind: 'saloon', start: 5 },
  { name: 'Coche 9', step: 1, length: 2, kind: 'saloon', start: 0 },
  { name: 'Coche 10', step: 1, length: 2, kind: 'coupe', start: 33 },
] as const;

export const parkingInitial: readonly number[] = parkingCars.map(({ start }) => start);

export function parkingStops(positions: readonly number[], index: number) {
  const { step, length } = parkingCars[index]!;
  const start = positions[index]!;
  const coordinate = step === 1 ? start % parkingSize : Math.floor(start / parkingSize);
  const occupied = new Set<number>();
  for (const [other, vehicle] of parkingCars.entries()) {
    if (other === index) continue;
    for (let cell = 0; cell < vehicle.length; cell++) occupied.add(positions[other]! + cell * vehicle.step);
  }

  const stops: number[] = [];
  for (const direction of [-1, 1]) {
    const front = direction === 1 ? length - 1 : 0;
    for (let offset = direction; coordinate + offset >= 0 && coordinate + offset + length <= parkingSize; offset += direction) {
      const destination = start + offset * step;
      if (occupied.has(destination + front * step)) break;
      stops.push(destination);
    }
  }
  return stops;
}
