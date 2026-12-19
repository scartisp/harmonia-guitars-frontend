// Cropping images to the shape of the song and schedule cards (300 x 190).
//
// A crop is { w, h, z, cx, cy }: the image's natural size, the zoom and the point of the
// image (in image pixels) that sits at the centre of the frame. z = 1 fills the frame
// exactly ("cover"); smaller values zoom out until the whole image fits, and the empty
// sides are filled with a blurred copy of the image.
export const CROP_ASPECT = 300 / 190;
export const OUTPUT_WIDTH = 1200;
export const OUTPUT_HEIGHT = Math.round(OUTPUT_WIDTH / CROP_ASPECT); // 760
export const MAX_ZOOM = 4;
// the crop is the only encoding an uploaded cover gets, and is uploaded as-is
export const JPEG_QUALITY = 0.85;

// scale (frame widths per image pixel) at which the image just covers the frame
const coverScale = (w, h) => Math.max(1 / w, 1 / CROP_ASPECT / h);
// zoom at which the whole image just fits inside the frame
export const fitZoom = (w, h) => Math.min(1 / w, 1 / CROP_ASPECT / h) / coverScale(w, h);

// scale in frame widths per image pixel
export const cropScale = crop => coverScale(crop.w, crop.h) * crop.z;

// keeps the zoom in range and the frame on the image; a side smaller than the frame stays centred
export const clampCrop = crop => {
    const z = Math.min(MAX_ZOOM, Math.max(fitZoom(crop.w, crop.h), crop.z));
    const scale = coverScale(crop.w, crop.h) * z;
    const halfWidth = 0.5 / scale;
    const halfHeight = 0.5 / CROP_ASPECT / scale;
    const clampAxis = (c, size, half) => (size <= 2 * half ? size / 2 : Math.min(size - half, Math.max(half, c)));
    return { ...crop, z, cx: clampAxis(crop.cx, crop.w, halfWidth), cy: clampAxis(crop.cy, crop.h, halfHeight) };
};

export const initialCrop = (w, h) => ({ w, h, z: 1, cx: w / 2, cy: h / 2 });

// where the image sits inside a frame of the given pixel size
export const imagePlacement = (crop, frameWidth) => {
    const scale = cropScale(crop) * frameWidth;
    const frameHeight = frameWidth / CROP_ASPECT;
    return {
        left: frameWidth / 2 - crop.cx * scale,
        top: frameHeight / 2 - crop.cy * scale,
        width: crop.w * scale,
        height: crop.h * scale,
        scale,
    };
};

const loadImage = src => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('could not read the image'));
    img.src = src;
});

// Draws the crop at OUTPUT_WIDTH x OUTPUT_HEIGHT and returns it as a JPEG Blob
export const cropToBlob = async (src, crop) => {
    const img = await loadImage(src);
    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_WIDTH;
    canvas.height = OUTPUT_HEIGHT;
    const ctx = canvas.getContext('2d');

    // background for zoomed-out images: the image itself, filling the frame, blurred and darkened
    const cover = imagePlacement({ ...crop, z: 1, cx: crop.w / 2, cy: crop.h / 2 }, OUTPUT_WIDTH);
    ctx.fillStyle = '#1F2545';
    ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);
    ctx.filter = 'blur(28px) brightness(0.55)';
    ctx.drawImage(img, cover.left - 40, cover.top - 40, cover.width + 80, cover.height + 80);
    ctx.filter = 'none';

    const place = imagePlacement(crop, OUTPUT_WIDTH);
    ctx.drawImage(img, place.left, place.top, place.width, place.height);

    return new Promise((resolve, reject) =>
        canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('could not crop the image'))), 'image/jpeg', JPEG_QUALITY));
};
