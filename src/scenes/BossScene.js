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
        this.entryData = { totalScore: this.totalScore, lives: this.lives, elapsedTime: this.elapsedTime };
        this.state = 'playing';
        this.attackTimer = 2500;
        this.attackPattern = 0;
        this.checkpoint = { ...START, platformY: WORLD_HEIGHT };
    }

    create() {
        this.physics.world.setBounds(0, 0, 800, WORLD_HEIGHT);
        this.cameras.main.setBounds(0, 0, 800, WORLD_HEIGHT);
        this.cameras.main.setBackgroundColor('#090d1a');
        if (this.textures.exists('bg')) {
            for (let y = 300; y < WORLD_HEIGHT + 600; y += 600) {
                this.add.image(400, y, 'bg').setDisplaySize(800, 600).setAlpha(0.28);
            }
        }
        if (!this.textures.exists('coreBoss')) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0x230b30).fillCircle(48, 48, 46);
            g.lineStyle(4, 0xff2a80).strokeCircle(48, 48, 42);
            g.lineStyle(3, 0xfacc15).strokeCircle(48, 48, 28);
            g.fillStyle(0xff2a80).fillCircle(48, 48, 17);
            g.fillStyle(0xffffff).fillCircle(48, 48, 7);
            g.generateTexture('coreBoss', 96, 96);
            g.destroy();
        }

        this.platforms = this.physics.add.staticGroup();
        this.platforms.create(400, 2170, 'ground').setScale(6.5, 1).refreshBody();
        // Los escalones alternan de lado para que se pueda subir con salto doble.
        const positions = [260, 400, 540, 400];
        for (let i = 0; i < 20; i++) {
            const x = positions[i % positions.length];
            const y = 2070 - i * 100;
            const platform = this.platforms.create(x, y, 'ground');
            platform.escapeCheckpoint = i % 4 === 3;
            if (platform.escapeCheckpoint) platform.setTint(0x80ffce);
        }

        this.goal = this.physics.add.staticSprite(400, 110, 'goal');
        this.add.text(400, 72, 'SALIDA', {
            fontFamily: 'monospace', fontSize: '14px', color: '#00ff99', backgroundColor: '#090d1a'
        }).setOrigin(0.5);
        this.player = new Player(this, START.x, START.y);
        this.cameras.main.startFollow(this.player, false, 1, 1, 0, 90);
        this.physics.add.collider(this.player, this.platforms, (player, platform) => this._checkpoint(player, platform));
        this.physics.add.overlap(this.player, this.goal, () => this._finish(true));

        this.boss = this.physics.add.sprite(100, 2160, 'coreBoss');
        this.boss.body.allowGravity = false;
        this.boss.setImmovable(true);
        this.boss.body.setCircle(38, 10, 10);
        this.projectiles = this.physics.add.group({ allowGravity: false });
        this.physics.add.overlap(this.player, this.boss, () => this._damagePlayer());
        this.physics.add.overlap(this.player, this.projectiles, (player, shot) => {
            shot.destroy();
            this._damagePlayer();
        });

        this.add.rectangle(400, 26, 800, 52, 0x050811, 0.9).setScrollFactor(0).setDepth(100);
        this.add.text(16, 9, 'ESCAPA DEL NÚCLEO', { fontFamily: 'monospace', fontSize: '14px', color: '#facc15' }).setScrollFactor(0).setDepth(101);
        this.progressText = this.add.text(16, 29, '', { fontFamily: 'monospace', fontSize: '13px', color: '#00ff99' }).setScrollFactor(0).setDepth(101);
        this.livesText = this.add.text(450, 18, '', { fontFamily: 'monospace', fontSize: '15px', color: '#ff5a8a' }).setScrollFactor(0).setDepth(101);
        this.timerText = this.add.text(675, 18, '', { fontFamily: 'monospace', fontSize: '15px', color: '#ffffff' }).setScrollFactor(0).setDepth(101);
        this.add.text(400, 66, 'SUBE HASTA EL PORTAL Y ESQUIVA AL NÚCLEO', {
            fontFamily: 'monospace', fontSize: '13px', color: '#00f0ff', backgroundColor: '#090d1a'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(101);
        this._updateHud();

        this.cursors = this.input.keyboard.createCursorKeys();
        this.dashKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
        this.input.keyboard.on('keydown-P', this._togglePause, this);
        this.input.keyboard.on('keydown-ESC', this._togglePause, this);
        this.input.keyboard.on('keydown-M', () => sfx.toggleMute());
        this.input.keyboard.on('keydown-Q', () => {
            if (this.state !== 'playing') this.scene.start('MenuScene');
        });
        this.input.keyboard.on('keydown-R', () => {
            if (this.state === 'gameover' || this.state === 'victory') this.scene.restart(this.entryData);
        });
        sfx.startMusic();
    }

    update(time, delta) {
        if (this.state !== 'playing') return;
        const dt = Math.min(delta, 50);
        this.elapsedTime += dt / 1000;
        this.timerText.setText(`${this.elapsedTime.toFixed(1)}s`);
        this.player.updateControls(this.cursors, this.dashKey, dt);
        const progress = Phaser.Math.Clamp(Math.floor((START.y - this.player.y) / (START.y - 80) * 100), 0, 100);
        this.progressText.setText(`ASCENSO: ${progress}%`);

        // Sigue desde abajo, sin atravesar al jugador ni depender de la cámara.
        const targetY = Math.min(WORLD_HEIGHT - 40, this.player.y + 300);
        this.boss.setVelocityY(Phaser.Math.Clamp((targetY - this.boss.y) * 1.2, -100, 100));
        this.boss.setVelocityX(Phaser.Math.Clamp((this.player.x - this.boss.x) * 0.5, -90, 90));
        this.attackTimer -= dt;
        if (this.attackTimer <= 0) {
            this._fire();
            this.attackTimer = 2400;
        }
        this.projectiles.getChildren().forEach(shot => {
            if (shot.x < -30 || shot.x > 830 || shot.y < -30 || shot.y > WORLD_HEIGHT + 30 ||
                Math.abs(shot.y - this.player.y) > 800) shot.destroy();
        });
    }

    _checkpoint(player, platform) {
        if (!platform.escapeCheckpoint || !player.body.touching.down || platform.y >= this.checkpoint.platformY) return;
        this.checkpoint = { x: platform.x, y: platform.y - 55, platformY: platform.y };
    }

    _fire() {
        const angle = Phaser.Math.Angle.Between(this.boss.x, this.boss.y, this.player.x, this.player.y);
        const offsets = this.attackPattern++ % 2 === 0 ? [0] : [-0.3, 0, 0.3];
        offsets.forEach(offset => {
            const shot = this.projectiles.create(this.boss.x, this.boss.y, 'particle');
            shot.setDisplaySize(18, 18).setTint(0xff2a80);
            shot.body.setCircle(4);
            this.physics.velocityFromRotation(angle + offset, 180, shot.body.velocity);
        });
    }

    _damagePlayer() {
        if (this.state !== 'playing' || this.player.isInvulnerable) return;
        this.lives--;
        this._updateHud();
        sfx.hit();
        this.cameras.main.shake(150, 0.008);
        if (this.lives <= 0) {
            this._finish(false);
        } else {
            this.projectiles.clear(true, true);
            this.player.setPosition(this.checkpoint.x, this.checkpoint.y).setVelocity(0, 0);
            const bossX = this.checkpoint.x < 400 ? 680 : 120;
            this.boss.setPosition(bossX, Math.min(WORLD_HEIGHT - 48, this.checkpoint.y + 300)).setVelocity(0, 0);
            this.attackTimer = 1800;
            this.player.triggerInvulnerability(1200);
        }
    }

    _updateHud() {
        this.livesText.setText(`VIDAS: ${'♥ '.repeat(Math.max(0, this.lives))}`);
    }

    _togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            this.physics.pause();
            this.pauseOverlay = this.add.container(0, 0, [
                this.add.rectangle(400, 300, 800, 600, 0x000000, 0.75),
                this.add.text(400, 275, 'PAUSA', { fontFamily: 'monospace', fontSize: '40px', color: '#00f0ff' }).setOrigin(0.5),
                this.add.text(400, 330, 'P / ESC: Continuar  |  Q: Menú', { fontFamily: 'monospace', fontSize: '16px', color: '#ffffff' }).setOrigin(0.5)
            ]).setScrollFactor(0).setDepth(200);
        } else if (this.state === 'paused') {
            this.state = 'playing';
            this.physics.resume();
            this.pauseOverlay.destroy();
        }
    }

    _finish(victory) {
        if (this.state !== 'playing') return;
        this.state = victory ? 'victory' : 'gameover';
        this.physics.pause();
        sfx.stopMusic();
        if (victory) {
            sfx.levelUp();
            const previousScore = Number(localStorage.getItem('sistema_escapado_best_score') || 0);
            if (this.totalScore > previousScore) localStorage.setItem('sistema_escapado_best_score', String(this.totalScore));
            const previousTime = localStorage.getItem('sistema_escapado_best_time');
            if (!previousTime || this.elapsedTime < Number(previousTime)) localStorage.setItem('sistema_escapado_best_time', this.elapsedTime.toFixed(1));
        } else {
            sfx.gameOver();
        }
        this.add.container(0, 0, [
            this.add.rectangle(400, 300, 800, 600, 0x000000, 0.85),
            this.add.text(400, 235, victory ? '⚡ ¡VOLTIX ESCAPÓ! ⚡' : 'CORTOCIRCUITO', {
                fontFamily: 'monospace', fontSize: '38px', color: victory ? '#facc15' : '#ff2a55'
            }).setOrigin(0.5),
            this.add.text(400, 305, `Voltios: ${this.totalScore}  |  Tiempo: ${this.elapsedTime.toFixed(1)}s`, {
                fontFamily: 'monospace', fontSize: '18px', color: '#ffffff'
            }).setOrigin(0.5),
            this.add.text(400, 360, 'R: Reintentar escape  |  Q: Menú principal', {
                fontFamily: 'monospace', fontSize: '16px', color: '#93c5fd'
            }).setOrigin(0.5)
        ]).setScrollFactor(0).setDepth(200);
    }
}
