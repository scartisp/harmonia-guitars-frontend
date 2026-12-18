import './SongCard.css';
import SongDialog from '../songDialog/SongDialogue';
import { imageUrl } from '../../../config';
import { formatRating } from '../../../utils/ratings';

import { useState } from 'react';

import play from './images/play.png';

import { Ellipsis } from 'lucide-react';

const youtubeSearchUrl = song =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${song.title} ${song.artist}`)}`;

const SongCard = ({ song, updateSong, deleteSong }) => {
    const [playing, setPlaying] = useState(false);
    const [showDialog, setShowDialog] = useState(false);

    return (
        <div className='song-card relative flex flex-column background-indigo' >
            {playing ?
                <iframe
                    title={`${song.title} on YouTube`}
                    className='song-card-img'
                    src={`https://www.youtube.com/embed/${song.videoId}?autoplay=1`}
                    allow='autoplay; encrypted-media'
                    referrerPolicy='strict-origin-when-cross-origin'
                    allowFullScreen
                />
                : <img src={imageUrl(song.img)} alt={`${song.title} cover`} className='song-card-img pointer' onClick={() => setShowDialog(true)} />}
            <p className='genre-p absolute body-txt-font weight-500 txt-indigo-deep margin-0 background-orange'>
                {song.genre}
            </p>
            <div style={{ paddingInline: '18px', marginTop: '16px' }} className='flex flex-row jst-cnt-spc-between align-items-center'>
                <h3 style={{ fontSize: '24px', maxWidth: '190px', paddingRight: '10px' }}
                    className='h-font txt-cream margin-0 weight-500 pointer' onClick={() => setShowDialog(true)}>{song.title}</h3>
                <div className='song-rating-div background-indigo-deep max-height-fit-cnt max-width-fit-cnt'
                    title={song.rating_count > 0 ? `${song.rating_count} reviews` : 'no reviews yet'}>
                    <p className='flex align-items-center jst-cnt-center'>
                        <span style={{ fontSize: '22px' }} className='h-font txt-orange'>{formatRating(song)}</span>
                        /10
                    </p>
                    <p className='uppercase'>rating</p>
                </div>
            </div>
            <p className='song-card-artist body-txt-font font-14px txt-cream margin-0'>{song.artist}</p>
            <h4 className='technique-list-title body-txt-font font-12px txt-cream uppercase weight-500'>Techniques</h4>
            <div className='technique-list-div'>
                {song.techniques.slice(0, 3).map(technique => (
                    <p key={technique}>{technique}</p>
                ))}
                {song.techniques.length > 3 && <Ellipsis color='var(--brand-cream)' />}
            </div>
            <p style={{ paddingInline: '18px' }} className='flex flex-row align-items-center'>
                <img src={play} alt='' />
                {song.videoId
                    ? <button type='button' className='song-card-link body-txt-font font-15px txt-orange txt-underline pointer'
                        onClick={() => setPlaying(!playing)}>{playing ? 'Stop playing' : 'Listen on Youtube'}</button>
                    : <a className='song-card-link body-txt-font font-15px txt-orange txt-underline' href={youtubeSearchUrl(song)}
                        target='_blank' rel='noreferrer'>Find on Youtube</a>}
            </p>
            {showDialog &&
                <SongDialog song={song} closeDialog={() => setShowDialog(false)} updateSong={updateSong} deleteSong={deleteSong} />}
        </div>
    );
};

export default SongCard;
