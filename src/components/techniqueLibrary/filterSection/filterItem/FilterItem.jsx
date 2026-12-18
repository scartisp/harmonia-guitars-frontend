import './FilterItem.css'

const FilterItem = ({ filterText, checked, onToggle, additionalContent }) => {
    return (
        <label className={`filter-item-p flex align-items-center pointer ${checked ? 'filter-item-p-selected' : ''}`}>
            <input type='checkbox' className='filter-item-checkbox' checked={checked} onChange={onToggle} />
            <span className="body-txt-font font-16px txt-cream">{filterText}</span>
            {additionalContent}
        </label>
    );
};

export default FilterItem;
