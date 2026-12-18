import './SearchSection.css'
import { useState } from 'react';
import { Plus } from 'lucide-react'
import SearchBar from './searchBar/SearchBar';
import SearchPill from './searchPill/SearchPill';
import ActiveFilter from './activeFilters/ActiveFilters';
import AddFilterForm from './addFilterForm/AddFilterForm';
import { toggleScope } from '../../../utils/search';

/**
 * Search bar, "search in" pills and "must include" filters. The page owns the search state.
 * - search: { query, scopes, filters }, onSearchChange(nextSearch)
 * - scopes: pill names, starting with 'All'
 * - filterOptions: { [filter type]: possible values }
 */
const SearchSection = ({ search, onSearchChange, scopes, filterOptions, placeholder, adding, onAdd }) => {
    const [addingFilter, setAddingFilter] = useState(false);
    const update = changes => onSearchChange({ ...search, ...changes });

    const addFilter = filter => {
        const exists = search.filters.some(f => f.type === filter.type && f.value === filter.value);
        if (!exists) update({ filters: [...search.filters, filter] });
        setAddingFilter(false);
    };
    const removeFilter = filter => update({ filters: search.filters.filter(f => f !== filter) });

    return (
        <section className="background-deepest-indigo body-marginal-padding section-divider">
            <div id="search-section-container">
                <SearchBar value={search.query} onChange={query => update({ query })} placeholder={placeholder} />
                <p className='flex wrap align-items-center gap-8px body-txt-font txt-cream font-15px margin-0'>
                    Search in:
                    {scopes.map(scope => (
                        <SearchPill key={scope} text={scope} selected={search.scopes.includes(scope)}
                            onClick={() => update({ scopes: toggleScope(search.scopes, scope) })} />
                    ))}
                </p>
                <div id='active-filters' className='flex flex-row wrap align-items-center gap-8px body-txt-font txt-cream font-15px'>
                    Must include:
                    {search.filters.map(filter => (
                        <ActiveFilter key={`${filter.type}:${filter.value}`} filterType={filter.type} filter={filter.value}
                            onRemove={() => removeFilter(filter)} />
                    ))}
                    {addingFilter
                        ? <AddFilterForm options={filterOptions} onAdd={addFilter} onCancel={() => setAddingFilter(false)} />
                        : <button type='button' className='add-filter-btn flex align-items-center gap-4px pointer' onClick={() => setAddingFilter(true)}>
                            <Plus size={14} /> add filter
                        </button>}
                    {search.filters.length > 0 &&
                        <button type='button' className="link-btn body-txt-font txt-orange font-15px txt-underline pointer"
                            onClick={() => update({ filters: [] })}>clear all</button>}
                </div>
                {onAdd &&
                    <button type='button'
                        className='add-item-btn border-box width-fit-cnt body-txt-font background-orange border-radius-6px border-transparent pointer'
                        onClick={onAdd}>Add {adding}</button>}
            </div>
        </section>
    )
};

export default SearchSection;
