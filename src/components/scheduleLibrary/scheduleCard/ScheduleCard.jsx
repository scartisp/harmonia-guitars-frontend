import './ScheduleCard.css'
import { Link } from 'react-router-dom';
import { Ellipsis } from 'lucide-react';
import { imageUrl } from '../../../config';
import { scheduleSongs, scheduleTechniques } from '../../../utils/schedule';
import { formatHours } from '../../../utils/time';

const ChipList = ({ values, max }) => (
    <div className="schedule-metadata-div">
        {values.length === 0 && <p>none</p>}
        {values.slice(0, max).map(value => <p key={value}>{value}</p>)}
        {values.length > max && <Ellipsis color='var(--brand-cream)' />}
    </div>
);

const ScheduleCard = ({ schedule }) => {
    const link = `/scheduleLibrary/${schedule._id}`;
    return (
        <div className='schedule-card relative flex flex-column background-indigo'>
            <Link to={link} aria-label={`open ${schedule.title}`}>
                <img src={imageUrl(schedule.img)} alt='' className='schedule-card-img' />
            </Link>
            <p className='schedule-level-p absolute body-txt-font weight-500 txt-indigo-deep margin-0 background-orange'>{schedule.level}</p>
            <div style={{ paddingInline: '18px', marginTop: '16px' }} className='flex flex-row jst-cnt-spc-between align-items-center'>
                <h3 style={{ fontSize: '24px', maxWidth: '190px', paddingRight: '10px' }} className='h-font margin-0 weight-500'>
                    <Link to={link} className='txt-cream txt-decoration-none'>{schedule.title}</Link>
                </h3>
                <div className='schedule-hour-div flex flex-column align-items-center background-indigo-deep max-width-fit-cnt max-height-fit-cnt'>
                    <p style={{ fontSize: '22px' }} className="h-font txt-orange margin-0">{formatHours(schedule.totalMinutes)}</p>
                    <p className="body-txt-font font-12px txt-cream uppercase margin-0">hours</p>
                </div>
            </div>
            <h4 className="schedule-card-subtitle body-txt-font font-12px txt-cream uppercase weight-400">techniques</h4>
            <ChipList values={scheduleTechniques(schedule)} max={3} />
            <h4 className="schedule-card-subtitle body-txt-font font-12px txt-cream uppercase weight-400">songs</h4>
            <ChipList values={scheduleSongs(schedule)} max={2} />
        </div>
    );
};

export default ScheduleCard
