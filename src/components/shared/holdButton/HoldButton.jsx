import { useEffect, useRef } from 'react';

const FIRST_REPEAT_MS = 400; // pause after the first step before repeating starts
const START_INTERVAL_MS = 180;
const MIN_INTERVAL_MS = 25;
const SPEED_UP = 0.88; // each repeat comes a little sooner than the last

// A button that calls onStep once when pressed and keeps calling it while held,
// faster the longer it is held. Keyboard presses (Enter/Space) step once.
const HoldButton = ({ onStep, disabled, children, ...props }) => {
    const timer = useRef(null);
    // the latest onStep, so repeats always work from the current value
    const stepRef = useRef(onStep);
    stepRef.current = onStep;
    const disabledRef = useRef(disabled);
    disabledRef.current = disabled;

    const stop = () => {
        clearTimeout(timer.current);
        timer.current = null;
    };

    const repeat = interval => {
        timer.current = setTimeout(() => {
            if (disabledRef.current) return stop();
            stepRef.current();
            repeat(Math.max(MIN_INTERVAL_MS, interval * SPEED_UP));
        }, interval);
    };

    const start = e => {
        if (disabled || e.button !== 0) return;
        e.preventDefault(); // no text selection or focus jump while holding
        stop();
        stepRef.current();
        timer.current = setTimeout(() => repeat(START_INTERVAL_MS), FIRST_REPEAT_MS - START_INTERVAL_MS);
    };

    // stop wherever the pointer is released, and when the button goes away
    useEffect(() => {
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
        window.addEventListener('blur', stop);
        return () => {
            stop();
            window.removeEventListener('pointerup', stop);
            window.removeEventListener('pointercancel', stop);
            window.removeEventListener('blur', stop);
        };
    }, []);

    useEffect(() => {
        if (disabled) stop();
    }, [disabled]);

    return (
        <button type='button' {...props} disabled={disabled}
            onPointerDown={start}
            onContextMenu={e => e.preventDefault()}
            // pointer presses already stepped in onPointerDown; detail is 0 for keyboard clicks
            onClick={e => { if (e.detail === 0) onStep(); }}>
            {children}
        </button>
    );
};

export default HoldButton;
