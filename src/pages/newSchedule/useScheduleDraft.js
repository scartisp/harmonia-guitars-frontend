import { useCallback, useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../../config';
import { deletePublishedCopy, freshDraft, loadDraft, saveDraft } from '../../utils/scheduleDraft';
import { isScheduleEmpty, schedulePayload } from '../../utils/schedule';
import { dataUrlToBlob } from '../../utils/compressImage';

// Published schedules are sent to the server a few seconds after the last change,
// and right away when you leave the page or close the tab.
const PUBLISH_DELAY_MS = 3000;

const jsonHeaders = token => ({ 'Content-Type': 'application/json', ...(token ? { 'x-edit-token': token } : {}) });

/**
 * The schedule being built, saved in localStorage, plus publishing.
 * syncStatus: 'private' | 'empty' | 'pending' | 'saving' | 'saved' | 'error'
 */
export const useScheduleDraft = () => {
    const [draft, setDraft] = useState(loadDraft);
    const [syncStatus, setSyncStatus] = useState(draft.published ? 'pending' : 'private');

    // the latest draft, for code that runs after a render (timers, unload, async requests)
    const draftRef = useRef(draft);
    draftRef.current = draft;
    // what the server has now, so unchanged schedules aren't sent again
    const lastSentRef = useRef(null);
    // server requests run one after another, so two saves can never both create a schedule
    const queueRef = useRef(Promise.resolve());

    const commit = useCallback(next => {
        draftRef.current = next;
        saveDraft(next); // also covers updates that land after the page was left
        setDraft(next);
    }, []);

    useEffect(() => saveDraft(draft), [draft]);

    const enqueue = useCallback(task => {
        const run = queueRef.current.then(task, task);
        queueRef.current = run.catch(() => {});
        return run;
    }, []);

    // uploads a cover picked on this device (kept as a data: URL until publishing)
    const uploadCover = async (img, keepalive) => {
        if (!img?.startsWith('data:') || keepalive) return img;
        const form = new FormData();
        form.append('img', await dataUrlToBlob(img), 'cover.jpg');
        const res = await fetch(`${API_BASE_URL}/api/images`, { method: 'POST', body: form });
        if (!res.ok) throw new Error('cover upload failed');
        const { img: path } = await res.json();
        const current = draftRef.current;
        if (current.schedule.img === img) commit({ ...current, schedule: { ...current.schedule, img: path } });
        return path;
    };

    const publishNow = useCallback(({ keepalive = false } = {}) => enqueue(async () => {
        const current = draftRef.current;
        if (!current.published) return;
        if (isScheduleEmpty(current.schedule)) {
            // a schedule with no practice time never shows in the library: if it was
            // published before everything was removed, take it down until there is something again
            setSyncStatus('empty');
            const hiddenBody = 'hidden-while-empty';
            if (current.serverId && lastSentRef.current !== hiddenBody) {
                const res = await fetch(`${API_BASE_URL}/api/schedules/${current.serverId}`, {
                    method: 'PATCH', headers: jsonHeaders(current.editToken), body: JSON.stringify({ published: false }), keepalive,
                }).catch(() => null);
                if (res?.ok) lastSentRef.current = hiddenBody;
            }
            return;
        }
        const payload = schedulePayload(current.schedule);
        const body = JSON.stringify({ ...payload, published: true });
        if (current.serverId && body === lastSentRef.current) {
            setSyncStatus('saved');
            return;
        }

        setSyncStatus('saving');
        try {
            payload.img = await uploadCover(payload.img, keepalive);
            // while leaving the page there's no time to upload a new cover: publish with the old one
            if (payload.img?.startsWith('data:')) delete payload.img;
            const sendBody = JSON.stringify({ ...payload, published: true });

            let res = null;
            if (current.serverId) {
                res = await fetch(`${API_BASE_URL}/api/schedules/${current.serverId}`, {
                    method: 'PATCH', headers: jsonHeaders(current.editToken), body: sendBody, keepalive,
                });
            }
            // first publish, or the server copy is gone: create it
            if (!res || res.status === 404 || res.status === 403) {
                res = await fetch(`${API_BASE_URL}/api/schedules`, {
                    method: 'POST', headers: jsonHeaders(), body: sendBody, keepalive,
                });
                if (res.ok) {
                    const created = await res.json();
                    commit({ ...draftRef.current, serverId: created._id, editToken: created.editToken });
                }
            }
            if (!res.ok) throw new Error(await res.text());
            lastSentRef.current = body;
            setSyncStatus(draftRef.current.published ? 'saved' : 'private');
        } catch {
            setSyncStatus('error');
        }
    }), [enqueue, commit]); // eslint-disable-line react-hooks/exhaustive-deps

    // publish a little while after the last change
    useEffect(() => {
        if (!draft.published) {
            setSyncStatus('private');
            return;
        }
        setSyncStatus(isScheduleEmpty(draft.schedule) ? 'empty' : 'pending');
        const timer = setTimeout(() => publishNow(), PUBLISH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [draft.schedule, draft.published, publishNow]);

    // and immediately when leaving the page or closing the tab
    useEffect(() => {
        const flush = () => publishNow({ keepalive: true });
        window.addEventListener('pagehide', flush);
        return () => {
            window.removeEventListener('pagehide', flush);
            flush();
        };
    }, [publishNow]);

    const updateSchedule = useCallback(changes => {
        const current = draftRef.current;
        const nextChanges = typeof changes === 'function' ? changes(current.schedule) : changes;
        commit({ ...current, schedule: { ...current.schedule, ...nextChanges } });
    }, [commit]);

    const setPublished = useCallback(on => {
        commit({ ...draftRef.current, published: on });
        if (on) return;
        // unpublish right away; the server keeps it (with its reviews) in case it's published again
        enqueue(async () => {
            const { serverId, editToken } = draftRef.current;
            lastSentRef.current = null;
            if (!serverId) return;
            await fetch(`${API_BASE_URL}/api/schedules/${serverId}`, {
                method: 'PATCH', headers: jsonHeaders(editToken), body: JSON.stringify({ published: false }),
            }).catch(() => setSyncStatus('error'));
        });
    }, [commit, enqueue]);

    // empties the schedule and removes the published copy from the library
    const clearSchedule = useCallback(() => {
        const previous = draftRef.current;
        commit(freshDraft());
        lastSentRef.current = null;
        enqueue(() => deletePublishedCopy(previous));
    }, [commit, enqueue]);

    return { draft, syncStatus, updateSchedule, setPublished, clearSchedule };
};
