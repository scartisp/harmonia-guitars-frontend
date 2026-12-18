import './MainBody.css'
import { useState } from 'react';
import { Clock, ChevronDown, Plus, GripVertical, Minus, X, Flag } from 'lucide-react';
import { imageUrl } from '../../../config';
import { dayCounts, dayMinutes, newId, sortDays, techniqueSubtitle } from '../../../utils/schedule';
import { formatDate, formatMinutes } from '../../../utils/time';
import ScheduleItemPicker from '../scheduleItemPicker/ScheduleItemPicker';
import HoldButton from '../../shared/holdButton/HoldButton';

const MIN_MINUTES = 1;
const MAX_MINUTES = 600;

const DAY_NAMES = {
    sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday',
};

// One row. Techniques inside a song have no time of their own: the song's time covers them.
// onMinutes(change) adds or removes minutes.
const ItemRow = ({ img, title, subtitle, type, minutes, nested, onMinutes, onRemove, draggable }) => {
    return (
        <div className={`scheduled-item ${nested ? 'scheduled-item-nested' : ''}`}>
            {draggable && <GripVertical size={18} className='scheduled-item-grip' aria-hidden='true' />}
            {img && <img src={imageUrl(img)} alt='' className='scheduled-item-img' />}
            <div className='scheduled-item-description flex flex-column flex-1'>
                <h4>{title}</h4>
                {subtitle && <p>{subtitle}</p>}
            </div>
            <div style={{ gap: '10px' }} className='flex flex-row wrap align-items-center'>
                <span className={`schedule-tag ${type === 'song' ? 'schedule-tag-song' : ''}`}>{nested ? 'in song' : type}</span>
                {minutes !== undefined && (onMinutes
                    ? <div className='time-stepper'>
                        <HoldButton className='icon-btn pointer' aria-label='practise 1 minute longer (hold to keep adding)'
                            disabled={minutes >= MAX_MINUTES} onStep={() => onMinutes(1)}>
                            <Plus color='var(--brand-cream)' size={14} />
                        </HoldButton>
                        <span className='time-stepper-value'>{formatMinutes(minutes)}</span>
                        <HoldButton className='icon-btn pointer' aria-label='practise 1 minute less (hold to keep removing)'
                            disabled={minutes <= MIN_MINUTES} onStep={() => onMinutes(-1)}>
                            <Minus color='var(--brand-orange)' size={14} />
                        </HoldButton>
                    </div>
                    : <span className='time-stepper'>{formatMinutes(minutes)}</span>)}
                {onRemove &&
                    <button type='button' className='icon-btn pointer' aria-label={`remove ${title}`} onClick={onRemove}>
                        <X color='var(--brand-cream)' size={14} />
                    </button>}
            </div>
        </div>
    );
};

// A song or technique, with a song's techniques listed under it
const ScheduleEntry = ({ item, techniqueInfo, editable, onChange, onRemove, dragProps }) => {
    const isSong = item.kind === 'song';
    return (
        <li className='schedule-entry' {...dragProps}>
            <ItemRow
                img={isSong ? item.img : null}
                title={isSong ? `${item.title}${item.artist ? ` - ${item.artist}` : ''}` : item.name}
                subtitle={isSong ? item.genre : techniqueSubtitle(techniqueInfo[item.name])}
                type={item.kind}
                minutes={item.minutes}
                draggable={editable}
                onMinutes={editable
                    ? delta => onChange({ ...item, minutes: Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, item.minutes + delta)) })
                    : null}
                onRemove={editable ? onRemove : null}
            />
            {isSong && item.techniques.map(technique => (
                <ItemRow key={technique} nested title={technique} type='technique'
                    subtitle={techniqueSubtitle(techniqueInfo[technique])} />
            ))}
        </li>
    );
};

