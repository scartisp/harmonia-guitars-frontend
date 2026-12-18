import { API_BASE_URL } from '../../../config';
import getYoutubeId from '../../../utils/getYoutubeId';
import { compressFormImage } from '../../../utils/compressImage';
import Modal from '../modal/Modal';
import { useState } from 'react';

// Form in a modal that POSTs its fields (multipart) to /api/<endpoint>
const AddItemModal = ({ closeModal, endpoint, addItem, submitLabel = 'Add', children }) => {
    const [result, setResult] = useState('');
    const [sending, setSending] = useState(false);

    const addItemToServer = async e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        if (formData.has('link') && !getYoutubeId(formData.get('link'))) {
            setResult('Please enter a valid YouTube link');
            return;
        }
        setSending(true);
        setResult('Sending...');
        try {
            await compressFormImage(formData);
            const response = await fetch(`${API_BASE_URL}/api/${endpoint}`, { method: 'POST', body: formData });
            if (!response.ok) {
                setResult(`Could not add it: ${await response.text()}`);
                return;
            }
            addItem(await response.json());
            setResult('Added!');
            setTimeout(closeModal, 700);
        } catch {
            setResult('Could not reach the server, please try again');
        } finally {
            setSending(false);
        }
    };

    return (
        <Modal onClose={closeModal}>
            <form id='item-form' onSubmit={addItemToServer}>
                {children}
                <p><button className='form-field form-send-button pointer' type='submit' disabled={sending}>{submitLabel}</button></p>
                <p id='form-result' className='form-field' aria-live='polite'>{result}</p>
            </form>
        </Modal>
    );
};

export default AddItemModal
