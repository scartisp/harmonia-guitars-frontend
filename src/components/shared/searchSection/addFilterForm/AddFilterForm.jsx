import { useState } from 'react';

// Pick a filter type, then one of its values
const AddFilterForm = ({ options, onAdd, onCancel }) => {
    const types = Object.keys(options);
    const [type, setType] = useState(types[0]);
    const [value, setValue] = useState('');

    const submit = e => {
        e.preventDefault();
        if (value) onAdd({ type, value });
    };

    return (
        <form className='add-filter-form flex wrap align-items-center gap-4px background-indigo' onSubmit={submit}>
            <select aria-label='filter type' value={type} onChange={e => { setType(e.target.value); setValue(''); }}>
                {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select aria-label='filter value' value={value} onChange={e => setValue(e.target.value)} autoFocus>
                <option value='' disabled>choose...</option>
                {options[type].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <button type='submit' className='background-orange txt-indigo-deep pointer' disabled={!value}>add</button>
            <button type='button' className='background-cream txt-indigo-deep pointer' onClick={onCancel}>cancel</button>
        </form>
    );
};

export default AddFilterForm;
