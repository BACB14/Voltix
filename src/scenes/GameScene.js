import { PlayUI } from '../ui/PlayUI.js';
import { drawStage, glow, tag } from '../graphics/Stage.js';
import { effects } from '../ui/preferences.js';
import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { Drone } from '../entities/Drone.js';
import { Sentinel } from '../entities/Sentinel.js';
import { Hunter } from '../entities/Hunter.js';
import { LEVELS } from '../levels/levels.js';
import { generateGameTextures } from '../graphics/Textures.js';
import { sfx } from '../audio/SoundFX.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    init(data) {
        this.levelIndex = data.levelIndex ?? 0;
        this.totalScore = data.totalScore ?? 0;
        this.levelStartScore = this.totalScore;
        this.lives = data.lives ?? 3;
        this.elapsedTime = data.elapsedTime ?? 0;
        this.fullCampaign = data.fullCampaign ?? this.levelIndex === 0;
        this.levelScore = 0;
        this.combo = 1;
        this.comboWindow = 3500;
        this.comboTimer = 0;
        this.gameState = 'playing'; // 'playing' | 'paused' | 'transition' | 'gameover' | 'victory'
        this.drones = [];
        this.sentinels = [];
        this.hunters = [];
        this.movingPlatforms = [];
    }

    create() {
        this.time.paused = false;
        generateGameTextures(this);

        const level = LEVELS[this.levelIndex];
        drawStage(this, this.levelIndex);
        this.physics.world.setBounds(0, 52, 800, 548);

        // Las repisas sobre los impulsores se pueden atravesar al subir.
        this.platforms = this.physics.add.staticGroup();
        level.platforms.forEach(p => {
            const floor = p.floor;
            const plat = this.platforms.create(p.x, p.y, floor ? 'floor' : 'ground');
            if (!floor) plat.setScale(p.scaleX ?? 1, 1).refreshBody();
            if (p.passThrough) {
                plat.body.checkCollision.down = false;
                this.add.triangle(p.x, p.y + 10, 0, 7, 7, 0, 14, 7, 0xdefdff);
            }
        });

        // Plataformas móviles
        (level.movingPlatforms || []).forEach(mp => {
            const rail = this.add.graphics().lineStyle(2, 0xffd164, .6);
            if (mp.axis === 'y') rail.lineBetween(mp.x, mp.minY, mp.x, mp.maxY);
            else rail.lineBetween(mp.minX, mp.y, mp.maxX, mp.y);
            const plat = this.physics.add.sprite(mp.x, mp.y, 'moving');
            if (mp.scaleX && mp.scaleX !== 1) {
                plat.setScale(mp.scaleX, 1);
            }
            plat.setImmovable(true);
            plat.body.allowGravity = false;
            plat.axis = mp.axis ?? 'x';
            plat.minPosition = plat.axis === 'y' ? mp.minY : mp.minX;
            plat.maxPosition = plat.axis === 'y' ? mp.maxY : mp.maxX;
            plat.moveSpeed = mp.speed;
            if (plat.axis === 'y') plat.setVelocityY(mp.speed);
            else plat.setVelocityX(mp.speed);
            this.movingPlatforms.push(plat);
        });

        // Pads de salto eléctricos
        this.jumpPads = this.physics.add.staticGroup();
        (level.jumpPads || []).forEach(jp => {
            const pad = this.jumpPads.create(jp.x, jp.y, 'jumpPad');
            pad.boost = jp.boost || -640;
        });

        // Baterías
        this.batteries = this.physics.add.group();
        level.batteries.forEach(b => {
            const light = glow(this, b.x, b.y - 2, 0xffc329, 57, .43);
            const bat = this.batteries.create(b.x, b.y, 'battery');
            bat.light = light;
            bat.body.allowGravity = false;
            if (effects.reduced) return;
            this.tweens.add({
                targets: bat,
                y: b.y - 6,
                scaleX: 1.12,
                scaleY: 1.12,
                duration: 750,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });

        // Pinchos eléctricos retráctiles (aparecen y desaparecen por ciclos)
        this.spikes = this.physics.add.staticGroup();
        level.spikes.forEach((s, idx) => {
            const spike = this.spikes.create(s.x, s.y, 'spike');
            spike.body.setSize(20, 16);
            spike.body.setOffset(4, 6);

            spike.phase = (idx % 2) * 900;
        });

        this.goalUnlocked = false;
        this.goal = this.physics.add.staticSprite(level.goal.x, level.goal.y, 'locked');
        this.goalLabel = tag(this, this.goal.x, this.goal.y - 34, level.requiredEnergy + ' V', '#ffdb74');

        // Jugador
        this.player = new Player(this, level.playerSpawn.x, level.playerSpawn.y);

        // Drones (patrulla horizontal)
        (level.drones || []).forEach(d => {
            const drone = new Drone(this, d.x, d.y, d.minX, d.maxX, d.speed);
            if (d.dormant) {
                drone.disableBody(true, false);
                drone.setAlpha(0.45).setTint(0x8899aa);
            }
            this.drones.push(drone);
        });

        // Centinelas (patrulla vertical)
        (level.sentinels || []).forEach(s => {
            this.sentinels.push(new Sentinel(this, s.x, s.y, s.minY, s.maxY, s.speed));
        });

        // Cazadores (persiguen al jugador si se acerca)
        (level.hunters || []).forEach(h => {
            this.hunters.push(new Hunter(this, h.x, h.y, h.minX, h.maxX, h.speed));
        });

        // Colisiones
        this.physics.add.collider(this.player, this.platforms);
        this.movingPlatforms.forEach(plat => {
            this.physics.add.collider(this.player, plat);
        });
        this.physics.add.overlap(this.player, this.jumpPads, (p, pad) => this._useJumpPad(pad));
        this.physics.add.overlap(this.player, this.spikes, () => this._handleHazardHit());
        [...this.drones, ...this.sentinels, ...this.hunters].forEach(enemy => {
            this.physics.add.overlap(this.player, enemy, () => this._handleHazardHit());
        });

        this.physics.add.overlap(this.player, this.batteries, (p, bat) => this._collectBattery(bat));
        this.physics.add.overlap(this.player, this.goal, () => this._reachGoal(level));

        // Controles
        this.cursors = this.input.keyboard.createCursorKeys();
        this.dashKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);

        this.ui = new PlayUI(this);
        if (this.fullCampaign) this.ui.say(level.entryLine);
        else this.ui.say(`Reúne ${level.requiredEnergy} V para abrir el portal.`, 'Objetivo', 2900);
        if (!this.levelIndex) {
            const hint = matchMedia('(any-pointer: coarse)').matches
                ? 'Toca ↑ dos veces para saltar. Pulsa » para el dash.'
                : 'Salta dos veces con ↑ o Espacio. Usa Shift para el dash.';
            this.ui.say(hint, 'Movimiento', 3000);
        }
    }

    update(time, delta) {
        if (this.gameState !== 'playing') return;
        const dt = Math.min(delta, 50);
        this.elapsedTime += dt / 1000;
        this.comboTimer = Math.max(0, this.comboTimer - dt);
        if (!this.comboTimer) this.combo = 1;
        this.spikes.getChildren().forEach(spike => {
            spike.phase = (spike.phase + dt) % 3600;
            const state = spike.phase < 1800 ? 'spike' : spike.phase < 3150 ? 'safe' : 'warning';
            if (spike.texture.key !== state) {
                spike.setTexture(state);
                spike.body.enable = state === 'spike';
            }
        });
        this.player.updateControls(this.cursors, this.dashKey, dt, this.ui.touch);
        this.ui.update(dt);
        this.drones.forEach(d => { if (d.active) d.update(); });
        this.sentinels.forEach(s => s.update());
        this.hunters.forEach(h => h.update(this.player));
        this.movingPlatforms.forEach(plat => {
            const position = plat[plat.axis];
            if (position >= plat.maxPosition) {
                if (plat.axis === 'y') plat.setVelocityY(-plat.moveSpeed);
                else plat.setVelocityX(-plat.moveSpeed);
            } else if (position <= plat.minPosition) {
                if (plat.axis === 'y') plat.setVelocityY(plat.moveSpeed);
                else plat.setVelocityX(plat.moveSpeed);
            }
        });
    }

    _useJumpPad(pad) {
        if (this.gameState !== 'playing') return;
        const body = this.player.body;
        if (body.velocity.y < 0 || body.prev.y + body.height > pad.body.top + 4) return;
        this.player.setVelocityY(pad.boost);
        this.player.jumpsRemaining = 1;
        this.player.coyoteTime = 0;
        sfx.jumpPad();
        if (effects.reduced) return;

        const fx = this.add.particles(pad.x, pad.y - 6, 'particle', {
            speedX: { min: -80, max: 80 },
            speedY: { min: -120, max: -30 },
            scale: { start: 0.8, end: 0 },
            tint: [0xfacc15, 0x00f0ff],
            lifespan: 260,
            quantity: 10,
            emitting: false
        });
        fx.explode(10);
        this.time.delayedCall(300, () => fx.destroy());
    }

    _collectBattery(bat) {
        if (this.gameState !== 'playing' || !bat.active) return;
        bat.disableBody(true, true);
        bat.light.destroy();
        this.tweens.killTweensOf(bat);
        sfx.collect();

        if (this.comboTimer > 0) {
            this.combo = Math.min(5, this.combo + 1);
        } else {
            this.combo = 1;
        }
        this.comboTimer = this.comboWindow;

        this.levelScore += 10;
        this.totalScore += 10 * this.combo;
        if (!this.goalUnlocked) this.goalLabel.setText((LEVELS[this.levelIndex].requiredEnergy - this.levelScore) + ' V');
        if (this.levelScore === 10) {
            if (this.fullCampaign) this.ui.say(LEVELS[this.levelIndex].clue);
            for (const drone of this.drones) {
                if (drone.active) continue;
                drone.setTint(0xffaa33);
                this.tweens.add({
                    targets: drone, alpha: 1, duration: 180, yoyo: true, repeat: 2,
                    onComplete: () => {
                        drone.enableBody(false, 0, 0, true, true);
                        drone.clearTint().setAlpha(1).setVelocityX(drone.speed);
                    }
                });
            }
        }

        const pop = tag(this, bat.x, bat.y - 12,
            this.combo > 1 ? `COMBO ×${this.combo}!` : '+10 V', '#ffe157').setDepth(6);
        this.tweens.add({
            targets: pop, y: Math.max(63, pop.y - (effects.reduced ? 0 : 24)),
            alpha: 0, duration: 720, onComplete: () => pop.destroy()
        });

        const level = LEVELS[this.levelIndex];
        if (this.levelScore >= level.requiredEnergy && !this.goalUnlocked) {
            this.goalUnlocked = true;
            this.goal.setTexture('goal');
            glow(this, this.goal.x, this.goal.y, 0x29ffac, 106);
            this.goalLabel.setText('SALIDA').setColor('#75ffbc');
            if (!effects.reduced) {
                this.add.particles(this.goal.x, this.goal.y, 'particle', {
                    x: { min: -17, max: 17 }, y: 22, speedY: -65, lifespan: 800,
                    scale: { start: .65, end: 0 }, tint: 0x54ffb2, frequency: 85
                });
            }
        }
        if (effects.reduced) return;

        const particles = this.add.particles(bat.x, bat.y, 'particle', {
            speed: { min: 40, max: 120 },
            scale: { start: 0.8, end: 0 },
            tint: 0x00ff99,
            lifespan: 300,
            quantity: 10,
            emitting: false
        });
        particles.explode(10);
        this.time.delayedCall(350, () => particles.destroy());
    }

    _handleHazardHit() {
        if (this.gameState !== 'playing' || this.player.isInvulnerable) return;

        this.combo = 1;
        this.comboTimer = 0;
        sfx.hit();
        if (!effects.reduced) this.cameras.main.shake(135, 0.006);
        this.lives--;
        if (this.lives <= 0) {
            this.ui.gameOver();
            return;
        }

        const spawn = LEVELS[this.levelIndex].playerSpawn;
        this.player.body.reset(spawn.x, spawn.y);
        this.player.triggerInvulnerability(1200);
    }

    _reachGoal(level) {
        if (this.gameState !== 'playing') return;
        if (this.goalUnlocked) this.ui.complete();
        else if (!this.goalLabel.text.startsWith('FALTAN')) this.goalLabel.setText(`FALTAN ${level.requiredEnergy - this.levelScore} V`);
    }
}
