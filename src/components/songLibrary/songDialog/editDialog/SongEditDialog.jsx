import { API_BASE_URL } from "../../../../config";
import getYoutubeId from "../../../../utils/getYoutubeId";

import { X } from "lucide-react";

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
            const [genresRes, techniquesRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/genres`),
                axios.get(`${API_BASE_URL}/api/techniques`)
            ]);
            setGenres(genresRes.data);
            setTechniques(techniquesRes.data);
            toggleLoading();
        };
        loadItems();
    }, []);

    //add technique to the list of selected techniques
    const [selectedTechniques, setSelectedTechniques] = useState(props.techniques);
    const addSelectedTechnique = technique => setSelectedTechniques([...selectedTechniques, technique]);
    const removeSelectedTechnique = technique => setSelectedTechniques(selectedTechniques.filter(t => t !== technique))

    //addimage
    const [addedSongImgSrc, addImage] = useState(props.image);
    const uploadImg = e => addImage(URL.createObjectURL(e.target.files[0]));

    //make patch request
    const [result, setResult] = useState('');
    const editItem = async (e) => {
        e.preventDefault();
        setResult('updating...');
        const formData = new FormData(e.target);

        //drop fields that match original song
        if (formData.get('title') === props.title) formData.delete('title');
        if (formData.get('artist') === props.artist) formData.delete('artist');
        if (formData.get('genre') === props.genre) formData.delete('genre');
        const techniquesChanged = JSON.stringify(selectedTechniques) !== JSON.stringify(props.techniques);
        if (!techniquesChanged) formData.delete('techniques');
        else if (selectedTechniques.length === 0) formData.append('techniques', '');
        if (formData.get('link') === '') formData.delete('link');
        if (formData.get('img').size === 0) formData.delete('img');
        //validate link
        if (formData.has('link') && !getYoutubeId(formData.get('link'))) {
            setResult('Please enter a valid YouTube link');
            return;
        }

        const response = await fetch(`${API_BASE_URL}/api/songs/${props.id}`,
            {
                'method': 'PATCH',
                'body': formData
            }
        );
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (response.status === 200) {
            const updatedSong = await response.json()
            props.updateSong(updatedSong);
            setResult('song updated');
            await new Promise(resolve => setTimeout(resolve, 1000));
            props.closeDialog();
        } else {
            setResult('error adding item');
        }
    }

    if (isLoading) return (
        <p className="body-txt-font txt-cream font-18px">
            loading....
        </p>
    );

    return (
        <form id="item-form" onSubmit={editItem}>
            <p>
                <label className="form-field" htmlFor="title">Song Title:</label>
                <input id="title" className="form-field"
                    type="text" name="title" placeholder={props.title} defaultValue={props.title}>
                </input>
            </p>
            <p>
                <label className="form-field" htmlFor="artist">Artist:</label>
                <input id="artist" className="form-field"
                    type="text" name="artist" placeholder={props.artist} defaultValue={props.artist}>
                </input>
            </p>
            <p>
                <label className="form-field" htmlFor="genre">Genre:</label>
                <select id='genre' name='genre' placeholder={props.genre} defaultValue={props.genre}>
                    {genres.map(genre => <option key={genre} value={genre}>{genre}</option>)}
                </select>
            </p>
            <div>
                <label className="form-field" htmlFor="techniques">Select up to 5 techniques:</label>
                <select style={{ marginBottom: '5px' }} id='techniques' value='' disabled={selectedTechniques.length >= 5}
                    onChange={e => addSelectedTechnique(e.target.value)}>
                    <option value='' disabled>choose a technique</option>
                    {techniques.map(technique => selectedTechniques.includes(technique) ? null :
                        <option key={technique} value={technique}>{technique}</option>)}
                </select>
                <div className='flex wrap gap-8px technique-list-div-modal'>
                    {selectedTechniques.map(technique => (
                        <span key={technique} className='flex align-items-center gap-4px'>
                            {technique}
                            <X size={12} className='pointer' onClick={() => removeSelectedTechnique(technique)} />
                            <input type='hidden' name='techniques' value={technique} />
                        </span>
                    ))}
                </div>
            </div>
            <p>
                <label className="form-field" htmlFor="link">Youtube Link:</label>
                <input id='link' className="form-field" type="text" name="link" placeholder="youtube link" />
            </p>
            <div>
                <p className='flex flex-column margin-0'>
                    <label className="form-field" htmlFor="img">Image:</label>
                    <img style={{ marginBottom: '8px' }} src={addedSongImgSrc} />
                    <input className="form-field body-txt-font txt-cream" type="file" accept="image/*" name="img"
                        placeholder="add image" onChange={uploadImg} />
                </p>
            </div>
            <p><button className='form-field form-send-button pointer' type='submit'>update Song</button></p>
            <p id='form-result' className='form-field' >{result}</p>
        </form>
    );
};

export default SongEditDialog;