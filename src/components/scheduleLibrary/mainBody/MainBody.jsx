import ListContainer from "../../shared/listContainer/ListContainer";
import ScheduleCard from "../scheduleCard/ScheduleCard";
import { isSearchActive, matchesSearch } from '../../../utils/search';
import { byNewest, byRating, isTopRated } from '../../../utils/ratings';
import { scheduleGenres, scheduleSongs, scheduleTechniques } from '../../../utils/schedule';

const NEW_SCHEDULE_COUNT = 6;

const scopeFields = {
    'Schedule name': s => [s.title, s.description],
    'Techniques': scheduleTechniques,
    'Songs': s => s.days.flatMap(d => d.items).filter(i => i.kind === 'song').flatMap(i => [i.title, i.artist]),
    'Genres': scheduleGenres,
};

const filterFields = {
    Technique: scheduleTechniques,
    Song: scheduleSongs,
    Genre: scheduleGenres,
    Level: s => [s.level],
};

const ScheduleList = ({ title, schedules, emptyText }) => (
    <ListContainer title={title} emptyText={emptyText}>
        {schedules.map(schedule => <ScheduleCard key={schedule._id} schedule={schedule} />)}
    </ListContainer>
);

const MainBody = ({ status, schedules, genres, search }) => {
    const wrap = content => (
        <section className="flex flex-column gap-40px border-box width-100 vt-body-marginal-padding body-marginal-padding background-indigo section-divider">
            {content}
        </section>
    );

    if (status === 'loading') return wrap(<p className='body-txt-font txt-cream font-22px align-self-center'>loading schedules... (the server can take up to a minute to wake up)</p>);
    if (status === 'error') return wrap(<p className='body-txt-font txt-cream font-22px align-self-center'>Could not load the schedules. Please refresh to try again.</p>);

    const searching = isSearchActive(search);
    const results = searching ? schedules.filter(s => matchesSearch(s, search, scopeFields, filterFields)) : [];
    const newest = [...schedules].sort(byNewest);
    const byFocus = focus => newest.filter(s => s.focus === focus || s.focus === 'both');

    return wrap(<>
        {searching && <ScheduleList title='search results' schedules={results}
            emptyText='No schedules match your search. Try another word or remove a filter.' />}
        <ScheduleList title='top schedules' schedules={schedules.filter(isTopRated).sort(byRating)}
            emptyText='No schedule has enough reviews yet.' />
        <ScheduleList title='beginner schedules' schedules={newest.filter(s => s.level === 'beginner')} />
        <ScheduleList title='lead guitar' schedules={byFocus('lead')} />
        <ScheduleList title='rhythm guitar' schedules={byFocus('rhythm')} />
        {genres.map(genre => {
            const inGenre = newest.filter(s => scheduleGenres(s).includes(genre));
            return inGenre.length > 0 && <ScheduleList key={genre} title={`${genre} schedules`} schedules={inGenre} />;
        })}
        <ScheduleList title='new schedules' schedules={newest.slice(0, NEW_SCHEDULE_COUNT)}
            emptyText='No schedules yet. Build one and make it public!' />
        <ScheduleList title='all schedules' schedules={newest} emptyText='No schedules yet.' />
    </>);
};

export default MainBody;
