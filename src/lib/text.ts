/** Minúsculas, sin tildes ni signos (¿?¡!.,), espacios colapsados. «¿Quiénes?» -> «quienes». */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min((prev[j] as number) + 1, (row[j - 1] as number) + 1, (prev[j - 1] as number) + cost);
    }
    prev = row;
  }
  return prev[b.length] as number;
}

/** Errores de escritura tolerados según la longitud de la respuesta. */
const allowedTypos = (answer: string): number => (answer.length <= 4 ? 0 : answer.length <= 9 ? 1 : 2);

/**
 * ¿Coincide lo escrito con alguna respuesta? Ignora mayúsculas, tildes y signos,
 * tolera algún error de escritura y acepta que se escriba algo más alrededor
 * («quieres ser mi novia besugo»).
 */
export function matchesAnswer(input: string, answers: readonly string[]): boolean {
  const typed = normalizeText(input);
  if (typed === '') return false;
  return answers.some((raw) => {
    const answer = normalizeText(raw);
    if (answer === '') return false;
    if (typed === answer) return true;
    if (answer.length > 4 && typed.includes(answer)) return true;
    return levenshtein(typed, answer) <= allowedTypos(answer);
  });
}

/** Cifrado César sobre a-z (las tildes y la ñ se simplifican). Lo demás no cambia. */
export function caesar(text: string, shift: number): string {
  const plain = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return plain.replace(/[a-z]/gi, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    const moved = (((ch.charCodeAt(0) - base + shift) % 26) + 26) % 26;
    return String.fromCharCode(base + moved);
  });
}