const Day = ({ day, isOpen, onToggleOpen, techniqueInfo, editable, onChangeItems, onAddClick }) => {
    const [dragIndex, setDragIndex] = useState(null);
    const counts = dayCounts(day);

    const moveItem = (from, to) => {
        if (from === to || from === null) return;
        const items = [...day.items];
        const [moved] = items.splice(from, 1);
        items.splice(to, 0, moved);
        onChangeItems(items);
    };

    const dragProps = index => editable ? {
        draggable: true,
        onDragStart: e => {
            setDragIndex(index);
            e.dataTransfer.effectAllowed = 'move';
        },
        onDragOver: e => e.preventDefault(),
        onDrop: e => {
            e.preventDefault();
            moveItem(dragIndex, index);
            setDragIndex(null);
        },
        onDragEnd: () => setDragIndex(null),
        className: `schedule-entry ${dragIndex === index ? 'schedule-entry-dragging' : ''}`,
    } : {};

    return (
        <li className={`day-li ${isOpen ? 'opened-day-li' : ''}`}>
            <button type='button' aria-expanded={isOpen} onClick={onToggleOpen}
                className='day-header border-box flex flex-row wrap align-items-center width-100 pointer'>
                <h3 className='day-title'>{day.day}</h3>
                <p className='body-txt-font font-14px txt-cream margin-0'>
                    {counts.techniques > 0 && `${counts.techniques} ${counts.techniques === 1 ? 'technique' : 'techniques'}`}
                    {counts.techniques > 0 && counts.songs > 0 && ' · '}
                    {counts.songs > 0 && `${counts.songs} ${counts.songs === 1 ? 'song' : 'songs'}`}
                    {day.items.length === 0 && 'nothing planned yet'}
                </p>
                <span className='day-title-righmost-div flex flex-row align-items-center margin-left-auto'>
                    <span className='day-time'><Clock color={'var(--brand-cream)'} size={12} />{formatMinutes(dayMinutes(day))}</span>
                    <ChevronDown className={`day-chevron ${isOpen ? 'day-chevron-open' : ''}`}
                        color={isOpen ? 'var(--brand-orange)' : 'var(--brand-cream)'} />
                </span>
            </button>

            {isOpen && (
                <div className='day-body'>
                    {day.items.length === 0 &&
                        <p className='body-txt-font font-14px txt-cream margin-0 align-self-center'>
                            {editable ? 'Press + to add a song or technique to practise on this day.' : 'Rest day.'}
                        </p>}
                    <ul style={{ gap: '12px' }} className='list-style-none margin-0 padding-0 flex flex-column'>
                        {day.items.map((item, index) => (
                            <ScheduleEntry key={item.id} item={item} techniqueInfo={techniqueInfo} editable={editable}
                                dragProps={dragProps(index)}
                                onChange={next => onChangeItems(day.items.map(i => i.id === item.id ? next : i))}
                                onRemove={() => onChangeItems(day.items.filter(i => i.id !== item.id))} />
                        ))}
                    </ul>
                    {editable &&
                        <button type='button' className='icon-btn align-self-center pointer' aria-label={`add to ${DAY_NAMES[day.day]}`}
                            onClick={onAddClick}>
                            <Plus color={'var(--brand-orange)'} size={42} />
                        </button>}
                </div>
            )}
        </li>
    );
};

const GoalForm = ({ onSave, onCancel }) => {
    const [title, setTitle] = useState('');
    const [target, setTarget] = useState('');
    const submit = e => {
        e.preventDefault();
        if (title.trim()) onSave({ id: newId(), title: title.trim(), target: target || null });
    };
    return (
        <li>
            <form className='goal-form flex flex-row wrap align-items-center gap-8px' onSubmit={submit}>
                <input aria-label='goal' placeholder='What do you want to achieve?' value={title} maxLength={100} autoFocus
                    onChange={e => setTitle(e.target.value)} required />
                <label className='flex align-items-center gap-4px body-txt-font font-12px txt-cream'>
                    target
                    <input type='date' value={target} onChange={e => setTarget(e.target.value)} />
                </label>
                <button type='submit' className='background-orange txt-indigo-deep pointer'>add goal</button>
                <button type='button' className='background-cream txt-indigo-deep pointer' onClick={onCancel}>cancel</button>
            </form>
        </li>
    );
};

