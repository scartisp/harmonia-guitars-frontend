import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import SearchSection from "../../components/shared/searchSection/SearchSection";
import MainBody from "../../components/scheduleLibrary/mainBody/MainBody";
import { API_BASE_URL } from '../../config';
import { emptySearch } from '../../utils/search';
import { LEVELS, scheduleSongs } from '../../utils/schedule';

const SCOPES = ['All', 'Schedule name', 'Techniques', 'Songs', 'Genres'];

const ScheduleLibrary = () => {
    const navigate = useNavigate();
    const [schedules, setSchedules] = useState([]);
    const [genres, setGenres] = useState([]);
    const [techniques, setTechniques] = useState([]);
    const [status, setStatus] = useState('loading');
    const [search, setSearch] = useState(emptySearch);

    useEffect(() => {
        const load = async () => {
            try {
                const [schedulesRes, genresRes, techniquesRes] = await Promise.all([
                    axios.get(`${API_BASE_URL}/api/schedules`),
                    axios.get(`${API_BASE_URL}/api/genres`),
                    axios.get(`${API_BASE_URL}/api/techniques`),
                ]);
                setSchedules(schedulesRes.data);
                setGenres(genresRes.data);
                setTechniques(techniquesRes.data);
                setStatus('ready');
            } catch {
                setStatus('error');
            }
        };
        load();
    }, []);

    const filterOptions = {
        Technique: techniques,
        Song: [...new Set(schedules.flatMap(scheduleSongs))].sort(),
        Genre: genres,
        Level: LEVELS,
    };

    return (
        <section>
            <SearchSection search={search} onSearchChange={setSearch} scopes={SCOPES} filterOptions={filterOptions}
                placeholder='Search schedules by name, technique, song, or genre'
                adding='Schedule' onAdd={() => navigate('/newSchedule?publish=1')} />
            <MainBody status={status} schedules={schedules} genres={genres} search={search} />
        </section>
    );
};

export default ScheduleLibrary;
