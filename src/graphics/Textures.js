/**
 * Genera todas las texturas procedurales del juego con estética neón/cyberpunk.
 * Se ejecuta una sola vez y evita depender de assets externos.
 */
export function generateGameTextures(scene) {
    if (scene.textures.exists('player')) return;

    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // 1. Player (32x40) - Unidad Voltix con antena, visor cian y núcleo de alto voltaje
    g.clear();
    // Antena superior
    g.fillStyle(0xfacc15, 1);
    g.fillRect(15, 0, 2, 5);
    g.fillCircle(16, 2, 2);
    // Cuerpo / traje
    g.fillStyle(0x0f172a, 1);
    g.fillRoundedRect(4, 5, 24, 28, 6);
    g.lineStyle(2, 0x00f0ff, 1);
    g.strokeRoundedRect(4, 5, 24, 28, 6);
    // Visor
    g.fillStyle(0x00f0ff, 1);
    g.fillRoundedRect(13, 10, 13, 7, 3);
    // Núcleo de alto voltaje en el pecho
    g.fillStyle(0xfacc15, 1);
    g.fillCircle(16, 24, 4);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(16, 24, 1.5);
    // Botas propulsoras
    g.fillStyle(0x3b82f6, 1);
    g.fillRect(7, 33, 7, 6);
    g.fillRect(18, 33, 7, 6);
    g.generateTexture('player', 32, 40);

    // La lámina contiene cuatro fondos. Dejamos un píxel de margen al muestrear.
    const atlas = scene.textures.get('sectors');
    if (scene.textures.exists('sectors')) {
        for (let i = 0; i < 4; i++) {
            atlas.add('sector' + i, 0, (i % 2) * 724 + 1, Math.floor(i / 2) * 543 + 1, 722, 541);
        }
    }

    for (const [name, color] of [['ground',0x60ebff],['moving',0xffb741],['checkpoint',0x49ffac],['floor',0x69bddb]]) {
        const w = name === 'floor' ? 800 : 128;
        g.clear();
        g.fillStyle(0x030a16).fillRoundedRect(0, 0, w, 24, 4);
        g.fillStyle(0x234057).fillRect(2, 3, w - 4, 11);
        g.fillStyle(0x0c192a).fillRect(3, 8, w - 6, 10);
        g.fillStyle(color).fillRect(1, 1, w - 2, 3);
        g.fillStyle(0xffffff, .66).fillRect(2, 1, w - 4, 1);
        g.fillStyle(color, .22).fillRect(1, 4, w - 2, 3);
        for (let x = 12; x < w - 10; x += 8) {
            g.lineStyle(3, 0x274456).lineBetween(x, 10, x - 4, 16);
        }
        for (const x of [4, w - 15]) {
            g.fillStyle(0x3e6279).fillRect(x, 5, 11, 15);
            g.fillStyle(0x081526).fillRect(x + 1, 8, 9, 12);
            g.fillStyle(color).fillRect(x + 3, 10, 5, 5);
        }
        g.fillStyle(0x304a65).fillRect(16, 18, w - 32, 2);
        if (name !== 'floor') {
            g.fillStyle(0x030c16).fillRect(42, 7, 44, 11);
            g.fillStyle(color).fillRect(49, 11, 30, 3);
        }
        g.generateTexture(name, w, 24);
    }

    g.clear();
    g.fillStyle(0x190f05).fillRoundedRect(1, 0, 18, 24, 5);
    g.lineStyle(2, 0xffca26).strokeRoundedRect(2, 1, 16, 22, 4);
    g.fillStyle(0xb06503).fillRoundedRect(4, 3, 12, 18, 3);
    g.fillStyle(0xfff683).fillTriangle(12, 3, 4, 13, 10, 13).fillTriangle(8, 21, 16, 10, 9, 10);
    g.fillStyle(0xffffff).fillRect(5, 1, 10, 2);
    g.generateTexture('battery', 20, 24);

    for (const [name, color] of [['spike',0xff245c],['warning',0xffb026],['safe',0x55667b]]) {
        g.clear();
        g.fillStyle(0x130c20).fillRect(1, 18, 26, 6);
        g.fillStyle(color).fillRect(3, 19, 22, 2);
        for (const x of [6,14,22]) {
            const top = name === 'safe' ? 17 : name === 'warning' ? 12 : x === 14 ? 0 : 7;
            g.fillStyle(0x36061a).fillTriangle(x, top, x - 6, 19, x + 6, 19);
            g.fillStyle(color).fillTriangle(x, top, x - 4, 18, x + 4, 18);
            g.fillStyle(0xffeddc).fillTriangle(x, top, x - 2, 15, x, 15);
        }
        g.generateTexture(name, 28, 24);
    }

    // Patrulla horizontal, centinela vertical y cazador con siluetas diferentes.
    g.clear();
    g.fillStyle(0x111425).fillRoundedRect(4, 5, 26, 17, 6);
    g.lineStyle(2, 0xff4260).strokeRoundedRect(5, 5, 24, 16, 6);
    for (const x of [0, 27]) {
        g.fillStyle(0xaebdd4).fillRect(x, 2, 7, 3);
        g.fillStyle(0x526485).fillRect(x + 1, 6, 5, 10);
        g.fillStyle(0xff4d47).fillTriangle(x, 16, x + 7, 16, x + 4, 25);
    }
    g.fillStyle(0xff244f).fillRoundedRect(11, 9, 16, 7, 3);
    g.fillStyle(0xfff3ca).fillCircle(22, 12, 2.5);
    g.generateTexture('drone', 34, 26);

    g.clear();
    g.fillStyle(0xff9737).fillTriangle(7,7,14,0,21,7).fillTriangle(7,21,14,28,21,21);
    g.fillStyle(0x130c1c).fillCircle(14,14,11);
    g.lineStyle(2, 0xff8935).strokeCircle(14,14,10);
    g.fillStyle(0xff4425).fillCircle(14,14,6);
    g.fillStyle(0xfff5c8).fillCircle(14,14,3);
    g.generateTexture('sentinel', 28, 28);

    g.clear();
    g.fillStyle(0xf353c3).fillTriangle(0,1,31,12,11,24).fillTriangle(2,27,30,18,12,8);
    g.fillStyle(0x290d38).fillTriangle(4,6,31,14,10,21);
    g.fillStyle(0xff8eee).fillTriangle(10,10,25,14,15,17);
    g.fillStyle(0xffffff).fillCircle(18,14,2);
    g.generateTexture('hunter', 32, 28);

    g.clear();
    g.fillStyle(0x041832).fillRect(0, 6, 44, 8);
    g.fillStyle(0x26d8ff).fillRect(1, 10, 42, 3);
    for (const x of [8,22,36]) {
        g.lineStyle(3,0xa6ffff).lineBetween(x-5,7,x,2).lineBetween(x,2,x+5,7);
    }
    g.generateTexture('jumpPad', 44, 14);

    for (const open of [false, true]) {
        const color = open ? 0x50ffb3 : 0xfeb84f;
        g.clear();
        g.fillStyle(0x061321).fillRoundedRect(0,0,36,48,6);
        g.lineStyle(2,color).strokeRoundedRect(2,2,32,44,5);
        g.fillStyle(color,.2).fillRect(6,6,24,36);
        if (open) {
            for (const x of [10,18]) {
                g.lineStyle(3,0xd0fff1).lineBetween(x,15,x+8,24).lineBetween(x+8,24,x,33);
            }
        } else {
            g.lineStyle(3,color).strokeCircle(18,21,5);
            g.fillStyle(color).fillRoundedRect(10,21,16,12,2);
            g.fillStyle(0x09182a).fillRect(17,25,3,5);
        }
        g.generateTexture(open ? 'goal' : 'locked',36,48);
    }
    g.clear();
    g.fillStyle(0xffffff).fillCircle(4, 4, 4);
    g.generateTexture('particle', 8, 8);
    g.clear();
    g.fillStyle(0xff194c).fillCircle(10,10,10);
    g.fillStyle(0xffaf53).fillCircle(10,10,7);
    g.fillStyle(0xfff7ea).fillCircle(10,10,4);
    g.generateTexture('shot',20,20);
    g.destroy();

    const halo = scene.textures.createCanvas('halo', 96, 96);
    const gradient = halo.context.createRadialGradient(48,48,0,48,48,48);
    gradient.addColorStop(0,'#ffffff');
    gradient.addColorStop(1,'#ffffff00');
    halo.context.fillStyle = gradient;
    halo.context.fillRect(0,0,96,96);
    halo.refresh();

    const core = scene.textures.createCanvas('coreBoss', 96, 96);
    const ctx = core.context;
    ctx.beginPath();
    ctx.arc(48,48,44,0,2*Math.PI);
    ctx.clip();
    if (scene.textures.exists('sectors')) {
        ctx.drawImage(atlas.getSourceImage(),964,641,264,264,0,0,96,96);
    } else {
        ctx.fillStyle = '#e91958';
        ctx.fillRect(0,0,96,96);
    }
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ff427a';
    ctx.stroke();
    core.refresh();
}
