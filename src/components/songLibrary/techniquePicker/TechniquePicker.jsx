import { X } from 'lucide-react';

export const MAX_TECHNIQUES = 5;

// Shared by the add and edit song forms. Each pick becomes a hidden 'techniques' field.
const TechniquePicker = ({ techniques, selected, onChange }) => {
    return (
        <div>
            <label className="form-field" htmlFor="techniques">Select up to {MAX_TECHNIQUES} techniques:</label>
            <select style={{ marginBottom: '5px' }} id='techniques' value='' disabled={selected.length >= MAX_TECHNIQUES}
                onChange={e => onChange([...selected, e.target.value])}>
                <option value='' disabled>choose a technique</option>
                {techniques.filter(t => !selected.includes(t)).map(technique =>
                    <option key={technique} value={technique}>{technique}</option>)}
            </select>
            <div className='flex wrap gap-8px technique-list-div-modal'>
                {selected.map(technique => (
                    <span key={technique} className='flex align-items-center gap-4px'>
                        {technique}
                        <X size={12} className='pointer' aria-label={`remove ${technique}`}
                            onClick={() => onChange(selected.filter(t => t !== technique))} />
                        <input type='hidden' name='techniques' value={technique} />
                    </span>
                ))}
            </div>
        </div>
    );
};

export default TechniquePicker;
