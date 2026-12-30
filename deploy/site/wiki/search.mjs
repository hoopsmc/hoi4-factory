// Same matching for the site and clients that have downloaded a mod index.
const fold = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/['’]/g, '').replace(/[^\p{L}\d]+/gu, ' ').trim();

export function prepare(entries) {
  return entries.map(e => {
    const names = [e.title, ...Object.values(e.titles || {}), ...(e.aliases || []), e.slug].map(fold);
    const parts = e.headings.map(h => fold(h.title));
    const subjects = [e,...e.headings].map(section => (section.terms || []).map(fold));
    const terms = fold([e.modName, e.category, e.subtopic, e.summary, ...names, ...parts, ...subjects.flat()].join(' '));
    return {e, names, parts, terms, subjects};
  });
}

export function search(index, query, scope = '', field = 'topic') {
  const phrase = fold(query);
  if (!phrase && query.trim()) return [];
  const words = phrase.split(' ');
  const hits = [];
  for (const {e, names, terms, parts, subjects} of index) {
    if (scope && e[field] !== scope) continue;
    if (!words.every(w => terms.includes(w))) continue;
    const p = phrase ? parts.findIndex(h => h.includes(phrase)) : -1;
    const exact = phrase ? subjects.findIndex(group => group.includes(phrase)) : -1;
    const section = exact >= 0 ? exact : phrase ? subjects.findIndex(group => group.some(t => t.includes(phrase))) : -1;
    const rank = !phrase ? 0 : names[0] === phrase ? 9 : names[0] === 'the ' + phrase ? 8 : names.includes(phrase) ? 7 :
      parts[p] === phrase ? 6 : exact >= 0 ? 5 : names.some(n => n.startsWith(phrase)) ? 4 :
      names.some(n => n.includes(phrase)) ? 3 : p >= 0 || section >= 0 ? 2 : 1;
    const part = rank >= 8 ? undefined : parts[p] === phrase ? e.headings[p] :
      section > 0 ? e.headings[section - 1] : rank === 2 ? e.headings[p] : undefined;
    hits.push({e, rank, part});
  }
  if (!hits.some(h => h.rank >= 4) && /^(how|where|why|which|who|when|what|can|does|do) /.test(phrase)) {
    const shorter = words.filter(w => !/^(?:a|an|the|of|to|is|it|in|my|does|do|can|i|how|where|why|which|who|when|what|are|about|work)$/.test(w)).join(' ');
    if (shorter) {
      const focused = search(index, shorter, scope, field);
      if (focused.length) return focused;
    }
  }
  return hits.sort((a,b) => b.rank - a.rank);
}
