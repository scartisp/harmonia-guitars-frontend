import { API_BASE_URL } from '../config';
import { emptySchedule } from './schedule';

// The schedule being built lives in this browser (there are no accounts).
// serverId and editToken are set once it has been published, and let this
// browser keep updating or unpublishing it.
const DRAFT_KEY = 'harmonia-schedule-draft';

export const freshDraft = () => ({ schedule: emptySchedule(), serverId: null, editToken: null, published: false });

export const loadDraft = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(DRAFT_KEY));
        if (saved?.schedule?.days) return { ...freshDraft(), ...saved };
    } catch {
        // unreadable draft: start over
    }
    return freshDraft();
};

export const saveDraft = draft => {
    try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
        // storage full or blocked: the draft only lives for this visit
    }
};

// Removes a draft's published copy from the library (used when the draft is thrown away)
export const deletePublishedCopy = ({ serverId, editToken }) => {
    if (!serverId) return Promise.resolve();
    return fetch(`${API_BASE_URL}/api/schedules/${serverId}`, {
        method: 'DELETE', headers: { 'x-edit-token': editToken ?? '' }, keepalive: true,
    }).catch(() => {});
};
