import { useEffect, useId, useRef, useState } from 'react';
import { searchOptions } from '../../../../utils/search';

// Pick a filter type, then type to find one of its values (typos allowed) and pick it from the list
const AddFilterForm = ({ options, onAdd, onCancel }) => {
    const types = Object.keys(options);
    const [type, setType] = useState(types[0]);
    const [text, setText] = useState('');
    const [highlighted, setHighlighted] = useState(0);
    const listId = useId();
    const input = useRef(null);
    const list = useRef(null);

    const matches = searchOptions(options[type] ?? [], text);

    useEffect(() => {
        input.current?.focus();
    }, [type]);

    // keep the highlighted option in view while moving with the arrow keys
    useEffect(() => {
        list.current?.children[highlighted]?.scrollIntoView({ block: 'nearest' });
    }, [highlighted]);

    const pick = value => value && onAdd({ type, value });

    const onKeyDown = e => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlighted(i => Math.min(i + 1, matches.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlighted(i => Math.max(i - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            pick(matches[highlighted]);
        } else if (e.key === 'Escape') {
            onCancel();
        }
    };

    return (
        <div className='add-filter-form flex wrap align-items-start gap-4px background-indigo'>
            <select aria-label='filter type' value={type} onChange={e => { setType(e.target.value); setText(''); setHighlighted(0); }}>
                {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <div className='filter-combobox relative'>
                <input ref={input} type='text' role='combobox' aria-expanded='true' aria-controls={listId}
                    aria-activedescendant={matches.length ? `${listId}-${highlighted}` : undefined}
                    aria-label={`find a ${type.toLowerCase()}`} placeholder={`type a ${type.toLowerCase()}...`}
                    value={text} onKeyDown={onKeyDown}
                    onChange={e => { setText(e.target.value); setHighlighted(0); }} />
                <ul ref={list} id={listId} role='listbox' className='filter-combobox-list absolute list-style-none margin-0 padding-0'>
                    {matches.length === 0 && <li className='filter-combobox-empty'>no {type.toLowerCase()} matches "{text}"</li>}
                    {matches.map((value, i) => (
                        <li key={value} id={`${listId}-${i}`} role='option' aria-selected={i === highlighted}
                            className={`filter-combobox-option pointer ${i === highlighted ? 'filter-combobox-option-active' : ''}`}
                            onMouseEnter={() => setHighlighted(i)}
                            // mousedown, so the input doesn't lose focus first
                            onMouseDown={e => { e.preventDefault(); pick(value); }}>
                            {value}
                        </li>
                    ))}
                </ul>
            </div>
            <button type='button' className='background-cream txt-indigo-deep pointer' onClick={onCancel}>cancel</button>
        </div>
    );
};

export default AddFilterForm;
