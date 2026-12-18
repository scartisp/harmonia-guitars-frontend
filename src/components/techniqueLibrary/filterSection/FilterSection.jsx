import './FilterSection.css'

import FilterType from "./filterType/FilterType";
import FilterItem from "./filterItem/FilterItem";

const LEVELS = [1, 2, 3, 4, 5];

export const DifficultyDots = ({ level }) => (
    <span className="flex flex-row gap-4px" aria-label={`difficulty ${level} of 5`}>
        {LEVELS.map(n => <span key={n} className={n <= level ? 'filled-difficulty' : 'unfilled-difficulty'}></span>)}
    </span>
);

// filters: { difficulty: number[], genres: string[], types: string[] }
const FilterSection = ({ genres, types, filters, onChange }) => {
    const toggle = (key, value) => {
        const current = filters[key];
        const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
        onChange({ ...filters, [key]: next });
    };
    const clear = key => onChange({ ...filters, [key]: [] });

    return (
        <section className="border-box width-100 body-marginal-padding background-deepest-indigo section-divider">
            <div id='filter-section-container' className="border-box flex wrap jst-slf-center jst-cnt-spc-between width-100 max-width-1300">
                <FilterType title='Difficulty' description='show techniques at these levels' onClear={() => clear('difficulty')}>
                    {LEVELS.map(level => (
                        <FilterItem key={level} filterText={`Level ${level}`} checked={filters.difficulty.includes(level)}
                            onToggle={() => toggle('difficulty', level)}
                            additionalContent={<span className='margin-left-auto'><DifficultyDots level={level} /></span>} />
                    ))}
                </FilterType>
                <FilterType title='Genre' description='show techniques used in these genres' onClear={() => clear('genres')}>
                    {genres.map(genre => (
                        <FilterItem key={genre} filterText={genre} checked={filters.genres.includes(genre)}
                            onToggle={() => toggle('genres', genre)} />
                    ))}
                </FilterType>
                <FilterType title='Type' description='show techniques of these types' onClear={() => clear('types')}>
                    {types.map(type => (
                        <FilterItem key={type} filterText={type} checked={filters.types.includes(type)}
                            onToggle={() => toggle('types', type)} />
                    ))}
                </FilterType>
            </div>
        </section>
    );
};

export default FilterSection;
