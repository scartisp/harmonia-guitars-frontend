import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

// Loads the song and technique libraries used to build and display schedules.
// techniqueInfo maps a technique name to { types, genres, difficulty }.
export const useLibraryData = () => {
    const [data, setData] = useState({ songs: [], techniques: [], techniqueInfo: {}, loaded: false, error: false });

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            axios.get(`${API_BASE_URL}/api/songs`),
            axios.get(`${API_BASE_URL}/api/techniques/library`),
        ]).then(([songsRes, libraryRes]) => {
            if (cancelled) return;
            const techniques = libraryRes.data.techniques;
            setData({
                songs: songsRes.data,
                techniques,
                techniqueInfo: Object.fromEntries(techniques.map(t => [t.name, t])),
                loaded: true,
                error: false,
            });
        }).catch(() => !cancelled && setData(d => ({ ...d, loaded: true, error: true })));
        return () => { cancelled = true; };
    }, []);

    return data;
};
