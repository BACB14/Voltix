import Phaser from 'phaser';
import { generateGameTextures } from '../graphics/Textures.js';
import { LEVELS } from '../levels/levels.js';
import { sfx } from '../audio/SoundFX.js';
import { effects, records, setReduced } from '../ui/preferences.js';
import { formatTime, icon, mount, onKey, soundButton } from '../ui/interface.js';
import wordmark from '../ui/wordmark.svg';
import '../ui/menu.css';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    preload() {
        if (!this.textures.exists('sectors')) this.load.image('sectors', './assets/sectors.webp');
        if (!this.textures.exists('player_sprite')) {
            this.load.spritesheet('player_sprite', './assets/player.png', { frameWidth: 235, frameHeight: 181 });
        }
    }

    create() {
        generateGameTextures(this);
        sfx.startMusic();
        this.starting = false;
        this.screen = mount(this, 'title-screen', `
            <div class="rain"></div>
            <button class="sound-control"></button>
            <main>
                <h1><img src="${wordmark}" alt="Voltix"></h1>
                <div class="subtitle">Fuga de la fábrica</div>
                <nav aria-label="Menú principal"></nav>
            </main>
            <div class="records">
                <div>${icon('trophy')}<span>Mejor puntaje<b>${records.score || '—'}</b></span></div>
                <div>${icon('clock')}<span>Mejor tiempo<b>${records.time ? formatTime(records.time) : '—'}</b></span></div>
            </div>
        `);
        this.nav = this.screen.querySelector('nav');
        const toggleSound = soundButton(this.screen.querySelector('.sound-control'));
        this.screen.addEventListener('pointerdown', () => sfx.startMusic(), { once: true });
        this.home();

        onKey(this, event => {
            if (this.starting) return;
            sfx.startMusic();
            const buttons = [...this.nav.querySelectorAll('button')];
            const index = buttons.indexOf(document.activeElement);
            if (event.key.toLowerCase() === 'm') toggleSound();
            if (event.key === 'Escape' && this.page !== 'home') this.home(this.page);
            if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
                event.preventDefault();
                const step = event.key === 'ArrowDown' ? 1 : -1;
                buttons[(index + step + buttons.length) % buttons.length].focus();
            }
            if (['Enter', ' '].includes(event.key)) {
                event.preventDefault();
                (this.screen.querySelector('button:focus') || buttons[0]).click();
            }
        });
    }

    home(focus = 'campaign') {
        this.page = 'home';
        this.screen.classList.remove('subpage');
        this.nav.innerHTML = `
            <button class="action primary" id="campaign">${icon('play')}Iniciar fuga <kbd>Enter</kbd></button>
            <button class="action" id="practice">${icon('grid')}Practicar sector</button>
            <button class="action" id="settings">${icon('sliders')}Controles y ajustes</button>`;
        this.nav.querySelector('#campaign').onclick = () => this.start(0, true);
        this.nav.querySelector('#practice').onclick = () => this.practice();
        this.nav.querySelector('#settings').onclick = () => this.settings();
        this.nav.querySelector('#' + focus).focus({ preventScroll: true });
    }

    subpage(page, title, content) {
        this.page = page;
        this.screen.classList.add('subpage');
        this.nav.innerHTML = `<h2>${title}</h2>${content}
            <button class="return">${icon('back')}Volver <kbd>Esc</kbd></button>`;
        this.nav.querySelector('.return').onclick = () => this.home(page);
        this.nav.querySelector('button').focus();
    }

    practice() {
        const choices = [...LEVELS.map(level => level.name.split(': ')[1]), 'Ascenso final'];
        this.subpage('practice', 'Practicar sector', choices.map((name, index) => `
            <button class="action sector">
                <span>${index < LEVELS.length ? '0' + (index + 1) : icon('bolt')}</span>
                ${name} ${icon('play')}
            </button>`).join('') + '<p>Sin récords de campaña</p>');
        this.nav.querySelectorAll('.sector').forEach((button, index) => {
            button.onclick = () => this.start(index, false);
        });
    }

    settings() {
        this.subpage('settings', 'Controles y ajustes', `
            <dl>
                <div><dt>Moverse</dt><dd>← →</dd></div>
                <div><dt>Doble salto</dt><dd>↑ o Espacio</dd></div>
                <div><dt>Dash</dt><dd>Shift</dd></div>
                <div><dt>Pausa / Sonido</dt><dd>P o Esc / M</dd></div>
                <div><dt>Reiniciar sector</dt><dd>R</dd></div>
            </dl>
            <div class="volume">Música
                <button aria-label="Bajar música">−</button>
                <output></output>
                <button aria-label="Subir música">+</button>
            </div>
            <button class="effects">Reducir efectos <span></span></button>`);
        const volume = this.nav.querySelector('output');
        const toggle = this.nav.querySelector('.effects');
        const refresh = () => {
            volume.textContent = Math.round(sfx.musicVolume * 100) + '%';
            toggle.setAttribute('aria-pressed', effects.reduced);
            toggle.querySelector('span').textContent = effects.reduced ? 'Sí' : 'No';
        };
        this.nav.querySelectorAll('.volume button').forEach((button, i) => {
            button.onclick = () => {
                sfx.adjustMusicVolume(i ? 0.1 : -0.1);
                refresh();
            };
        });
        toggle.onclick = () => {
            setReduced(!effects.reduced);
            refresh();
        };
        refresh();
    }

    start(levelIndex, fullCampaign) {
        if (this.starting) return;
        this.starting = true;
        const target = levelIndex === LEVELS.length ? 'BossScene' : 'GameScene';
        this.scene.start(fullCampaign ? 'IntroScene' : target, { levelIndex, fullCampaign });
    }
}
