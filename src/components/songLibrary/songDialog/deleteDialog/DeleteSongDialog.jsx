import { API_BASE_URL } from "../../../../config";

import { useState } from "react";


const DeleteSongDialog = props => {

    const [result, setResult] = useState('');

    const deleteItem = async () => {
        setResult('deleting...');

        const response = await fetch(`${API_BASE_URL}/api/songs/${props.id}`,
            {
                'method': 'DELETE'
            }
        );

        await new Promise(resolve => setTimeout(resolve, 1000));
        if (response.status === 200) {
            setResult('song deleted');
            props.deleteSong(props.id);
        } else {
            setResult('error adding item');
        }
    }

    return (
        <div>
            <h3 className="h-font txt-cream font-22px">
                Are you sure you want to delete {props.title}?
            </h3>
            <div className="flex gap-8px jst-slf-center">
                <button style={{ padding: '6px', width: '50px' }} className="border-box body-txt-font txt-indigo-deep font-15px
                background-orange border-none border-radious-6px pointer" onClick={deleteItem}>yes</button>
                <button style={{ padding: '6px', width: '50px' }} className="border-box body-txt-font txt-indigo-deep font-15px
                background-orange border-none border-radious-6px pointer"
                    onClick={props.closeDialog}>no</button>
            </div>
            <p id='form-result' className='form-field' >{result}</p>
        </div>
    );
};

export default DeleteSongDialog;