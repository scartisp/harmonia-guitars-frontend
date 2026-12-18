import axios from 'axios';
import { SquarePen, Trash } from 'lucide-react';
import { API_BASE_URL, imageUrl } from '../../../../config';
import { formatRating, reviewCountText } from '../../../../utils/ratings';
import RatingInput from '../../../shared/ratingInput/RatingInput';

const SongDetailsDialog = ({ song, updateSong, showEdit, showDelete }) => {
    const rate = async rating => {
        const res = await axios.post(`${API_BASE_URL}/api/songs/${song._id}/reviews`, { rating });
        updateSong(res.data);
    };

    return (
        <div className='flex flex-column max-width-400 width-100'>
            <div className='flex flex-row align-items-center jst-cnt-spc-between'>
                <h2 className='h-font font-26px txt-cream uppercase margin-0'>{song.title}</h2>
                <span className='flex flex-row gap-8px'>
                    <button type='button' aria-label='edit song' className='icon-btn pointer' onClick={showEdit}>
                        <SquarePen color='var(--brand-cream)' />
                    </button>
                    <button type='button' aria-label='delete song' className='icon-btn pointer' onClick={showDelete}>
                        <Trash color='var(--brand-cream)' />
                    </button>
                </span>
            </div>
            <div className='song-card-dialog align-self-center relative flex flex-column background-indigo'>
                <img className='song-card-img-dialog' src={imageUrl(song.img)} alt={`${song.title} cover`} />
            </div>
            <ul className='song-dialog-content-ul list-style-none flex flex-column gap-8px margin-0 padding-0'>
                <li>
                    <h2 className='h-font font-26px txt-cream uppercase margin-0'>Artist:</h2>
                    <h3 className='h-font font-22px txt-cream padding-left-10 margin-0'>{song.artist}</h3>
                </li>
                <li>
                    <h2 className='h-font font-26px txt-cream uppercase margin-0'>Genre:</h2>
                    <h3 className='h-font font-22px txt-cream padding-left-10 margin-0'>{song.genre}</h3>
                </li>
                <li>
                    <h2 className='h-font font-26px txt-cream uppercase margin-0'>Rating:</h2>
                    <h3 className='h-font font-22px txt-cream padding-left-10 margin-0'>
                        <span className='txt-orange'>{formatRating(song)}</span>/10
                        <span className='body-txt-font font-14px weight-400'> · {reviewCountText(song.rating_count)}</span>
                    </h3>
                </li>
                <li>
                    <h2 className='h-font font-18px txt-cream uppercase margin-0'>techniques:</h2>
                    <div className='technique-list-div-song-dialog'>
                        {song.techniques.length === 0 && <p>none listed</p>}
                        {song.techniques.map(technique => <p key={technique}>{technique}</p>)}
                    </div>
                </li>
                <li>
                    <RatingInput kind='song' id={song._id} onRate={rate} />
                </li>
            </ul>
        </div>
    );
};

export default SongDetailsDialog;
