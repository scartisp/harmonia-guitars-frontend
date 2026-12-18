import './SongDialogue.css';
import { useState } from "react";

import Modal from '../../shared/modal/Modal';
import SongDetailsDialog from "./detailsDialog/SongDetailsDialog";
import SongEditDialog from "./editDialog/SongEditDialog";
import DeleteSongDialog from "./deleteDialog/DeleteSongDialog";

const SongDialog = ({ song, closeDialog, updateSong, deleteSong }) => {
    const [showContent, setShowContent] = useState('details');

    return (
        <Modal onClose={closeDialog}>
            {showContent === 'details' &&
                <SongDetailsDialog song={song} updateSong={updateSong}
                    showEdit={() => setShowContent('edit')} showDelete={() => setShowContent('delete')} />}
            {showContent === 'edit' &&
                <SongEditDialog song={song} updateSong={updateSong} closeDialog={closeDialog} />}
            {showContent === 'delete' &&
                <DeleteSongDialog song={song} deleteSong={deleteSong} closeDialog={closeDialog} />}
        </Modal>
    );
};

export default SongDialog;
