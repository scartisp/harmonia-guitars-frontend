// 70 -> '1 hr 10 min', 40 -> '40 min', 120 -> '2 hr'
export const formatMinutes = minutes => {
    const m = Math.max(0, Math.round(minutes || 0));
    const hours = Math.floor(m / 60);
    const rest = m % 60;
    if (hours === 0) return `${rest} min`;
    return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
};

// hours for the schedule cards, to the nearest half hour: 150 -> '2.5'
export const formatHours = minutes => {
    const halfHours = Math.round((minutes || 0) / 30) / 2;
    return String(halfHours);
};

// '2027-01-15' -> 'Jan 15, 2027'
export const formatDate = isoDate => {
    if (!isoDate) return 'no date';
    const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};
