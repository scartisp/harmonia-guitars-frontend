import './SearchPill.css'

const SearchPill = ({ text, selected, onClick }) => {
    return (
        <button type='button' aria-pressed={selected}
            className={`search-pill body-txt-font font-15px ${selected ? 'search-selected' : 'search-unselected'}`} onClick={onClick}>
            {text}
        </button>
    );
};

export default SearchPill;
