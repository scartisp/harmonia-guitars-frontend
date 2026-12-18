import { API_BASE_URL, imageUrl } from "../../../../config";
import getYoutubeId from "../../../../utils/getYoutubeId";
import { compressFormImage } from "../../../../utils/compressImage";
import TechniquePicker from "../../techniquePicker/TechniquePicker";

import { useState, useEffect } from "react";
import axios from 'axios';

const SongEditDialog = ({ song, updateSong, closeDialog }) => {
    const [isLoading, setLoading] = useState(true);
    const [genres, setGenres] = useState([]);
    const [techniques, setTechniques] = useState([]);
    useEffect(() => {
        const loadItems = async () => {
            try {
                const [genresRes, techniquesRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/genres`),
                    axios.get(`${API_BASE_URL}/api/techniques`)
                ]);
                setGenres(genresRes.data);
                setTechniques(techniquesRes.data);
            } finally {
                setLoading(false);
            }
        };
        loadItems();
    }, []);

    const [selectedTechniques, setSelectedTechniques] = useState(song.techniques);
    const [imgSrc, setImgSrc] = useState(imageUrl(song.img));
    const previewImg = e => setImgSrc(e.target.files[0] ? URL.createObjectURL(e.target.files[0]) : imageUrl(song.img));

    const [result, setResult] = useState('');
    const [sending, setSending] = useState(false);
    const editItem = async e => {
        e.preventDefault();
        const formData = new FormData(e.target);

        // only send what changed
        if (formData.get('title') === song.title) formData.delete('title');
        if (formData.get('artist') === song.artist) formData.delete('artist');
        if (formData.get('genre') === song.genre) formData.delete('genre');
        const techniquesChanged = JSON.stringify(selectedTechniques) !== JSON.stringify(song.techniques);
        if (!techniquesChanged) formData.delete('techniques');
        else if (selectedTechniques.length === 0) formData.append('techniques', '');
        if (formData.get('link') === '') formData.delete('link');
        if (formData.get('img').size === 0) formData.delete('img');

        if (formData.has('link') && !getYoutubeId(formData.get('link'))) {
            setResult('Please enter a valid YouTube link');
            return;
        }
        if ([...formData.keys()].length === 0) {
            setResult('Nothing changed');
            return;
        }

        setSending(true);
        setResult('updating...');
        try {
            await compressFormImage(formData);
            const response = await fetch(`${API_BASE_URL}/api/songs/${song._id}`, { method: 'PATCH', body: formData });
            if (!response.ok) {
                setResult(`Could not update the song: ${await response.text()}`);
                return;
            }
            updateSong(await response.json());
            setResult('Song updated!');
            setTimeout(closeDialog, 700);
        } catch {
            setResult('Could not reach the server, please try again');
        } finally {
            setSending(false);
        }
    };

    if (isLoading) return <p className="body-txt-font txt-cream font-18px">loading...</p>;

    return (
        <form id="item-form" onSubmit={editItem}>
            <p>
                <label className="form-field" htmlFor="title">Song Title:</label>
                <input id="title" className="form-field" type="text" name="title" defaultValue={song.title} required />
            </p>
            <p>
                <label className="form-field" htmlFor="artist">Artist:</label>
                <input id="artist" className="form-field" type="text" name="artist" defaultValue={song.artist} required />
            </p>
            <p>
                <label className="form-field" htmlFor="genre">Genre:</label>
                <select id='genre' name='genre' defaultValue={song.genre}>
                    {genres.map(genre => <option key={genre} value={genre}>{genre}</option>)}
                </select>
            </p>
            <TechniquePicker techniques={techniques} selected={selectedTechniques} onChange={setSelectedTechniques} />
            <p>
                <label className="form-field" htmlFor="link">Youtube Link:</label>
                <input id='link' className="form-field" type="text" name="link"
                    placeholder={song.videoId ? "leave empty to keep the current video" : "youtube link"} />
            </p>
            <p>
                <label className="form-field" htmlFor="img">Image:</label>
                <img style={{ marginBottom: '8px' }} src={imgSrc} alt={`${song.title} cover`} />
                <input id='img' className="form-field body-txt-font txt-cream" type="file" accept="image/png, image/jpeg, image/webp, image/gif"
                    name="img" onChange={previewImg} />
            </p>
            <p><button className='form-field form-send-button pointer' type='submit' disabled={sending}>Update Song</button></p>
            <p id='form-result' className='form-field' aria-live='polite'>{result}</p>
        </form>
    );
};

export default SongEditDialog;
