import FilterSection from "../../components/techniqueLibrary/filterSection/FilterSection";
import MainBody from "../../components/techniqueLibrary/mainBody/MainBody";
import { API_BASE_URL } from '../../config';
import { useEffect, useState } from 'react';
import axios from 'axios';

export const emptyTechniqueFilters = { difficulty: [], genres: [], types: [] };

const TechniqueLibrary = () => {
    const [library, setLibrary] = useState({ types: [], techniques: [] });
    const [genres, setGenres] = useState([]);
    const [status, setStatus] = useState('loading');
    const [filters, setFilters] = useState(emptyTechniqueFilters);

    useEffect(() => {
        const load = async () => {
            try {
                const [libraryRes, genresRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/techniques/library`),
                    axios.get(`${API_BASE_URL}/api/genres`),
                ]);
                setLibrary(libraryRes.data);
                setGenres(genresRes.data);
                setStatus('ready');
            } catch {
                setStatus('error');
            }
        };
        load();
    }, []);

    return (
        <section>
            <FilterSection genres={genres} types={library.types} filters={filters} onChange={setFilters} />
            <MainBody status={status} library={library} filters={filters} onClearFilters={() => setFilters(emptyTechniqueFilters)} />
        </section>
    );
};

export default TechniqueLibrary
