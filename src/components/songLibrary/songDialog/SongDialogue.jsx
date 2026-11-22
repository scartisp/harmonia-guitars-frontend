import { useState } from "react";

import { Delete, X } from "lucide-react";

import SongDetailsDialog from "./detailsDialog/SongDetailsDialog";
import SongEditDialog from "./editDialog/SongEditDialog";
import DeleteSongDialog from "./deleteDialog/DeleteSongDialog";

const SongDialog = props => {
    const [showContent, setShowContent] = useState('details');
    const showEdit = e => {
        e.preventDefault();
        setShowContent('edit');
    };
    const showDelete = e => {
        e.preventDefault();
        setShowContent('delete');
    };


    return (
        <div className="w3-modal modal" onClick={props.closeDialog}>
            <div
                className="w3-modal-content flex jst-cnt-center body-marginal-padding background-deepest-indigo max-width-500 border-radious-14px" onClick={e => e.stopPropagation()}>
                <div className="w3-container padding-0">
                    <span id="dialog-close"
                        className="w3-button w3-display-topright" onClick={props.closeDialog}>
                        <X color={'var(--brand-cream'} />
                    </span>
                </div>
                {showContent === ('details') ?
                    <SongDetailsDialog
                        title={props.title} image={props.image}
                        artist={props.artist} techniques={props.techniques}
                        ratingCount={props.ratingCount} showEdit={showEdit}
                        showDelete={showDelete}
                    /> : showContent === ('edit') ?
                        <SongEditDialog
                            id={props.id} title={props.title} image={props.image}
                            artist={props.artist} genre={props.genre} techniques={props.techniques}
                            link={props.link} updateSong={props.updateSong}
                            closeDialog={props.closeDialog}
                        /> : <DeleteSongDialog
                                id={props.id}
                                title={props.title}
                                deleteSong={props.deleteSong}
                                closeDialog={props.closeDialog}
                        />
                }
            </div>
        </div>
    )
}

export default SongDialog;