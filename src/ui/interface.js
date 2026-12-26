import { sfx } from '../audio/SoundFX.js';

const paths = {
    play: '<path d="M5 3 21 12 5 21Z" fill="currentColor"/>',
    grid: '<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
    sliders: '<path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
    sound: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    muted: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 13l3-4M10 2h4m-2 0v3m6 2 2-2"/>',
    trophy: '<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10"/>',
    pause: '<path stroke-width="5" d="M7 4v16M17 4v16"/>',
    bolt: '<path d="M14 1 3 14h8l-2 9 12-14h-8Z" fill="currentColor" stroke="none"/>',
    heart: '<path fill="currentColor" stroke="none" d="M12 22 2 12V5l3-3h4l3 3 3-3h4l3 3v7Z"/>',
    dash: '<path stroke-width="3" d="m3 5 7 7-7 7m10-14 7 7-7 7"/>',
    back: '<path d="M21 12H3m8-8-8 8 8 8"/>',
    jump: '<path stroke-width="3" d="M12 22V3m-9 9 9-9 9 9"/>',
    retry: '<path d="M4 12a8 8 0 1 0 2-6L3 9m0-6v6h6"/>'
};

export function icon(name) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${paths[name]}</svg>`;
}

export function formatTime(seconds) {
    const tenths = Math.floor(seconds * 10);
    const minutes = String(Math.floor(tenths / 600)).padStart(2, '0');
    return `${minutes}:${String(Math.floor(tenths / 10) % 60).padStart(2, '0')}.${tenths % 10}`;
}

export function mount(scene, className, markup) {
    const element = document.createElement('div');
    element.className = className;
    element.innerHTML = markup;
    document.body.append(element);
    scene.events.once('shutdown', () => element.remove());
    return element;
}

export function onKey(scene, listener) {
    const handler = event => {
        if (!event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey) listener(event);
    };
    window.addEventListener('keydown', handler);
    scene.events.once('shutdown', () => window.removeEventListener('keydown', handler));
}

export function soundButton(button) {
    function refresh() {
        const label = sfx.muted ? 'Activar sonido (M)' : 'Silenciar (M)';
        button.setAttribute('aria-label', label);
        button.title = label;
        button.innerHTML = icon(sfx.muted ? 'muted' : 'sound');
    }
    function toggle() {
        sfx.toggleMute();
        refresh();
    }
    button.onclick = toggle;
    refresh();
    return toggle;
}
