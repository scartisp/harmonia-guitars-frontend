import './SongLibrary.css'
import SearchSection from "../../components/shared/searchSection/SearchSection";
import MainBody from "../../components/songLibrary/mainBody/MainBody";
import AddItemModal from "../../components/shared/addItemModal/AddItemModal";
import TechniquePicker from '../../components/songLibrary/techniquePicker/TechniquePicker';
import { API_BASE_URL } from '../../config';
import { emptySearch } from '../../utils/search';

import { useState, useEffect } from "react";
import axios from 'axios';

const SCOPES = ['All', 'Song name', 'Artist', 'Techniques', 'Genres'];

const SongLibrary = () => {
    const [isLoading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [songs, setSongs] = useState([]);
    const [genres, setGenres] = useState([]);
    const [techniques, setTechniques] = useState([]);

    useEffect(() => {
        const loadItems = async () => {
            try {
                const [songsRes, genresRes, techniquesRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/songs`),
                    axios.get(`${API_BASE_URL}/api/genres`),
                    axios.get(`${API_BASE_URL}/api/techniques`)
                ]);
                setSongs(songsRes.data);
                setGenres(genresRes.data);
                setTechniques(techniquesRes.data);
            } catch {
                setLoadError(true);
            } finally {
                setLoading(false);
            }
        };
        loadItems();
    }, []);

    const [search, setSearch] = useState(emptySearch);

    const [showAddSongModal, setShowAddSongModal] = useState(false);
    const [selectedTechniques, setSelectedTechniques] = useState([]);
    const [addedSongImgSrc, setAddedSongImgSrc] = useState('');
    const previewImg = e => setAddedSongImgSrc(e.target.files[0] ? URL.createObjectURL(e.target.files[0]) : '');
    const toggleShowAddSongModal = () => {
        setShowAddSongModal(!showAddSongModal);
        setSelectedTechniques([]);
        setAddedSongImgSrc('');
    };

    const addSong = song => setSongs(current => [song, ...current]);
    const updateSong = updatedSong => setSongs(current => current.map(song => song._id === updatedSong._id ? updatedSong : song));
    const deleteSong = deletedSongId => setSongs(current => current.filter(song => song._id !== deletedSongId));

    const filterOptions = {
        Technique: techniques,
        Genre: genres,
        Artist: [...new Set(songs.map(s => s.artist))].sort(),
    };

    return (
        <section>
            <SearchSection search={search} onSearchChange={setSearch} scopes={SCOPES} filterOptions={filterOptions}
                placeholder='Search songs by name, artist, technique, or genre'
                adding='Song' onAdd={toggleShowAddSongModal} />
            <MainBody isLoading={isLoading} loadError={loadError} songs={songs} genres={genres} search={search}
                updateSong={updateSong} deleteSong={deleteSong} />
            {showAddSongModal &&
                <AddItemModal closeModal={toggleShowAddSongModal} endpoint='songs' addItem={addSong} submitLabel='Add Song'>
                    <p>
                        <label className="form-field" htmlFor="title">Song Title:</label>
                        <input id='title' className="form-field" type="text" name="title" placeholder="song title" required />
                    </p>
                    <p>
                        <label className="form-field" htmlFor="artist">Artist:</label>
                        <input id='artist' className="form-field" type="text" name="artist" placeholder="artist" required />
                    </p>
                    <p>
                        <label className="form-field" htmlFor="genre">Genre:</label>
                        <select id='genre' name='genre' required defaultValue=''>
                            <option value='' disabled>Choose a genre</option>
                            {genres.map(genre => <option key={genre} value={genre}>{genre}</option>)}
                        </select>
                    </p>
                    <TechniquePicker techniques={techniques} selected={selectedTechniques} onChange={setSelectedTechniques} />
                    <p>
                        <label className="form-field" htmlFor="link">Youtube Link:</label>
                        <input id='link' className="form-field" type="text" name="link" placeholder="youtube link" required />
                    </p>
                    <p>
                        <label className="form-field" htmlFor="img">Image:</label>
                        {addedSongImgSrc && <img style={{ marginBottom: '5px' }} src={addedSongImgSrc} alt='preview of the uploaded cover' />}
                        <input id='img' className="form-field body-txt-font txt-cream" type="file" accept="image/png, image/jpeg, image/webp, image/gif"
                            name="img" onChange={previewImg} required />
                    </p>
                </AddItemModal>}
        </section>
    );
}

export default SongLibrary;
