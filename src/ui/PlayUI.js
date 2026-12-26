import { LEVELS } from '../levels/levels.js';
import { sfx } from '../audio/SoundFX.js';
import { formatTime, icon, mount, onKey, soundButton } from './interface.js';
import { recordCampaign, records } from './preferences.js';
import './play.css';

const titles = [...LEVELS.map(level => level.name.split(': ')[1]), 'ASCENSO FINAL'];

// El mismo marco 4:3 sigue a la cámara en los sectores y durante la subida.
export class PlayUI {
    constructor(scene) {
        this.scene = scene;
        const i = scene.levelIndex;
        this.level = LEVELS[i];
        this.label = this.level ? 'Sector 0' + (i + 1) : 'Escape';
        this.title = titles[i];
        this.touch = {};
        this.messages = [];
        this.root = mount(scene, 'play-ui', `
            <header>
                <div class="location"><small>${scene.fullCampaign ? '' : 'Práctica · '}${this.label}</small>${this.title}</div>
                <div class="charge">${icon(this.level ? 'bolt' : 'jump')}
                    <div><span></span><div class="track"><i></i></div></div>
                </div>
                <div class="points"><small>Puntos <b></b></small><span></span><i></i></div>
                <div class="hearts">${icon('heart').repeat(3)}</div>
                <div class="boost"><small>Dash</small><div class="track"><i></i></div></div>
                <time></time>
                <button class="sound"></button>
                <button class="pause" aria-label="Pausa (Esc)">${icon('pause')}</button>
            </header>
            <div class="radio" aria-live="polite"><b></b><span></span></div>
            <div class="touch">
                ${['left','right','dash','jump'].map((name,i) => `<button data-input="${name}" aria-label="${['Izquierda','Derecha','Dash','Saltar'][i]}">${icon(i < 2 ? 'back' : name)}</button>`).join('')}
            </div>
            <div class="curtain" hidden></div>`);
        const find = selector => this.root.querySelector(selector);
        this.clock = find('time');
        this.energy = find('.charge span');
        this.progress = find('.charge i');
        this.points = find('.points span');
        this.combo = find('.points b');
        this.comboBar = find('.points i');
        this.dash = find('.boost i');
        this.hearts = this.root.querySelectorAll('.hearts svg');
        this.radio = find('.radio');
        this.curtain = find('.curtain');
        this.toggleSound = soundButton(find('.sound'));
        find('.pause').onclick = () => this.togglePause();
        this.root.querySelectorAll('[data-input]').forEach(button => {
            const input = button.dataset.input;
            button.onpointerdown = event => {
                event.preventDefault();
                button.setPointerCapture(event.pointerId);
                this.touch[input] = true;
            };
            button.onlostpointercapture = () => {
                if (input === 'left' || input === 'right') this.touch[input] = false;
            };
        });
        onKey(scene, event => this.key(event));
        const blur = () => {
            if (scene.gameState === 'playing') this.togglePause();
        };
        // En táctil el foco puede cambiar entre dedos sin abandonar la partida.
        const visibility = () => { if (document.hidden) blur(); };
        if (!matchMedia('(any-pointer: coarse)').matches) window.addEventListener('blur', blur);
        document.addEventListener('visibilitychange', visibility);
        scene.events.once('shutdown', () => {
            window.removeEventListener('blur', blur);
            document.removeEventListener('visibilitychange', visibility);
        });
        this.update(0);
        sfx.startMusic();
    }

    key(event) {
        const key = event.key.toLowerCase();
        if (key === 'm') this.toggleSound();
        if (key === 'p' || key === 'escape') this.togglePause();
        if (key === 'q' && !this.curtain.hidden) this.menu();
        if (key === 'r' && this.scene.gameState !== 'transition') this.retry();
        if (['arrowup', 'arrowdown'].includes(key) && !this.curtain.hidden) {
            event.preventDefault();
            const buttons = [...this.curtain.querySelectorAll('button')];
            const current = Math.max(0, buttons.indexOf(document.activeElement));
            const step = key === 'arrowdown' ? 1 : -1;
            buttons[(current + step + buttons.length) % buttons.length].focus();
        }
        if (key === 'enter' && !this.curtain.hidden) {
            event.preventDefault();
            (this.curtain.querySelector('button:focus') || this.curtain.querySelector('button')).click();
        }
        if (key === ' ' && this.curtain.hidden) event.preventDefault();
    }

    update(dt, ascent = 0) {
        const scene = this.scene;
        const time = formatTime(scene.elapsedTime);
        if (time !== this.clock.textContent) this.clock.textContent = time;
        const amount = this.level ? scene.levelScore : ascent;
        const target = this.level?.requiredEnergy ?? 100;
        if (this.lastAmount !== amount) {
            this.energy.textContent = this.level ? `${amount} / ${target} V` : `${amount}%`;
            this.progress.style.transform = `scaleX(${Math.min(1, amount / target)})`;
            this.energy.closest('.charge').classList.toggle('ready', amount >= target);
            this.lastAmount = amount;
        }
        if (this.lastScore !== scene.totalScore) {
            this.points.textContent = String(scene.totalScore).padStart(4, '0');
            this.lastScore = scene.totalScore;
        }
        if (this.lastCombo !== scene.combo) {
            this.combo.textContent = scene.combo > 1 ? '×' + scene.combo : '';
            this.lastCombo = scene.combo;
        }
        if (this.level && this.lastTimer !== scene.comboTimer) {
            this.comboBar.style.transform = `scaleX(${scene.comboTimer / scene.comboWindow})`;
            this.lastTimer = scene.comboTimer;
        }
        if (this.lastLives !== scene.lives) {
            this.hearts.forEach((heart, i) => heart.classList.toggle('lost', i >= scene.lives));
            this.lastLives = scene.lives;
        }
        const cooldown = scene.player.getDashCooldownPercent();
        if (this.lastDash !== cooldown) {
            this.dash.style.transform = `scaleX(${1 - cooldown})`;
            this.lastDash = cooldown;
        }
        if (this.remaining > 0) {
            this.remaining -= dt;
            if (this.remaining <= 0) this.showNext();
        }
    }

