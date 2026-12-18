import TechniqueList from "./techniqueList/TechniqueList";
import { DifficultyDots } from "../filterSection/FilterSection";

const TechniquePill = ({ technique }) => {
    return (
        <div style={{ borderRadius: '10px', width: 'min(450px, 100%)' }}
            className='border-box flex flex-column background-indigo-deep item-border margin-0 padding-10'>
            <p className='flex jst-cnt-spc-between align-items-center margin-0'>
                <span className='body-txt-font font-15px txt-cream weight-600'>{technique.name}</span>
                <DifficultyDots level={technique.difficulty} />
            </p>
            <p style={{ marginTop: '2px' }} className='body-txt-font font-14px txt-cream margin-0'>
                {technique.types.join(', ')} · {technique.genres.join(', ')} · {technique.difficulty}/5
            </p>
        </div>
    );
};

// Inside a group (difficulty, genre, type) any checked box matches; every group
// with something checked has to match. A technique used in 'any' genre matches every genre.
const matchesFilters = (technique, filters) =>
    (filters.difficulty.length === 0 || filters.difficulty.includes(technique.difficulty)) &&
    (filters.genres.length === 0 || technique.genres.includes('any') || technique.genres.some(g => filters.genres.includes(g))) &&
    (filters.types.length === 0 || technique.types.some(t => filters.types.includes(t)));

const listTitle = type => type === 'chords' ? 'chord techniques' : `${type} techniques`;

const MainBody = ({ status, library, filters, onClearFilters }) => {
    const message = text => <p className='body-txt-font txt-cream font-22px align-self-center margin-0'>{text}</p>;

    let content;
    if (status === 'loading') content = message('loading techniques... (the server can take up to a minute to wake up)');
    else if (status === 'error') content = message('Could not load the techniques. Please refresh to try again.');
    else {
        const matching = library.techniques
            .filter(t => matchesFilters(t, filters))
            .sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name));
        // with a type filter on, only show the lists for those types
        const types = filters.types.length > 0 ? library.types.filter(t => filters.types.includes(t)) : library.types;
        const lists = types
            .map(type => ({ type, techniques: matching.filter(t => t.types.includes(type)) }))
            .filter(list => list.techniques.length > 0);

        content = lists.length === 0
            ? <>
                {message('No techniques match these filters.')}
                <button type='button' className='link-btn body-txt-font font-18px txt-orange txt-underline pointer align-self-center'
                    onClick={onClearFilters}>clear all filters</button>
            </>
            : lists.map(list => (
                <TechniqueList key={list.type} title={`${listTitle(list.type)} (${list.techniques.length})`}>
                    {list.techniques.map(t => <TechniquePill key={t.name} technique={t} />)}
                </TechniqueList>
            ));
    }

    return (
        <section className="border-box width-100 body-marginal-padding section-divider background-indigo">
            <div style={{ gap: '60px' }} className="flex flex-column jst-slf-center width-100 max-width-1300">
                {content}
            </div>
        </section>
    );
};

export default MainBody