const GoalSection = ({ goals, editable, onChange }) => {
    const [adding, setAdding] = useState(false);
    if (!editable && goals.length === 0) return null;

    return (
        <div style={{ marginTop: '25px' }} className='border-box flex flex-column jst-slf-center width-100 max-width-1300 vt2-body-marginal-padding'>
            <h3 style={{ marginBottom: '10px' }} className='h-font font-26px txt-cream uppercase ltr-spc-two margin-0'>goals</h3>
            <ul style={{ gap: '14px' }} id='new-schedule-goal-ul' className='list-style-none flex flex-row wrap margin-0 padding-0'>
                {goals.map(goal => (
                    <li key={goal.id}>
                        <Flag color='var(--brand-orange)' size={12} />
                        <div className='goal-txt-div flex flex-column'>
                            <h5>{goal.title}</h5>
                            <p>target {formatDate(goal.target)}</p>
                        </div>
                        {editable &&
                            <button type='button' className='icon-btn pointer' aria-label={`remove goal ${goal.title}`}
                                onClick={() => onChange(goals.filter(g => g.id !== goal.id))}>
                                <X color='var(--brand-cream)' size={14} />
                            </button>}
                    </li>
                ))}
                {editable && (adding
                    ? <GoalForm onSave={goal => { onChange([...goals, goal]); setAdding(false); }} onCancel={() => setAdding(false)} />
                    : <li id='add-goal-li'>
                        <button type='button' className='icon-btn pointer' aria-label='add a goal' onClick={() => setAdding(true)}>
                            <Plus color='var(--brand-orange)' size={42} />
                        </button>
                    </li>)}
            </ul>
        </div>
    );
};

/**
 * The days and goals of a schedule. Editable when onChange is given:
 * onChange receives { days } or { goals }.
 * songs and techniques feed the add-item picker; techniqueInfo maps a technique name to its details.
 */
const MainBody = ({ schedule, onChange, techniqueInfo = {}, songs = [], techniques = [] }) => {
    const editable = Boolean(onChange);
    const days = sortDays(schedule.days);
    // every day starts collapsed
    const [openDays, setOpenDays] = useState([]);
    const [pickerDay, setPickerDay] = useState(null);

    const toggleOpen = day => setOpenDays(open => open.includes(day) ? open.filter(d => d !== day) : [...open, day]);
    const setItems = (day, items) => onChange({ days: schedule.days.map(d => d.day === day ? { ...d, items } : d) });
    const pickerDayData = schedule.days.find(d => d.day === pickerDay);

    return (
        <section className="border-box vt-body-marginal-padding background-indigo section-divider">
            <ul style={{ gap: '10px' }} className="list-style-none flex flex-column jst-slf-center jst-cnt-center margin-0 padding-0 width-100 max-width-1300">
                {days.length === 0 &&
                    <p className='body-txt-font font-18px txt-cream align-self-center'>
                        {editable ? 'Pick the days you want to practise in the week above.' : 'This schedule has no practice days.'}
                    </p>}
                {days.map(day => (
                    <Day key={day.day} day={day} isOpen={openDays.includes(day.day)} onToggleOpen={() => toggleOpen(day.day)}
                        techniqueInfo={techniqueInfo} editable={editable}
                        onChangeItems={items => setItems(day.day, items)}
                        onAddClick={() => setPickerDay(day.day)} />
                ))}
            </ul>
            <GoalSection goals={schedule.goals} editable={editable} onChange={goals => onChange({ goals })} />
            {pickerDayData &&
                <ScheduleItemPicker dayName={DAY_NAMES[pickerDay]} items={pickerDayData.items} songs={songs} techniques={techniques}
                    onAdd={item => setItems(pickerDay, [...pickerDayData.items, item])}
                    onClose={() => setPickerDay(null)} />}
        </section>
    );
};

export default MainBody;
