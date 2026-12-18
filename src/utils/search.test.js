import { emptySearch, searchItems, searchOptions, textMatchScore, toggleScope, typoDistance } from './search';

const songs = [
    { title: 'The Leper Affinity', artist: 'Opeth', genre: 'metal', techniques: ['legato'] },
    { title: 'Jolene', artist: 'Dolly Parton', genre: 'country', techniques: ['finger picking'] },
    { title: 'Back in Black', artist: 'AC/DC', genre: 'rock', techniques: ['power chord'] },
];
const scopeFields = {
    'Song name': s => [s.title],
    Techniques: s => s.techniques,
    Genres: s => [s.genre],
};
const filterFields = { Genre: s => [s.genre] };
const search = changes => ({ ...emptySearch, ...changes });
const titles = query => searchItems(songs, search({ query }), scopeFields, filterFields).map(s => s.title);

describe('typoDistance', () => {
    test('is 0 when the text contains the query', () => {
        expect(typoDistance('leper affinity', 'the leper affinity')).toBe(0);
    });
    test('counts wrong, missing and extra letters', () => {
        expect(typoDistance('leper afinity', 'the leper affinity')).toBe(1);
        expect(typoDistance('lepper affinitty', 'the leper affinity')).toBe(2);
        expect(typoDistance('jolne', 'jolene')).toBe(1);
    });
});

describe('textMatchScore', () => {
    test('allows more typos for longer titles', () => {
        expect(textMatchScore('lepr afinity', 'The Leper Affinity')).toBe(2);
        expect(textMatchScore('lepr afinty', 'The Leper Affinity')).toBeNull(); // 3 typos in 11 letters
        expect(textMatchScore('jolne', 'Jolene')).toBe(1);
        expect(textMatchScore('jlne', 'Jolene')).toBeNull();
    });
    test('short searches have to match exactly', () => {
        expect(textMatchScore('rock', 'rock')).toBe(0);
        expect(textMatchScore('rokc', 'rock')).toBeNull();
    });
    test('ignores case and surrounding spaces', () => {
        expect(textMatchScore('  JOLENE ', 'Jolene')).toBe(0);
    });
});

describe('searchItems', () => {
    test('keeps partial matches', () => {
        expect(titles('leper affinity')).toEqual(['The Leper Affinity']);
        expect(titles('leper')).toEqual(['The Leper Affinity']);
    });
    test('finds titles with typos', () => {
        expect(titles('leper afinity')).toEqual(['The Leper Affinity']);
        expect(titles('bak in blak')).toEqual(['Back in Black']);
    });
    test('only searches the selected scopes', () => {
        const res = searchItems(songs, search({ query: 'metal', scopes: ['Song name'] }), scopeFields, filterFields);
        expect(res).toEqual([]);
    });
    test('must-include filters match exactly', () => {
        const res = searchItems(songs, search({ filters: [{ type: 'Genre', value: 'rock' }] }), scopeFields, filterFields);
        expect(res.map(s => s.title)).toEqual(['Back in Black']);
    });
    test('puts exact matches before typo matches', () => {
        const items = [{ title: 'Jolenne' }, { title: 'Jolene' }];
        expect(searchItems(items, search({ query: 'jolene' }), { 'Song name': s => [s.title] }, {}).map(s => s.title))
            .toEqual(['Jolene', 'Jolenne']);
    });
});

describe('searchOptions', () => {
    test('returns every option for an empty query and close ones otherwise', () => {
        const options = ['palm muting', 'legato', 'sweep picking'];
        expect(searchOptions(options, '')).toEqual(options);
        expect(searchOptions(options, 'sweep pickng')).toEqual(['sweep picking']);
    });
});

describe('toggleScope', () => {
    test('All and the other pills exclude each other', () => {
        expect(toggleScope(['All'], 'Genres')).toEqual(['Genres']);
        expect(toggleScope(['Genres'], 'Genres')).toEqual(['All']);
        expect(toggleScope(['Genres'], 'All')).toEqual(['All']);
    });
});
