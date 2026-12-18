import { API_BASE_URL } from "../../../../config";
import { useState } from "react";

const DeleteSongDialog = ({ song, deleteSong, closeDialog }) => {
    const [result, setResult] = useState('');
    const [deleting, setDeleting] = useState(false);

    const deleteItem = async () => {
        setDeleting(true);
        setResult('deleting...');
        try {
            const response = await fetch(`${API_BASE_URL}/api/songs/${song._id}`, { method: 'DELETE' });
            if (response.ok) {
                // removing the song from the list also closes this dialog
                deleteSong(song._id);
                return;
            }
            setResult('Could not delete the song');
        } catch {
            setResult('Could not reach the server, please try again');
        }
        setDeleting(false);
    };

    return (
        <div>
            <h3 className="h-font txt-cream font-22px">
                Are you sure you want to delete {song.title}?
            </h3>
            <div className="flex gap-8px jst-slf-center">
                <button type='button' className="dialog-choice-btn body-txt-font txt-indigo-deep font-15px background-orange pointer"
                    disabled={deleting} onClick={deleteItem}>yes</button>
                <button type='button' className="dialog-choice-btn body-txt-font txt-indigo-deep font-15px background-orange pointer"
                    onClick={closeDialog}>no</button>
            </div>
            <p id='form-result' className='form-field' aria-live='polite'>{result}</p>
        </div>
    );
};

export default DeleteSongDialog;
