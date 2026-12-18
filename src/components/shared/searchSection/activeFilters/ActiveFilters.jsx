import { X } from 'lucide-react';

const ActiveFilter = ({ filterType, filter, onRemove }) => {
    return (
        <p style={{ padding: '6px 12px', borderRadius: '12px', gap: '6px' }}
            className='flex flex-row align-items-center margin-0 background-indigo'>
            <span className='txt-orange'>{filterType}:</span>{filter}
            <button type='button' aria-label={`remove ${filterType} ${filter}`} className='link-btn flex pointer' onClick={onRemove}>
                <X size={12} color='var(--brand-cream)' />
            </button>
        </p>
    );
};

export default ActiveFilter;
