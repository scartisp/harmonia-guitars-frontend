import './Modal.css';
import { useEffect } from 'react';
import { X } from 'lucide-react';

// Dialog on a dimmed backdrop; closes on the X, a backdrop click or Escape.
const Modal = ({ onClose, children, wide = false }) => {
    useEffect(() => {
        const onKey = e => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className='w3-modal modal' onClick={onClose}>
            <div role='dialog' aria-modal='true'
                className={`w3-modal-content modal-content flex jst-cnt-center body-marginal-padding background-deepest-indigo
                    border-radius-20px ${wide ? 'modal-content-wide' : 'max-width-500'}`}
                onClick={e => e.stopPropagation()}>
                <button type='button' aria-label='close' className='modal-close w3-button w3-display-topright' onClick={onClose}>
                    <X color='var(--brand-cream)' />
                </button>
                {children}
            </div>
        </div>
    );
};

export default Modal;
