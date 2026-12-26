import { effects } from '../ui/preferences.js';

export function drawStage(scene, sector) {
    scene.cameras.main.setBackgroundColor('#020914');
    if (scene.textures.exists('sectors')) {
        scene.add.image(400,300,'sectors','sector' + sector)
            .setDisplaySize(800,600).setScrollFactor(0).setAlpha(.49);
    }
    if (effects.reduced) return;
    scene.add.particles(0,0,'particle',{
        x:{min:0,max:800}, y:610, speedY:{min:-110,max:-75}, speedX:{min:-20,max:20},
        scale:{start:.34,end:.1}, tint:[0xffffff,[0x46d5ff,0xffae33,0x638fff,0xfa4585][sector]],
        alpha:{start:.75,end:0}, lifespan:6700, frequency:155
    }).setScrollFactor(0);
}

export function glow(scene, x, y, color, size, alpha = .4) {
    return scene.add.image(x,y,'halo').setTint(color).setDisplaySize(size,size)
        .setAlpha(alpha).setBlendMode('ADD');
}

export function tag(scene,x,y,text,color) {
    return scene.add.text(x,y,text,{
        fontFamily:'Arial',fontStyle:'bold',fontSize:'12px',
        backgroundColor:'#04101fee', padding:{x:5,y:2},color
    }).setOrigin(.5);
}
