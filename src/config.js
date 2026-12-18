const LIVE_API = 'https://harmonia-gutiars-backened.onrender.com';

// To use a local backend, start the app with REACT_APP_API_URL=http://localhost:3002
export const API_BASE_URL = process.env.REACT_APP_API_URL || LIVE_API;

// Images are stored as paths on the API ('images/...', 'api/images/<id>').
// Full URLs and local previews (blob:, data:) are used as they are.
export const imageUrl = path => {
    if (!path) return '';
    if (/^(https?:|blob:|data:)/.test(path)) return path;
    return `${API_BASE_URL}/${path}`;
};
