import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Trash2 } from 'lucide-react';
import TopSection from "../../components/newSchedule/topSection/TopSection";
import MainBody from "../../components/newSchedule/mainBody/MainBody";
import { useScheduleDraft } from './useScheduleDraft';
import { useLibraryData } from '../../utils/useLibraryData';
import { downloadSchedulePdf } from '../../utils/schedulePdf';
import { isScheduleEmpty } from '../../utils/schedule';

const STATUS_TEXT = {
    private: 'Only you can see this schedule. Turn on public to share it in the schedule library.',
    empty: 'Not in the library: a schedule needs some practice time to be published. It will publish as soon as you add a song or technique.',
    pending: 'Publishing your changes in a few seconds...',
    saving: 'Publishing...',
    saved: 'Published in the schedule library.',
    error: 'Could not publish. It will try again on your next change.',
};

const NewSchedule = () => {
    const { draft, syncStatus, updateSchedule, setPublished, clearSchedule } = useScheduleDraft();
    const { songs, techniques, techniqueInfo, error } = useLibraryData();
    const { schedule, published, serverId } = draft;
    // bumped on clear, so the day list starts over with fresh open/closed days
    const [resetKey, setResetKey] = useState(0);

    // "Add schedule" in the schedule library opens this page with ?publish=1
    const [searchParams, setSearchParams] = useSearchParams();
    useEffect(() => {
        if (searchParams.get('publish') === '1') {
            setPublished(true);
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams, setPublished]);

    const toggleDay = day => {
        const existing = schedule.days.find(d => d.day === day);
        if (existing?.items.length > 0 &&
            !window.confirm(`Remove ${day.toUpperCase()} and the ${existing.items.length} item(s) planned on it?`)) return;
        updateSchedule(s => ({
            days: existing ? s.days.filter(d => d.day !== day) : [...s.days, { day, items: [] }],
        }));
    };

    const clear = () => {
        if (!window.confirm('Clear this whole schedule? It will also be removed from the schedule library.')) return;
        clearSchedule();
        setResetKey(k => k + 1);
    };

    const actions = <>
        <div className='flex flex-row align-items-center gap-8px'>
            <div className='flex flex-column align-items-center'>
                <h3 style={{ margin: '0 0 6px 0' }} className='h-font font-26px txt-cream uppercase ltr-spc-two'>public</h3>
                <button type='button' role='switch' aria-checked={published} aria-label='publish to the schedule library'
                    className={`publish-switch pointer ${published ? 'publish-switch-on' : ''}`}
                    onClick={() => setPublished(!published)} />
            </div>
        </div>
        <p className='publish-status body-txt-font font-12px txt-cream' aria-live='polite'>
            {STATUS_TEXT[syncStatus]}
            {syncStatus === 'saved' && serverId && <> <Link className='txt-orange' to={`/scheduleLibrary/${serverId}`}>View it</Link></>}
        </p>
        <div className='flex flex-row wrap jst-cnt-center gap-8px'>
            <button type='button' className='top-action-btn top-action-btn-primary pointer'
                onClick={() => downloadSchedulePdf(schedule, techniqueInfo)}>
                <Download size={18} /> download PDF
            </button>
            <button type='button' className='top-action-btn top-action-btn-secondary pointer'
                disabled={isScheduleEmpty(schedule) && !published && !schedule.title} onClick={clear}>
                <Trash2 size={18} /> clear schedule
            </button>
        </div>
    </>;

    return (
        <section>
            <TopSection schedule={schedule} onChange={updateSchedule} onToggleDay={toggleDay} actions={actions} />
            {error && <p className='body-txt-font font-15px txt-cream background-indigo margin-0 padding-10 align-self-center'>
                Could not load the song and technique libraries, so nothing can be added right now. Please refresh to try again.
            </p>}
            <MainBody key={resetKey} schedule={schedule} onChange={updateSchedule}
                songs={songs} techniques={techniques} techniqueInfo={techniqueInfo} />
        </section>
    );
};

export default NewSchedule;
