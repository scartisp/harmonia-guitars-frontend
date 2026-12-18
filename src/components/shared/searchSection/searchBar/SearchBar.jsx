import './SearchBar.css'
import Button from '../../../shared/button/Button'
import { Search } from 'lucide-react'

// Results update while typing; the button (or Enter) just closes the keyboard on phones
const SearchBar = ({ value, onChange, placeholder }) => {
    const submit = e => {
        e.preventDefault();
        e.target.querySelector('input')?.blur();
    };

    return (
        <form role='search' style={{ padding: '5px', borderRadius: '10px' }} id='search-bar-div'
            className='flex flex-row align-items-center background-cream' onSubmit={submit}>
            <Search color='var(--brand-deepest-indigo)' />
            <input type="search" id='search-bar-input' aria-label='search' style={{ paddingLeft: '10px' }}
                className='body-txt-font flex-1 background-transparent border-none' placeholder={placeholder}
                value={value} onChange={e => onChange(e.target.value)} />
            <Button type='submit' txtColor='txt-indigo-deep' backgroundColor='background-orange' text='search'
                fontWeight='weight-600' arrowColor='var(--brand-indigo-deep)' className='search-btn' />
        </form>
    );
};

export default SearchBar;
