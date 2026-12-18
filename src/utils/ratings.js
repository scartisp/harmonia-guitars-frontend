// A song or schedule only counts as "top" once enough people have reviewed it,
// so one 10/10 review can't put something at the top of the list.
export const TOP_MIN_REVIEWS = 3;
export const TOP_MIN_RATING = 8;

export const isTopRated = item =>
    (item.rating_count ?? 0) >= TOP_MIN_REVIEWS && (item.rating ?? 0) >= TOP_MIN_RATING;

export const byRating = (a, b) => b.rating - a.rating || b.rating_count - a.rating_count;

export const byNewest = (a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0);

// '8.3', or a dash while nobody has reviewed it yet
export const formatRating = item => (item.rating_count > 0 ? Number(item.rating).toFixed(1) : '–');

export const reviewCountText = count =>
    count > 0 ? `${count} ${count === 1 ? 'review' : 'reviews'}` : 'no reviews yet';

// There are no accounts, so the browser remembers what it already reviewed
const REVIEWED_KEY = 'harmonia-reviewed';

const readReviewed = () => {
    try {
        return JSON.parse(localStorage.getItem(REVIEWED_KEY)) ?? {};
    } catch {
        return {};
    }
};

export const getMyReview = (kind, id) => readReviewed()[`${kind}:${id}`] ?? null;

export const saveMyReview = (kind, id, rating) => {
    const reviewed = readReviewed();
    reviewed[`${kind}:${id}`] = rating;
    localStorage.setItem(REVIEWED_KEY, JSON.stringify(reviewed));
};
