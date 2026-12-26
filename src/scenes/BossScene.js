import { PlayUI } from '../ui/PlayUI.js';
import { LEVELS } from '../levels/levels.js';
import { drawStage, glow, tag } from '../graphics/Stage.js';
import { effects } from '../ui/preferences.js';
import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { sfx } from '../audio/SoundFX.js';

const WORLD_HEIGHT = 2200;
const START = { x: 400, y: 2120 };

// El Núcleo persigue a Voltix durante la subida; la salida está en la cima.
export class BossScene extends Phaser.Scene {
    constructor() {
        super('BossScene');
    }

    init(data) {
        this.totalScore = data.totalScore ?? 0;
        this.lives = data.lives ?? 3;
        this.elapsedTime = data.elapsedTime ?? 0;
        this.fullCampaign = data.fullCampaign ?? false;
        this.levelIndex = LEVELS.length;
        this.levelStartScore = this.totalScore;
        this.gameState = 'playing';
        this.attackTimer = 2500;
        this.attackPattern = 0;
        this.checkpoint = { ...START, platformY: WORLD_HEIGHT };
    }

    create() {
        this.time.paused = false;
        this.physics.world.setBounds(0, 52, 800, WORLD_HEIGHT - 52);
        this.cameras.main.setBounds(0, 0, 800, WORLD_HEIGHT);
        drawStage(this, 2);
        this.add.rectangle(400, 300, 800, 600, 0x1b001b, .36).setScrollFactor(0);
        // Luces numeradas en el hueco del ascensor para dar referencias de altura.
        const rails = this.add.graphics();
        for (const x of [65, 735]) {
            rails.fillStyle(0x05101e,.8).fillRect(x - 24,0,48,WORLD_HEIGHT);
            rails.lineStyle(4,0x374655).lineBetween(x - 19,0,x - 19,WORLD_HEIGHT);
            rails.lineBetween(x + 19,0,x + 19,WORLD_HEIGHT);
            for (let y = 70; y < WORLD_HEIGHT; y += 100) {
                const safe = (y - 170) % 400 === 0;
                rails.fillStyle(safe ? 0x46ffb6 : 0xef3f68, .9).fillRect(x-4,y+28,8,34);
                if (safe) tag(this,x,y,'0' + (1 + (1770 - y) / 400),'#6fffd5');
            }
        }

        this.platforms = this.physics.add.staticGroup();
        this.platforms.create(400, 2170, 'floor');
        // Los escalones alternan de lado para que se pueda subir con salto doble.
        const positions = [260, 400, 540, 400];
        for (let i = 0; i < 20; i++) {
            const x = positions[i % positions.length];
            const y = 2070 - i * 100;
            const checkpoint = i % 4 === 3;
            const platform = this.platforms.create(x, y, checkpoint ? 'checkpoint' : 'ground');
            platform.escapeCheckpoint = checkpoint;
        }

        this.goal = this.physics.add.staticSprite(400, 110, 'goal');
        glow(this, 400, 110, 0x33ffaa, 128);
        tag(this, 400, 72, 'SALIDA', '#6dffbc');
        this.player = new Player(this, START.x, START.y);
        this.cameras.main.startFollow(this.player, false, 1, effects.reduced ? 1 : .14, 0, 72);
        this.physics.add.collider(this.player, this.platforms, (player, platform) => this._checkpoint(player, platform));
        this.physics.add.overlap(this.player, this.goal, () => { if (this.gameState === 'playing') this.ui.complete(); });

        this.boss = this.physics.add.sprite(100, 2120, 'coreBoss');
        this.boss.body.allowGravity = false;
        this.boss.setImmovable(true);
        this.boss.body.setCircle(38, 10, 10);
        this.projectiles = this.physics.add.group({ allowGravity: false });
        this.physics.add.overlap(this.player, this.boss, () => this._damagePlayer());
        this.physics.add.overlap(this.player, this.projectiles, (player, shot) => {
            shot.destroy();
            this._damagePlayer();
        });

        this.aura = glow(this, this.boss.x, this.boss.y, 0xff125e, 175);
        this.warning = this.add.triangle(0, 0, 0, 16, 11, 0, 22, 16, 0xff486b)
            .setScrollFactor(0).setDepth(7).setVisible(false);
        this.cursors = this.input.keyboard.createCursorKeys();
        this.dashKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
        this.ui = new PlayUI(this);
        this.ui.say('Sube hasta la salida. Las plataformas verdes guardan tu avance.', 'Escape', 3600);
    }

    update(time, delta) {
        if (this.gameState !== 'playing') return;
        const dt = Math.min(delta, 50);
        this.elapsedTime += dt / 1000;
        this.player.updateControls(this.cursors, this.dashKey, dt, this.ui.touch);
        const progress = Phaser.Math.Clamp(Math.floor((START.y - this.player.y) / (START.y - 110) * 100), 0, 100);
        this.ui.update(dt, progress);

        // Sigue desde abajo, sin atravesar al jugador ni depender de la cámara.
        const targetY = Math.min(WORLD_HEIGHT - 80, this.player.y + 300);
        this.boss.setVelocityY(Phaser.Math.Clamp((targetY - this.boss.y) * 1.2, -100, 100));
        this.boss.setVelocityX(Phaser.Math.Clamp((this.player.x - this.boss.x) * 0.5, -90, 90));
        this.attackTimer -= dt;
        const charging = this.attackTimer <= 600;
        this.aura.setPosition(this.boss.x, this.boss.y).setAlpha(charging ? .95 : .32);
        this.warning.setPosition(this.boss.x, 577)
            .setVisible(charging && this.boss.y > this.cameras.main.scrollY + 570);
        if (this.attackTimer <= 0) {
            this._fire();
            this.attackTimer = 2400;
        }
        for (const shot of [...this.projectiles.getChildren()]) {
            if (shot.x < -30 || shot.x > 830 || shot.y < -30 || shot.y > WORLD_HEIGHT + 30 ||
                Math.abs(shot.y - this.player.y) > 800) shot.destroy();
        }
    }

    _checkpoint(player, platform) {
        if (!platform.escapeCheckpoint || !player.body.touching.down || platform.y >= this.checkpoint.platformY) return;
        this.checkpoint = { x: platform.x, y: platform.y - 55, platformY: platform.y };
        sfx.collect();
        this.ui.say('Punto de control activado', 'Ascenso', 1100);
    }

    _fire() {
        const angle = Phaser.Math.Angle.Between(this.boss.x, this.boss.y, this.player.x, this.player.y);
        const offsets = this.attackPattern++ % 2 === 0 ? [0] : [-0.3, 0, 0.3];
        offsets.forEach(offset => {
            const shot = this.projectiles.create(this.boss.x, this.boss.y, 'shot');
            shot.body.setCircle(8, 2, 2);
            this.physics.velocityFromRotation(angle + offset, 180, shot.body.velocity);
        });
    }

    _damagePlayer() {
        if (this.gameState !== 'playing' || this.player.isInvulnerable) return;
        this.lives--;
        sfx.hit();
        if (!effects.reduced) this.cameras.main.shake(140, 0.006);
        if (this.lives <= 0) {
            this.ui.gameOver();
        } else {
            this.projectiles.clear(true, true);
            this.player.body.reset(this.checkpoint.x, this.checkpoint.y);
            const bossX = this.checkpoint.x < 400 ? 680 : 120;
            this.boss.setPosition(bossX, Math.min(WORLD_HEIGHT - 80, this.checkpoint.y + 300)).setVelocity(0, 0);
            this.attackTimer = 1800;
            this.player.triggerInvulnerability(1200);
        }
    }
}
