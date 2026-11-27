export const SUPPLY_BAGS = [
  { name: 'Bosque', color: '#708964' },
  { name: 'Roca', color: '#aa7865' },
  { name: 'Río', color: '#638d92' },
] as const;

type BagIndex = 0 | 1 | 2;
export type SupplyLocation = BagIndex | null;
type Supply = { name: string; icon: string; weight: number; allowed: readonly BagIndex[]; medical?: true };

export const SUPPLIES: readonly Supply[] = [
  { name: 'Botiquín rojo', icon: '✚', weight: 5, allowed: [0, 1, 2], medical: true },
  { name: 'Botiquín blanco', icon: '✚', weight: 4, allowed: [0, 1, 2], medical: true },
  { name: 'Tienda', icon: '⛺', weight: 7, allowed: [1, 2] },
  { name: 'Cantimploras', icon: '◉', weight: 6, allowed: [0, 2] },
  { name: 'Manta', icon: '▤', weight: 5, allowed: [0, 2] },
  { name: 'Cuerda', icon: '◎', weight: 4, allowed: [1, 2] },
  { name: 'Raciones', icon: '▣', weight: 3, allowed: [0, 1, 2] },
  { name: 'Linterna', icon: '✦', weight: 2, allowed: [0, 2] },
  { name: 'Filtro de agua', icon: '◈', weight: 3, allowed: [0, 1] },
];

export const SUPPLY_PAIRS = [[0, 1], [0, 2], [1, 2]] as const;
export const SUPPLY_BAG_IDS = [0, 1, 2] as const;
export const emptySupplies = (): SupplyLocation[] => SUPPLIES.map(() => null);

export function supplyWeights(locations: readonly SupplyLocation[]) {
  return SUPPLY_BAGS.map((_, bag) => SUPPLIES.reduce((sum, supply, index) =>
    sum + (locations[index] === bag ? supply.weight : 0), 0));
}

export function checkSupplies(locations: readonly SupplyLocation[]) {
  if (locations.length !== SUPPLIES.length || SUPPLIES.some((_, index) => locations[index] == null)) return 'missing';
  if (SUPPLIES.some((supply, index) => !supply.allowed.includes(locations[index]!))) return 'fit';
  const medkits = locations.filter((_, index) => SUPPLIES[index]!.medical);
  if (new Set(medkits).size !== medkits.length) return 'medical';
  const weights = supplyWeights(locations);
  if (!weights.every((weight) => weight === weights[0])) return 'unequal';
  return 'ok';
}
