export const ALL_SCOPE = 'All';

export const emptySearch = { query: '', scopes: [ALL_SCOPE], filters: [] };

export const isSearchActive = search => search.query.trim() !== '' || search.filters.length > 0;

// Clicking "All" selects only All. Clicking another pill toggles it and turns All off;
// turning off the last pill falls back to All.
export const toggleScope = (scopes, scope) => {
    if (scope === ALL_SCOPE) return [ALL_SCOPE];
    const withoutAll = scopes.filter(s => s !== ALL_SCOPE);
    const next = withoutAll.includes(scope) ? withoutAll.filter(s => s !== scope) : [...withoutAll, scope];
    return next.length === 0 ? [ALL_SCOPE] : next;
};

const lower = value => String(value ?? '').toLowerCase().trim();

// How many typos a search may contain, from the length of the text it is compared with:
// one typo for every TEXT_CHARS_PER_TYPO characters (spaces included), so 'The Leper Affinity'
// (18 characters) allows 3. Short searches are held to fewer, so a 2-3 letter search can't
// match everything: at most one typo per QUERY_CHARS_PER_TYPO characters typed.
export const TEXT_CHARS_PER_TYPO = 6;
export const QUERY_CHARS_PER_TYPO = 5;

export const allowedTypos = (query, text) =>
    Math.min(Math.floor(text.length / TEXT_CHARS_PER_TYPO), Math.floor(query.length / QUERY_CHARS_PER_TYPO));

/**
 * Fewest single-character edits (a wrong, missing or extra letter) that turn `query`
 * into some part of `text`. 0 means the text contains the query exactly, so partial
 * searches like 'leper affinity' keep working; 'leper afinity' scores 1.
 */
export const typoDistance = (query, text) => {
    let previous = new Array(text.length + 1).fill(0); // the match may start anywhere in the text
    for (let i = 1; i <= query.length; i++) {
        const current = [i];
        for (let j = 1; j <= text.length; j++) {
            const substitution = previous[j - 1] + (query[i - 1] === text[j - 1] ? 0 : 1);
            current[j] = Math.min(substitution, previous[j] + 1, current[j - 1] + 1);
        }
        previous = current;
    }
    return Math.min(...previous); // ...and end anywhere
};

/**
 * How well `text` matches `query`: 0 for an exact (partial) match, the number of typos
 * for a close match, or null when it is too far off.
 */
export const textMatchScore = (query, text) => {
    const q = lower(query);
    const t = lower(text);
    if (!q) return 0;
    if (t.includes(q)) return 0;
    const distance = typoDistance(q, t);
    return distance <= allowedTypos(q, t) ? distance : null;
};

const bestScore = (query, texts) => texts.reduce((best, text) => {
    const score = textMatchScore(query, text);
    return score !== null && (best === null || score < best) ? score : best;
}, null);

/**
 * How well an item matches the search: 0 is best, null means it doesn't match.
 * - scopeFields: { [pill name]: item => string[] } — the text each pill searches.
 *   "All" searches every one of them.
 * - filterFields: { [filter type]: item => string[] } — every "must include"
 *   filter has to match one of these values exactly.
 */
export const searchScore = (item, search, scopeFields, filterFields) => {
    const filtersMatch = search.filters.every(({ type, value }) =>
        (filterFields[type]?.(item) ?? []).some(v => lower(v) === lower(value)));
    if (!filtersMatch) return null;

    if (!search.query.trim()) return 0;
    const scopes = search.scopes.includes(ALL_SCOPE) ? Object.keys(scopeFields) : search.scopes;
    return bestScore(search.query, scopes.flatMap(scope => scopeFields[scope]?.(item) ?? []));
};

// The items that match, closest matches first
export const searchItems = (items, search, scopeFields, filterFields) => items
    .map((item, index) => ({ item, index, score: searchScore(item, search, scopeFields, filterFields) }))
    .filter(r => r.score !== null)
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map(r => r.item);

// Options for a type-to-search list, closest matches first (all of them for an empty query)
export const searchOptions = (options, query) => options
    .map((option, index) => ({ option, index, score: textMatchScore(query, option) }))
    .filter(r => r.score !== null)
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map(r => r.option);
