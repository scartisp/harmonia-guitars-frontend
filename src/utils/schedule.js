export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const LEVELS = ['beginner', 'intermediate', 'advanced'];
export const FOCUSES = ['lead', 'rhythm', 'both'];
export const FOCUS_LABELS = { lead: 'lead guitar', rhythm: 'rhythm guitar', both: 'lead & rhythm' };

export const DEFAULT_SCHEDULE_IMG = 'images/schedule-library-imgs/beginner.png';
export const UNTITLED = 'Untitled schedule';

export const newId = () =>
    (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).replace(/-/g, '').slice(0, 20);

export const emptySchedule = () => ({
    title: '',
    description: '',
    img: DEFAULT_SCHEDULE_IMG,
    level: 'beginner',
    focus: 'both',
    days: [],
    goals: [],
});

export const sortDays = days => [...days].sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));

export const allItems = schedule => schedule.days.flatMap(d => d.items);

export const dayMinutes = day => day.items.reduce((sum, item) => sum + (item.minutes || 0), 0);

export const totalMinutes = schedule => schedule.days.reduce((sum, day) => sum + dayMinutes(day), 0);

// techniques practised on their own plus the ones inside songs
export const dayCounts = day => ({
    techniques: day.items.reduce((n, item) => n + (item.kind === 'song' ? item.techniques.length : 1), 0),
    songs: day.items.filter(item => item.kind === 'song').length,
});

export const scheduleTechniques = schedule => [...new Set(allItems(schedule).flatMap(item =>
    item.kind === 'song' ? item.techniques : [item.name]))];

export const scheduleSongs = schedule => [...new Set(allItems(schedule)
    .filter(item => item.kind === 'song').map(item => item.title))];

export const scheduleGenres = schedule => schedule.genres ?? [...new Set(allItems(schedule)
    .filter(item => item.kind === 'song' && item.genre).map(item => item.genre))];

// nothing to practise: such a schedule can't be published
export const isScheduleEmpty = schedule => totalMinutes(schedule) === 0;

export const makeSongItem = (song, minutes) => ({
    id: newId(),
    kind: 'song',
    songId: song._id ?? song.songId ?? null,
    title: song.title,
    artist: song.artist ?? '',
    genre: song.genre ?? null,
    img: song.img ?? null,
    techniques: song.techniques ?? [],
    minutes,
});

export const makeTechniqueItem = (name, minutes) => ({ id: newId(), kind: 'technique', name, minutes });

// Only the fields the API accepts, so stray UI state never reaches the server
const itemPayload = item => item.kind === 'song'
    ? {
        id: item.id, kind: 'song', songId: item.songId ?? null, title: item.title, artist: item.artist ?? '',
        genre: item.genre ?? null, img: item.img ?? null, techniques: item.techniques ?? [], minutes: item.minutes,
    }
    : { id: item.id, kind: 'technique', name: item.name, minutes: item.minutes };

export const schedulePayload = schedule => ({
    title: schedule.title.trim() || UNTITLED,
    description: schedule.description.trim(),
    img: schedule.img,
    level: schedule.level,
    focus: schedule.focus,
    days: sortDays(schedule.days).map(d => ({ day: d.day, items: d.items.map(itemPayload) })),
    goals: schedule.goals.map(g => ({ id: g.id, title: g.title, target: g.target || null })),
});

// A copy of a published schedule to edit as your own: fresh ids, nothing tied to the original
export const copyOfSchedule = schedule => ({
    ...emptySchedule(),
    title: schedule.title,
    description: schedule.description ?? '',
    img: schedule.img || DEFAULT_SCHEDULE_IMG,
    level: schedule.level,
    focus: schedule.focus,
    days: schedule.days.map(d => ({ day: d.day, items: d.items.map(item => ({ ...item, id: newId() })) })),
    goals: schedule.goals.map(g => ({ ...g, id: newId() })),
});

// 'lead, fretting hand · any · 2/5'
export const techniqueSubtitle = info =>
    info ? `${info.types.join(', ')} · ${info.genres.join(', ')} · ${info.difficulty}/5` : '';
