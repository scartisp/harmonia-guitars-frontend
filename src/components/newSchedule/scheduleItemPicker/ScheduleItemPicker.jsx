import './ScheduleItemPicker.css';
import { useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import Modal from '../../shared/modal/Modal';
import { imageUrl } from '../../../config';
import { makeSongItem, makeTechniqueItem, techniqueSubtitle } from '../../../utils/schedule';
import { searchItems } from '../../../utils/search';

const DEFAULT_MINUTES = { songs: 15, techniques: 10 };

// what the picker's search looks at (typos allowed, closest matches first)
const songFields = { all: s => [s.title, s.artist, s.genre, ...s.techniques] };
const techniqueFields = { all: t => [t.name, ...t.types, ...t.genres] };

// Search the song and technique libraries and add picks to one day
const ScheduleItemPicker = ({ dayName, items, songs, techniques, onAdd, onClose }) => {
    const [tab, setTab] = useState('songs');
    const [query, setQuery] = useState('');
    const [minutes, setMinutes] = useState(DEFAULT_MINUTES.songs);

    const switchTab = next => {
        setTab(next);
        setMinutes(DEFAULT_MINUTES[next]);
    };

    const addedSongs = new Set(items.filter(i => i.kind === 'song').map(i => i.songId));
    const addedTechniques = new Set(items.filter(i => i.kind === 'technique').map(i => i.name));
    const validMinutes = Math.min(600, Math.max(1, Math.round(Number(minutes) || 0)));

    const search = { query, scopes: ['All'], filters: [] };
    const results = tab === 'songs'
        ? searchItems(songs, search, songFields, {})
        : searchItems(techniques, search, techniqueFields, {});

    return (
        <Modal onClose={onClose} wide>
            <div className='item-picker flex flex-column width-100'>
                <h2 className='h-font font-26px txt-cream uppercase margin-0'>Add to {dayName}</h2>
                <div className='item-picker-tabs flex gap-8px' role='tablist'>
                    {['songs', 'techniques'].map(t => (
                        <button key={t} type='button' role='tab' aria-selected={tab === t}
                            className={`search-pill body-txt-font font-15px ${tab === t ? 'search-selected' : 'search-unselected'}`}
                            onClick={() => switchTab(t)}>{t}</button>
                    ))}
                </div>
                <div className='item-picker-controls flex wrap align-items-center gap-8px'>
                    <label className='item-picker-search flex align-items-center flex-1 background-cream'>
                        <Search size={18} color='var(--brand-deepest-indigo)' />
                        <input type='search' aria-label={`search ${tab}`} autoFocus value={query} onChange={e => setQuery(e.target.value)}
                            placeholder={tab === 'songs' ? 'search by song, artist, genre or technique' : 'search by name, type or genre'} />
                    </label>
                    <label className='item-picker-minutes flex align-items-center gap-4px body-txt-font font-14px txt-cream'>
                        practise for
                        <input type='number' min={1} max={600} step={1} value={minutes} onChange={e => setMinutes(e.target.value)} />
                        min
                    </label>
                </div>
                {tab === 'songs' &&
                    <p className='body-txt-font font-12px txt-cream margin-0'>A song brings its techniques along; they're practised as part of the song's time.</p>}
                <ul className='item-picker-list list-style-none margin-0 padding-0 flex flex-column gap-8px'>
                    {results.length === 0 && <li className='body-txt-font font-14px txt-cream'>No {tab} match "{query}".</li>}
                    {tab === 'songs' && results.map(song => {
                        const added = addedSongs.has(song._id);
                        return (
                            <li key={song._id} className='item-picker-row flex align-items-center gap-8px'>
                                <img src={imageUrl(song.img)} alt='' className='scheduled-item-img' />
                                <div className='flex flex-column flex-1'>
                                    <span className='body-txt-font font-15px txt-cream weight-600'>{song.title} - {song.artist}</span>
                                    <span className='body-txt-font font-12px txt-cream'>{song.genre}{song.techniques.length > 0 && ` · ${song.techniques.join(', ')}`}</span>
                                </div>
                                <button type='button' className={`item-picker-add pointer ${added ? 'item-picker-added' : ''}`} disabled={added}
                                    onClick={() => onAdd(makeSongItem(song, validMinutes))}>
                                    {added ? <><Check size={14} /> added</> : <><Plus size={14} /> add</>}
                                </button>
                            </li>
                        );
                    })}
                    {tab === 'techniques' && results.map(technique => {
                        const added = addedTechniques.has(technique.name);
                        return (
                            <li key={technique.name} className='item-picker-row flex align-items-center gap-8px'>
                                <div className='flex flex-column flex-1'>
                                    <span className='body-txt-font font-15px txt-cream weight-600'>{technique.name}</span>
                                    <span className='body-txt-font font-12px txt-cream'>{techniqueSubtitle(technique)}</span>
                                </div>
                                <button type='button' className={`item-picker-add pointer ${added ? 'item-picker-added' : ''}`} disabled={added}
                                    onClick={() => onAdd(makeTechniqueItem(technique.name, validMinutes))}>
                                    {added ? <><Check size={14} /> added</> : <><Plus size={14} /> add</>}
                                </button>
                            </li>
                        );
                    })}
                </ul>
                <button type='button' className='form-send-button body-txt-font font-15px pointer align-self-center' onClick={onClose}>done</button>
            </div>
        </Modal>
    );
};

export default ScheduleItemPicker;
