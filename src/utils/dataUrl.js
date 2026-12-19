// A new schedule cover is kept in the draft (localStorage) as a data: URL until the
// schedule is published, then turned back into a file to upload.
export const blobToDataUrl = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
});

export const dataUrlToBlob = async dataUrl => (await fetch(dataUrl)).blob();
