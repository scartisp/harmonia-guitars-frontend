import './FilterType.css';

const FilterType = ({ title, description, onClear, children }) => {
    return (
        <div style={{ width: '260px', paddingInline: '16px', borderRadius: '18px' }} className="border-box flex flex-column background-indigo">
            <p style={{ padding: '18px 0' }} className="flex jst-cnt-spc-between align-items-center margin-0">
                <span style={{ paddingRight: '10px' }} className="h-font font-26px txt-cream">{title}</span>
                <button type='button' className="link-btn body-txt-font font-15px txt-orange pointer" onClick={onClear}>clear</button>
            </p>
            <p className="filter-type-description body-txt-font font-14px txt-cream">{description}</p>
            {/* five options show at a time; the rest scroll */}
            <div className='filter-type-list'>{children}</div>
        </div>
    );
};

export default FilterType;
