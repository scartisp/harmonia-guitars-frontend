import './TopSection.css'
import { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { imageUrl } from '../../../config';
import { DAYS, FOCUSES, FOCUS_LABELS, LEVELS, UNTITLED, totalMinutes } from '../../../utils/schedule';
import { formatMinutes } from '../../../utils/time';
import { blobToDataUrl } from '../../../utils/compressImage';
import Modal from '../../shared/modal/Modal';
import ImageCropper, { useImageCrop } from '../../shared/imageCropper/ImageCropper';

// The seven days; in the editor each one toggles that practice day on or off
const Week = ({ activeDays, onToggleDay }) => {
    return (
        <div style={{ padding: '20px', borderRadius: '18px' }} className="background-indigo width-fit-cnt max-width-100">
            <ul id="days-ul">
                {DAYS.map(day => {
                    const active = activeDays.includes(day);
                    const content = <>
                        <span className='body-txt-font uppercase day-name'>{day}</span>
                        <span className={`dot-div ${active ? 'selected-day-dot' : 'unselected-day-dot'}`}></span>
                    </>;
                    return (
                        <li key={day} className={active ? 'selected-day-li' : 'unselected-day-li'}>
                            {onToggleDay
                                ? <button type='button' className='day-toggle pointer' aria-pressed={active}
                                    aria-label={`${active ? 'remove' : 'add'} ${day}`} onClick={() => onToggleDay(day)}>{content}</button>
                                : <span className='day-toggle'>{content}</span>}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

// Picking a new cover opens a cropper; the cropped image is kept on this device until publishing
const Cover = ({ img, onChange }) => {
    const input = useRef(null);
    const cover = useImageCrop();
    const [saving, setSaving] = useState(false);

    const pick = e => {
        const file = e.target.files[0];
        if (file) cover.pick(file);
        e.target.value = '';
    };
    const applyCrop = async () => {
        setSaving(true);
        try {
            const file = await cover.getFile();
            if (file) onChange(await blobToDataUrl(file));
            cover.pick(null);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className='schedule-cover relative'>
            <img src={imageUrl(img)} alt='schedule cover' className='schedule-cover-img' />
            {onChange && <>
                <button type='button' className='schedule-cover-btn absolute flex align-items-center gap-4px pointer'
                    onClick={() => input.current.click()}>
                    <ImagePlus size={14} /> change cover
                </button>
                <input ref={input} type='file' accept='image/png, image/jpeg, image/webp, image/gif' className='display-none' onChange={pick} />
            </>}
            {cover.src &&
                <Modal onClose={() => cover.pick(null)}>
                    <div className='flex flex-column gap-8px width-100'>
                        <h2 className='h-font font-26px txt-cream uppercase margin-0'>crop your cover</h2>
                        <ImageCropper src={cover.src} crop={cover.crop} onChange={cover.setCrop} />
                        <div className='flex gap-8px'>
                            <button type='button' className='form-send-button body-txt-font font-15px pointer'
                                disabled={!cover.crop || saving} onClick={applyCrop}>use this cover</button>
                            <button type='button' className='image-cropper-btn pointer' onClick={() => cover.pick(null)}>cancel</button>
                        </div>
                    </div>
                </Modal>}
        </div>
    );
};

/**
 * Title, description, level, focus, cover and practice days of a schedule.
 * Editable when onChange is given. `actions` fills the top-right corner
 * (publish switch and buttons in the editor, rating in the library view).
 */
const TopSection = ({ schedule, onChange, onToggleDay, actions }) => {
    const editable = Boolean(onChange);

    return (
        <section id='new-schedule-top-section' className="border-box background-deepest-indigo marginal-padding section-divider">
            <div id='new-schedule-top-section-container' className="border-box flex jst-slf-center jst-cnt-spc-between align-items-flex-end width-100 max-width-1300">
                <div id='new-schedule-top-left-div' className="flex flex-column">
                    <div className='flex flex-row wrap align-items-center gap-8px schedule-heading-row'>
                        <Cover img={schedule.img} onChange={editable ? img => onChange({ img }) : null} />
                        <div className='flex flex-column flex-1 schedule-heading-text'>
                            {editable
                                ? <input aria-label='schedule title' className='schedule-title-input h-font font-26px txt-cream uppercase ltr-spc-two'
                                    value={schedule.title} placeholder={UNTITLED} maxLength={80}
                                    onChange={e => onChange({ title: e.target.value })} />
                                : <h2 className="h-font font-26px txt-cream uppercase ltr-spc-two margin-0">{schedule.title}</h2>}
                            {editable
                                ? <textarea aria-label='schedule description' className='schedule-description-input body-txt-font font-14px txt-cream'
                                    value={schedule.description} placeholder='Describe what this schedule is for...' maxLength={500} rows={2}
                                    onChange={e => onChange({ description: e.target.value })} />
                                : schedule.description && <p className="body-txt-font font-14px txt-cream schedule-description">{schedule.description}</p>}
                        </div>
                    </div>
                    <div className='flex flex-row wrap align-items-center gap-8px schedule-meta-row'>
                        {editable ? <>
                            <label className='schedule-select-label body-txt-font font-14px txt-cream'>
                                Level
                                <select value={schedule.level} onChange={e => onChange({ level: e.target.value })}>
                                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                                </select>
                            </label>
                            <label className='schedule-select-label body-txt-font font-14px txt-cream'>
                                Focus
                                <select value={schedule.focus} onChange={e => onChange({ focus: e.target.value })}>
                                    {FOCUSES.map(f => <option key={f} value={f}>{FOCUS_LABELS[f]}</option>)}
                                </select>
                            </label>
                        </> : <>
                            <span className='schedule-chip'>{schedule.level}</span>
                            <span className='schedule-chip'>{FOCUS_LABELS[schedule.focus]}</span>
                            {schedule.genres?.map(g => <span key={g} className='schedule-chip schedule-chip-genre'>{g}</span>)}
                        </>}
                    </div>
                    <Week activeDays={schedule.days.map(d => d.day)} onToggleDay={onToggleDay} />
                </div>
                <div id='new-schedule-top-right-div' className='flex flex-column align-items-center'>
                    <div id='new-schedule-top-right-top-div' className='flex flex-column align-items-center'>
                        {actions}
                    </div>
                    <div className='flex flex-column align-items-center'>
                        <h3 style={{ margin: '0 0 10px 0' }} className='h-font font-26px txt-cream uppercase ltr-spc-two'>total time</h3>
                        <p style={{ fontSize: '20px' }} className='body-txt-font txt-cream margin-0'>{formatMinutes(totalMinutes(schedule))} / week</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TopSection;
