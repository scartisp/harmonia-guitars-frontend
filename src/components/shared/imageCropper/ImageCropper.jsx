import './ImageCropper.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { MAX_ZOOM, clampCrop, cropToBlob, fitZoom, imagePlacement, initialCrop } from '../../../utils/cropImage';

// Holds the picked image and its crop for a form. getFile() returns the cropped JPEG.
export const useImageCrop = () => {
    const [src, setSrc] = useState(null);
    const [crop, setCrop] = useState(null);

    const pick = useCallback(file => {
        setSrc(file ? URL.createObjectURL(file) : null);
        setCrop(null);
    }, []);

    // free the previous picture's memory when a new one is picked or the form closes
    useEffect(() => () => src && URL.revokeObjectURL(src), [src]);

    const getFile = useCallback(async () => {
        if (!src || !crop) return null;
        return new File([await cropToBlob(src, crop)], 'cover.jpg', { type: 'image/jpeg' });
    }, [src, crop]);

    return { src, crop, setCrop, pick, getFile };
};

// Drag to move, scroll or use the slider to zoom. Shown in the exact shape of the cards.
const ImageCropper = ({ src, crop, onChange }) => {
    const frame = useRef(null);
    const drag = useRef(null);
    const [frameWidth, setFrameWidth] = useState(0);

    // follow the frame's size, so the preview stays right when the layout changes
    useEffect(() => {
        const el = frame.current;
        const observer = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const update = changes => onChange(clampCrop({ ...crop, ...changes }));

    const onLoad = e => {
        if (!crop) onChange(initialCrop(e.target.naturalWidth, e.target.naturalHeight));
    };

    const onPointerDown = e => {
        if (!crop) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, cx: crop.cx, cy: crop.cy };
    };
    const onPointerMove = e => {
        if (!drag.current || !crop) return;
        const scale = imagePlacement(crop, frameWidth).scale;
        update({
            cx: drag.current.cx - (e.clientX - drag.current.x) / scale,
            cy: drag.current.cy - (e.clientY - drag.current.y) / scale,
        });
    };
    const endDrag = () => { drag.current = null; };

    // the wheel zooms the image instead of scrolling the page (needs a non-passive listener)
    const latest = useRef(null);
    latest.current = { crop, update };
    useEffect(() => {
        const el = frame.current;
        const onWheel = e => {
            const { crop: current, update: apply } = latest.current;
            if (!current) return;
            e.preventDefault();
            apply({ z: current.z * Math.exp(-e.deltaY * 0.0015) });
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, []);

    const place = crop && frameWidth ? imagePlacement(crop, frameWidth) : null;
    const minZoom = crop ? fitZoom(crop.w, crop.h) : 1;

    return (
        <div className='image-cropper flex flex-column gap-8px'>
            <div ref={frame} className='image-cropper-frame relative'
                onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
                <img src={src} alt='' aria-hidden='true' className='image-cropper-backdrop' draggable={false} />
                <img src={src} alt='cover being cropped' className='image-cropper-image absolute' draggable={false} onLoad={onLoad}
                    style={place ? { left: place.left, top: place.top, width: place.width, height: place.height } : { visibility: 'hidden' }} />
            </div>
            {crop && <>
                <div className='image-cropper-zoom flex align-items-center gap-8px'>
                    <ZoomOut size={16} color='var(--brand-cream)' aria-hidden='true' />
                    {/* step 'any' and a rounded-down min: the slider sits inside forms, and a value that
                        misses the step grid by a rounding error would stop the form from being sent */}
                    <input type='range' aria-label='zoom' min={Math.floor(minZoom * 1000) / 1000} max={MAX_ZOOM} step='any' value={crop.z}
                        onChange={e => update({ z: Number(e.target.value) })} />
                    <ZoomIn size={16} color='var(--brand-cream)' aria-hidden='true' />
                </div>
                <div className='flex wrap align-items-center gap-8px'>
                    <button type='button' className='image-cropper-btn pointer' onClick={() => update({ z: minZoom })}>show whole image</button>
                    <button type='button' className='image-cropper-btn pointer' onClick={() => onChange(initialCrop(crop.w, crop.h))}>fill frame</button>
                    <span className='body-txt-font font-12px txt-cream'>drag to move · scroll or slide to zoom</span>
                </div>
            </>}
        </div>
    );
};

export default ImageCropper;
