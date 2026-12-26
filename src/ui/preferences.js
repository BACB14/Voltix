// El juego también debe funcionar si el navegador bloquea el almacenamiento.
export function readNumber(key, fallback = 0) {
    try {
        const value = localStorage.getItem('voltix_' + key);
        if (value !== null && Number.isFinite(Number(value))) return Number(value);
    } catch { /* Se usan los valores de esta sesión. */ }
    return fallback;
}

export function saveNumber(key, value) {
    try {
        localStorage.setItem('voltix_' + key, String(value));
    } catch { /* Almacenamiento privado o lleno. */ }
}

export const records = {
    score: readNumber('campaign_best_score'),
    time: readNumber('campaign_best_time')
};

export function recordCampaign(score, time) {
    records.score = Math.max(records.score, score);
    records.time = records.time ? Math.min(records.time, time) : time;
    saveNumber('campaign_best_score', records.score);
    saveNumber('campaign_best_time', records.time);
}

export const effects = {
    reduced: Boolean(readNumber('reduced_fx', matchMedia('(prefers-reduced-motion: reduce)').matches))
};

export function setReduced(value) {
    effects.reduced = value;
    document.documentElement.classList.toggle('reduced', value);
    saveNumber('reduced_fx', Number(value));
}

document.documentElement.classList.toggle('reduced', effects.reduced);
