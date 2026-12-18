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

const lower = value => String(value ?? '').toLowerCase();

/**
 * Does an item match the search?
 * - scopeFields: { [pill name]: item => string[] } — the text each pill searches.
 *   "All" searches every one of them (plus anything in scopeFields[ALL_SCOPE]).
 * - filterFields: { [filter type]: item => string[] } — every "must include"
 *   filter has to match one of these values exactly.
 */
export const matchesSearch = (item, search, scopeFields, filterFields) => {
    const query = lower(search.query.trim());
    if (query) {
        const scopes = search.scopes.includes(ALL_SCOPE) ? Object.keys(scopeFields) : search.scopes;
        const haystack = scopes.flatMap(scope => scopeFields[scope]?.(item) ?? []);
        if (!haystack.some(text => lower(text).includes(query))) return false;
    }
    return search.filters.every(({ type, value }) =>
        (filterFields[type]?.(item) ?? []).some(v => lower(v) === lower(value))
    );
};
