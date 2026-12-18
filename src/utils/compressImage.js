// Images are stored in the database, so shrink them before uploading:
// at most 1200px on the longest side, saved as JPEG.
const MAX_SIDE = 1200;
const QUALITY = 0.85;

const loadImage = file => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
    };
    img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('could not read the image'));
    };
    img.src = url;
});

// Returns a JPEG Blob. GIFs are returned untouched so they keep their animation.
export const compressImage = async file => {
    if (file.type === 'image/gif') return file;
    const img = await loadImage(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    // JPEG has no transparency: put transparent images on the brand background
    ctx.fillStyle = '#1F2545';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', QUALITY));
    // keep the original if compressing somehow made it bigger
    return blob && blob.size < file.size ? blob : file;
};

// Replaces the 'img' file in a FormData with a compressed copy, if there is one
export const compressFormImage = async formData => {
    const file = formData.get('img');
    if (!(file instanceof File) || file.size === 0) return;
    const compressed = await compressImage(file);
    if (compressed !== file) formData.set('img', compressed, file.name.replace(/\.\w+$/, '') + '.jpg');
};

export const blobToDataUrl = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
});

export const dataUrlToBlob = async dataUrl => (await fetch(dataUrl)).blob();