    say(text, speaker = 'Voltix', ms = 4000) {
        this.messages.push({ text, speaker, ms });
        if (!this.remaining) this.showNext();
    }

    showNext() {
        const message = this.messages.shift();
        this.remaining = message?.ms ?? 0;
        this.radio.classList.toggle('visible', Boolean(message));
        if (!message) return;
        this.radio.firstElementChild.textContent = message.speaker;
        this.radio.lastElementChild.textContent = message.text;
    }

    togglePause() {
        const scene = this.scene;
        if (scene.gameState === 'playing') {
            this.dialog('paused', 'Pausa', this.level
                ? `Cada célula aporta 10 V. Reúne ${this.level.requiredEnergy} V para abrir la salida.`
                : 'Sube hasta la salida. Las plataformas verdes guardan tu avance.',
            [
                ['play', 'Continuar', 'Esc', () => this.togglePause()],
                ['retry', 'Reiniciar tramo', 'R', () => this.retry()],
                ['back', 'Menú principal', 'Q', () => this.menu()]
            ]);
        } else if (scene.gameState === 'paused') {
            this.curtain.hidden = true;
            this.root.classList.remove('stopped');
            scene.input.keyboard.resetKeys();
            scene.player.anims.resume();
            scene.physics.resume();
            scene.time.paused = false;
            scene.tweens.resumeAll();
            scene.gameState = 'playing';
        }
    }

    menu() {
        this.scene.scene.start('MenuScene');
    }

    retry() {
        const scene = this.scene;
        const practice = !scene.fullCampaign;
        const lost = scene.gameState === 'gameover';
        if (scene.gameState === 'victory' && !practice) {
            scene.scene.start('IntroScene', { fullCampaign: true });
            return;
        }
        scene.scene.restart({
            fullCampaign: scene.fullCampaign,
            levelIndex: scene.levelIndex,
            lives: lost || practice ? 3 : scene.lives,
            totalScore: scene.levelStartScore,
            elapsedTime: practice ? 0 : scene.elapsedTime
        });
    }

    gameOver() {
        sfx.stopMusic();
        sfx.gameOver();
        this.dialog('gameover', 'Cortocircuito', this.level
            ? 'Vuelve al inicio del sector con tres vidas.'
            : 'Usa el doble salto para subir y el dash para esquivar los disparos.',
        [
            ['retry', 'Reintentar', 'R', () => this.retry()],
            ['back', 'Menú principal', 'Q', () => this.menu()]
        ]);
    }

    complete() {
        const scene = this.scene;
        sfx.levelUp();
        if (!scene.fullCampaign) {
            sfx.stopMusic();
            this.dialog('victory', 'Práctica superada', '', [
                ['retry', 'Repetir', 'R', () => this.retry()],
                ['back', 'Menú principal', 'Q', () => this.menu()]
            ]);
        } else if (this.level) {
            const levelIndex = scene.levelIndex + 1;
            const advance = () => {
                if (scene.gameState !== 'transition') return;
                scene.gameState = 'leaving';
                scene.scene.start(LEVELS[levelIndex] ? 'GameScene' : 'BossScene', {
                    levelIndex, fullCampaign: true, totalScore: scene.totalScore,
                    lives: scene.lives, elapsedTime: scene.elapsedTime
                });
            };
            this.dialog('transition', 'Portal cruzado', this.level.exitLine, [
                ['play', titles[levelIndex], 'Enter', advance]
            ]);
            scene.time.delayedCall(3800, advance);
        } else {
            sfx.stopMusic();
            const best = scene.totalScore > records.score || !records.time || scene.elapsedTime < records.time;
            recordCampaign(scene.totalScore, scene.elapsedTime);
            this.dialog('victory', '¡Escapaste!', '«Voy a encontrar esa camioneta. Los que siguen en las cápsulas también merecen salir».', [
                ['retry', 'Nueva fuga', 'R', () => this.retry()],
                ['back', 'Menú principal', 'Q', () => this.menu()]
            ], best ? 'Nuevo récord personal' : 'Fuga completada');
        }
    }

    dialog(state, title, text, actions, label) {
        const scene = this.scene;
        scene.gameState = state;
        this.touch = {};
        scene.physics.pause();
        scene.time.paused = state !== 'transition';
        scene.tweens.pauseAll();
        scene.player.anims.pause();
        this.root.classList.add('stopped');
        this.root.querySelector('button:focus')?.blur();
        this.curtain.hidden = false;
        this.curtain.dataset.state = state;
        this.curtain.classList.toggle('voltix', state === 'transition' && scene.levelIndex === 2);
        this.curtain.innerHTML = `
            <section role="dialog" aria-label="${title}">
                <small>${label || (scene.fullCampaign ? this.label : 'Práctica') + ' / ' + this.title}</small>
                <h2>${title}</h2>
                <div class="stats">${icon('bolt')} ${scene.totalScore} puntos ${icon('clock')} ${formatTime(scene.elapsedTime)}</div>
                ${text ? `<p>${text}</p>` : ''}
                ${actions.map(([symbol, name, key], i) => `<button class="action ${i ? '' : 'primary'}">${icon(symbol)}${name}<kbd>${key}</kbd></button>`).join('')}
            </section>`;
        this.curtain.querySelectorAll('button').forEach((button, i) => {
            button.onclick = actions[i][3];
        });
    }
}
