import ListContainer from '../../shared/listContainer/ListContainer';
import SongCard from '../songCard/SongCard';
import { isSearchActive, matchesSearch } from '../../../utils/search';
import { byNewest, byRating, isTopRated } from '../../../utils/ratings';

const NEW_SONG_COUNT = 9;

const scopeFields = {
    'Song name': song => [song.title],
    'Artist': song => [song.artist],
    'Techniques': song => song.techniques,
    'Genres': song => [song.genre],
};

const filterFields = {
    Technique: song => song.techniques,
    Genre: song => [song.genre],
    Artist: song => [song.artist],
};

const SongList = ({ title, songs, emptyText, updateSong, deleteSong }) => (
    <ListContainer title={title} emptyText={emptyText}>
        {songs.map(song => <SongCard key={song._id} song={song} updateSong={updateSong} deleteSong={deleteSong} />)}
    </ListContainer>
);

const MainBody = ({ isLoading, loadError, songs, genres, search, updateSong, deleteSong }) => {
    const wrap = content => (
        <section className='flex flex-column gap-40px border-box vt-body-marginal-padding body-marginal-padding background-indigo section-divider'>
            {content}
        </section>
    );

    if (isLoading) return wrap(<p className='body-txt-font txt-cream font-22px align-self-center'>loading songs... (the server can take up to a minute to wake up)</p>);
    if (loadError) return wrap(<p className='body-txt-font txt-cream font-22px align-self-center'>Could not load the songs. Please refresh to try again.</p>);

    const listProps = { updateSong, deleteSong };
    const searching = isSearchActive(search);
    const results = searching ? songs.filter(song => matchesSearch(song, search, scopeFields, filterFields)) : [];
    const newest = [...songs].sort(byNewest);

    return wrap(<>
        {searching && <SongList title='search results' songs={results} {...listProps}
            emptyText='No songs match your search. Try another word or remove a filter.' />}
        <SongList title='top songs' songs={songs.filter(isTopRated).sort(byRating)} {...listProps}
            emptyText='No song has enough reviews yet. Rate the songs you play!' />
        <SongList title='new songs' songs={newest.slice(0, NEW_SONG_COUNT)} {...listProps} />
        {genres.map(genre => {
            const inGenre = newest.filter(song => song.genre === genre);
            return inGenre.length > 0 && <SongList key={genre} title={`${genre} songs`} songs={inGenre} {...listProps} />;
        })}
        <SongList title='all songs' songs={newest} {...listProps} emptyText='No songs yet. Add the first one!' />
    </>);
};

export default MainBody;
