import './RatingInput.css';
import { useState } from 'react';
import { getMyReview, saveMyReview } from '../../../utils/ratings';

// Row of 1-10 buttons. kind/id identify what is being reviewed, so the browser
// can remember that it already left a review (there are no accounts).
// onRate(rating) sends the review and should throw if it fails.
const RatingInput = ({ kind, id, onRate }) => {
    const [myReview, setMyReview] = useState(() => getMyReview(kind, id));
    const [hovered, setHovered] = useState(null);
    const [status, setStatus] = useState('');

    const rate = async rating => {
        setStatus('sending...');
        try {
            await onRate(rating);
            saveMyReview(kind, id, rating);
            setMyReview(rating);
            setStatus('');
        } catch {
            setStatus('could not send your review, try again');
        }
    };

    if (myReview) {
        return <p className='rating-input-done body-txt-font font-14px txt-cream margin-0'>You rated this <span className='txt-orange'>{myReview}/10</span>. Thanks!</p>;
    }

    const shown = hovered ?? 0;
    return (
        <div className='flex flex-column gap-4px'>
            <p className='body-txt-font font-14px txt-cream margin-0'>Leave a review:</p>
            <div className='rating-input flex wrap gap-4px' onMouseLeave={() => setHovered(null)}>
                {Array.from({ length: 10 }, (_, i) => i + 1).map(n => (
                    <button key={n} type='button' aria-label={`rate ${n} out of 10`}
                        className={`rating-input-btn pointer ${n <= shown ? 'rating-input-btn-lit' : ''}`}
                        disabled={status === 'sending...'}
                        onMouseEnter={() => setHovered(n)} onFocus={() => setHovered(n)}
                        onClick={() => rate(n)}>{n}</button>
                ))}
            </div>
            {status && <p className='body-txt-font font-12px txt-cream margin-0'>{status}</p>}
        </div>
    );
};

export default RatingInput;
