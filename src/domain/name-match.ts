/**
 * How well a name someone typed or said ("Ada", "Dr Obi", a misheard "Tolu") fits a person you
 * already have ("Ada Obi"). Quick capture uses it to offer the right person and, when one person
 * clearly fits, to pick them for you instead of "Someone new".
 */

/** Titles people say before a name; they never help find the person. */
const TITLES = new Set([
  "dr", "mr", "mrs", "ms", "miss", "mx", "prof", "professor", "engr", "eng", "chief", "pastor", "rev", "alhaji", "alhaja", "hajia", "sir", "madam", "ma", "aunty", "auntie", "uncle", "bro", "sis", "barr", "hon",
]);

/** Lowercase words of a name, without accents, punctuation or titles. */
export function nameTokens(name: string): string[] {
  return name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/[\s'-]+/)
    .filter((w) => w && !TITLES.has(w));
}

/** Edit distance, capped: anything above `max` returns max + 1. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** Two words that are probably the same name said or typed slightly differently. */
function closeWords(a: string, b: string): boolean {
  if (a.length < 4 || b.length < 4) return false;
  if (a.startsWith(b) || b.startsWith(a)) return true;
  return distance(a, b, a.length >= 7 ? 2 : 1) <= (a.length >= 7 ? 2 : 1);
}

export const MATCH = { exact: 100, allWords: 90, sharedWord: 75, close: 60, partial: 30, none: 0 } as const;

/**
 * 100: the same name. 90: every word given is one of theirs ("Ada" for "Ada Obi", "Obi" alone).
 * 75: one word matches but another doesn't ("Ada Smith" for "Ada Obi"). 60: a near miss
 * ("Tolu" for "Toluwani", "Chiomah" for "Chioma"). 30: only letters in common. 0: nothing.
 */
export function nameScore(query: string, candidate: string): number {
  const q = nameTokens(query);
  const c = nameTokens(candidate);
  if (!q.length || !c.length) return MATCH.none;
  if (q.join(" ") === c.join(" ")) return MATCH.exact;
  const hits = q.filter((w) => c.includes(w)).length;
  if (hits === q.length) return MATCH.allWords;
  if (hits > 0) return MATCH.sharedWord;
  if (q.some((w) => c.some((v) => closeWords(w, v)))) return MATCH.close;
  const flat = c.join(" ");
  return q.some((w) => w.length >= 2 && flat.includes(w)) ? MATCH.partial : MATCH.none;
}

/**
 * The one person to pick for you: the best match, if it's at least "every word given is theirs"
 * and nobody else matches as well. Two Adas means you choose.
 */
export function clearPick<T extends { id: string; score: number }>(candidates: T[]): string | null {
  const [best, next] = [...candidates].sort((a, b) => b.score - a.score);
  if (!best || best.score < MATCH.allWords) return null;
  return next && next.score >= best.score ? null : best.id;
}

/** Words of a line worth looking up as names (skips short and common words). */
const COMMON = new Set(
  "the and with for from that this then them they she her his him was were met had have has about after before today yesterday tomorrow call called coffee lunch dinner meeting meet email emailed message messaged sent send deck intro will would should could need needs wants want said says told tell next week weekend month friday monday tuesday wednesday thursday saturday sunday morning evening night event mixer office team their there here what when where who how not but also just".split(" "),
);
export function lineWords(line: string): string[] {
  return [...new Set(nameTokens(line).filter((w) => w.length >= 3 && !COMMON.has(w) && !/^\d+$/.test(w)))].slice(0, 25);
}
