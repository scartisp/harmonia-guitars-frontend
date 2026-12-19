import './SongLibrary.css'
import SearchSection from "../../components/shared/searchSection/SearchSection";
import MainBody from "../../components/songLibrary/mainBody/MainBody";
import AddItemModal from "../../components/shared/addItemModal/AddItemModal";
import TechniquePicker from '../../components/songLibrary/techniquePicker/TechniquePicker';
import ImageCropper, { useImageCrop } from '../../components/shared/imageCropper/ImageCropper';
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
    const cover = useImageCrop();
    const toggleShowAddSongModal = () => {
        setShowAddSongModal(!showAddSongModal);
        setSelectedTechniques([]);
        cover.pick(null);
    };
    // send the cropped cover instead of the original file
    const addCroppedCover = async formData => {
        const file = await cover.getFile();
        if (!file) return 'The image is still loading, try again in a moment';
        formData.set('img', file);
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
                <AddItemModal closeModal={toggleShowAddSongModal} endpoint='songs' addItem={addSong} submitLabel='Add Song'
                    prepareFormData={addCroppedCover}>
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
                    <div>
                        <label className="form-field" htmlFor="img">Image:</label>
                        {cover.src && <ImageCropper src={cover.src} crop={cover.crop} onChange={cover.setCrop} />}
                        {/* no name: the cropped image is added to the form when it's sent */}
                        <input id='img' className="form-field body-txt-font txt-cream" type="file" accept="image/png, image/jpeg, image/webp, image/gif"
                            style={{ marginTop: cover.src ? '8px' : 0 }} onChange={e => cover.pick(e.target.files[0])} required />
                    </div>
                </AddItemModal>}
        </section>
    );
}

export default SongLibrary;
