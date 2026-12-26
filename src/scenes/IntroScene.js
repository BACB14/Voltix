import Phaser from 'phaser';
import { icon, mount, onKey, soundButton } from '../ui/interface.js';
import comic from './intro-comic.html?raw';
import './intro-comic.css';

export class IntroScene extends Phaser.Scene {
    constructor() {
        super('IntroScene');
    }

    create(campaign) {
        const overlay = mount(this, 'intro-comic', `
            <header>
                <span>${icon('bolt')}El despertar</span>
                <button class="comic-sound"></button>
                <button class="comic-skip">Omitir <kbd>Esc</kbd></button>
            </header>
            <div class="comic-stage" tabindex="0" aria-label="Cómic de Voltix">${comic}</div>
            <footer>
                <button class="comic-back" aria-label="Viñeta anterior">${icon('back')}</button>
                <button class="comic-pause"></button>
                <div class="comic-progress" aria-label="Progreso"></div>
                <button class="comic-next"></button>
            </footer>`);
        const reader = overlay.querySelector('.comic-stage');
        const toggleSound = soundButton(overlay.querySelector('.comic-sound'));
        const panels = [...reader.querySelectorAll('section')];
        const next = overlay.querySelector('.comic-next');
        const back = overlay.querySelector('.comic-back');
        const progress = overlay.querySelector('.comic-progress');
        const pause = overlay.querySelector('.comic-pause');
        const bars = panels.map(() => progress.appendChild(document.createElement('i')));
        const loading = new Map();
        reader.querySelectorAll('article').forEach((article, i) => {
            const image = new Image();
            image.src = new URL(`./assets/comic/${i + 1}.webp`, document.baseURI).href;
            article.style.setProperty('--art', `url("${image.src}")`);
            loading.set(article, image.decode().catch(() => {}));
        });

        let index = 0;
        let paused = false;
        let leaving = false;
        const finish = () => {
            if (leaving) return;
            leaving = true;
            this.scene.start('GameScene', { ...campaign, levelIndex: 0 });
        };
        const togglePause = () => {
            paused = !paused;
            if (this.panelTimer) this.panelTimer.paused = paused;
            pause.innerHTML = icon(paused ? 'play' : 'pause') + (paused ? 'Continuar' : 'Pausa');
        };
        const showPanel = direction => {
            if (index + direction === panels.length) return finish();
            index = Phaser.Math.Clamp(index + direction, 0, panels.length - 1);
            this.panelTimer?.remove();
            this.panelTimer = null;
            const panel = panels[index];
            panels.forEach((item, i) => {
                item.hidden = item !== panel;
                bars[i].style.setProperty('--fill', i < index ? '100%' : '0%');
            });
            reader.style.setProperty('--height', panel.style.getPropertyValue('--height'));
            panel.style.setProperty('--direction', direction);
            back.disabled = index === 0;
            next.textContent = index === panels.length - 1 ? 'Entrar al sector 1 →' : 'Siguiente →';
            this.activeBar = bars[index];
            // El tiempo de lectura empieza al decodificar la ilustración.
            Promise.all([...panel.querySelectorAll('article')].map(article => loading.get(article))).then(() => {
                if (leaving || !overlay.isConnected || panel.hidden || this.panelTimer) return;
                this.panelTimer = this.time.delayedCall(Number(panel.dataset.duration), () => showPanel(1));
                this.panelTimer.paused = paused;
            });
        };
        pause.innerHTML = icon('pause') + 'Pausa';
        pause.onclick = togglePause;
        overlay.querySelector('.comic-skip').onclick = finish;
        back.onclick = () => showPanel(-1);
        next.onclick = reader.onclick = () => showPanel(1);
        this.panelTimer = null;
        showPanel(0);
        reader.focus();

        onKey(this, event => {
            const key = event.key.toLowerCase();
            if (key === 'escape') finish();
            else if (key === 'p') togglePause();
            else if (key === 'm') toggleSound();
            else if (key === 'arrowleft' || key === 'arrowright' ||
                ([' ', 'enter'].includes(key) && event.target.tagName !== 'BUTTON')) {
                event.preventDefault();
                showPanel(key === 'arrowleft' ? -1 : 1);
            }
        });
    }

    update() {
        if (this.panelTimer && !this.panelTimer.paused) {
            this.activeBar.style.setProperty('--fill', this.panelTimer.getProgress() * 100 + '%');
        }
    }
}
