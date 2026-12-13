function isSubsequence(needle: string, hay: string) {
  let i = 0;
  for (const c of hay) {
    if (c === needle[i]) i++;
    if (i === needle.length) return true;
  }
  return false;
}

// Every word in the query must match somewhere. Earlier fields, matches at the start of
// the text and at word starts score higher; a loose in-order match is a last resort.
// Returns 0 for no match.
export function rank(query: string, fields: string[]): number {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  let total = 0;
  for (const w of words) {
    let best = 0;
    fields.forEach((f, i) => {
      const t = f.toLowerCase();
      const at = t.indexOf(w);
      if (at >= 0) {
        const where = at === 0 ? 3 : t[at - 1] === ' ' ? 2 : 1;
        best = Math.max(best, where * (fields.length - i) + 1);
      } else if (w.length > 2 && t.length <= 30 && isSubsequence(w, t)) {
        best = Math.max(best, 0.5);
      }
    });
    if (!best) return 0;
    total += best;
  }
  return total;
}

export function queryWords(query: string) {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}
