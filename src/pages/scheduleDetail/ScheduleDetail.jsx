import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Download } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import TopSection from '../../components/newSchedule/topSection/TopSection';
import MainBody from '../../components/newSchedule/mainBody/MainBody';
import RatingInput from '../../components/shared/ratingInput/RatingInput';
import { useLibraryData } from '../../utils/useLibraryData';
import { downloadSchedulePdf } from '../../utils/schedulePdf';
import { copyOfSchedule, isScheduleEmpty } from '../../utils/schedule';
import { deletePublishedCopy, freshDraft, loadDraft, saveDraft } from '../../utils/scheduleDraft';
import { formatRating, reviewCountText } from '../../utils/ratings';

// Everything about one published schedule: its days, songs, techniques and goals.
const ScheduleDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [schedule, setSchedule] = useState(null);
    const [status, setStatus] = useState('loading');
    const { techniqueInfo } = useLibraryData();

    useEffect(() => {
        setStatus('loading');
        axios.get(`${API_BASE_URL}/api/schedules/${id}`)
            .then(res => {
                setSchedule(res.data);
                setStatus('ready');
            })
            .catch(err => setStatus(err.response?.status === 404 ? 'missing' : 'error'));
    }, [id]);

    const rate = async rating => {
        const res = await axios.post(`${API_BASE_URL}/api/schedules/${id}/reviews`, { rating });
        setSchedule(res.data);
    };

    const copyToMySchedule = () => {
        const current = loadDraft();
        const hasWork = !isScheduleEmpty(current.schedule) || current.schedule.title || current.serverId;
        const question = current.serverId
            ? 'Replace the schedule you are building with a copy of this one? Your published schedule will be removed from the library.'
            : 'Replace the schedule you are building with a copy of this one?';
        if (hasWork && !window.confirm(question)) return;
        // otherwise nobody could unpublish it anymore: this browser is about to forget its edit token
        deletePublishedCopy(current);
        // a copy is a new, private schedule, not linked to the original
        saveDraft({ ...freshDraft(), schedule: copyOfSchedule(schedule) });
        navigate('/newSchedule');
    };

    const backLink = (
        <Link to='/scheduleLibrary' className='back-link flex align-items-center gap-4px body-txt-font font-15px txt-orange'>
            <ArrowLeft size={16} /> schedule library
        </Link>
    );

    if (status !== 'ready') {
        const text = {
            loading: 'loading schedule... (the server can take up to a minute to wake up)',
            missing: 'This schedule is not in the library anymore. Its creator may have unpublished it.',
            error: 'Could not load this schedule. Please refresh to try again.',
        }[status];
        return (
            <section className='flex flex-column align-items-center gap-8px body-marginal-padding background-indigo section-divider'>
                <p className='body-txt-font txt-cream font-22px'>{text}</p>
                {backLink}
            </section>
        );
    }

    const actions = <>
        <div className='flex flex-column align-items-center'>
            <h3 style={{ margin: '0 0 6px 0' }} className='h-font font-26px txt-cream uppercase ltr-spc-two'>rating</h3>
            <p className='body-txt-font txt-cream margin-0'>
                <span style={{ fontSize: '28px' }} className='h-font txt-orange'>{formatRating(schedule)}</span>/10
            </p>
            <p className='body-txt-font font-12px txt-cream margin-0'>{reviewCountText(schedule.rating_count)}</p>
        </div>
        <RatingInput kind='schedule' id={schedule._id} onRate={rate} />
        <div className='flex flex-row wrap jst-cnt-center gap-8px'>
            <button type='button' className='top-action-btn top-action-btn-primary pointer'
                onClick={() => downloadSchedulePdf(schedule, techniqueInfo)}>
                <Download size={18} /> download PDF
            </button>
            <button type='button' className='top-action-btn top-action-btn-secondary pointer' onClick={copyToMySchedule}>
                <Copy size={18} /> make it my schedule
            </button>
        </div>
    </>;

    return (
        <section>
            <div className='background-deepest-indigo detail-back-bar'>{backLink}</div>
            <TopSection schedule={schedule} actions={actions} />
            <MainBody schedule={schedule} techniqueInfo={techniqueInfo} openAllDays />
        </section>
    );
};

export default ScheduleDetail;
