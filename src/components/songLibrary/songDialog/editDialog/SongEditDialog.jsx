import { API_BASE_URL } from "../../../../config";

import { useState, useEffect } from "react";
import axios from 'axios';

const SongEditDialog = props => {
    //load things from server
    const [isLoading, setLoading] = useState(true)
    const toggleLoading = () => setLoading(!isLoading);

    const [genres, setGenres] = useState([]);
    const [techniques, setTechniques] = useState([]);
    useEffect(() => {
        const loadItems = async () => {
            //I don't know if I want to keep everything being loaded at the same time if they're not being
            //displayed at the same place (genres and techniques are only in the modal), but this is fine for now
            const [songsRes, genresRes, techniquesRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/songs`),
                axios.get(`${API_BASE_URL}/api/genres`),
                axios.get(`${API_BASE_URL}/api/techniques`)
            ]);
            setGenres(genresRes.data);
            setTechniques(techniquesRes.data);
            toggleLoading();
        };
        loadItems();
    }, []);

    return (
        <form id="item-form">
            <p>
                <label className="form-field" htmlFor="title">Song Title:</label>
                <input id="title" className="form-field"
                    type="text" name="title" placeholder={props.title}>
                </input>
            </p>
            <p>
                <label className="form-field" htmlFor="artist">Artist:</label>
                <input id="artist" className="form-field"
                    type="text" name="artist" placeholder={props.artist}>
                </input>
            </p>
            <p>
                <label className="form-field" htmlFor="genre">Genre:</label>
                <select id='genre' name='genre' required defaultValue=''>
                    <option value='' disabled>Choose a genre</option>
                    {genres.map(genre => <option key={genre} value={genre}>{genre}</option>)}
                </select>
            </p>
        </form>
    );
};

export default SongEditDialog;