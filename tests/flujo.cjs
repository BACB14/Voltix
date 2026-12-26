// Prueba la interfaz de producción sin exponer Phaser ni compartir los récords del jugador.
const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const path = require('node:path');
const { setTimeout: sleep } = require('node:timers/promises');

async function test() {
    const win = new BrowserWindow({
        show: true, width: 960, height: 720,
        webPreferences: { partition: 'prueba-voltix', backgroundThrottling: false }
    });
    const errors = [];
    const page = win.webContents;
    page.on('console-message', (_, level, message) => {
        if (level === 3) errors.push(message);
    });
    const run = code => page.executeJavaScript(code);
    const wait = async (condition, timeout = 8000) => {
        const end = Date.now() + timeout;
        while (Date.now() < end) {
            if (errors.length) throw new Error(errors.join('\n'));
            if (await run('Boolean(' + condition + ')')) return;
            await sleep(70);
        }
        console.error(await run("document.body.innerText.slice(0,300)"));
        throw new Error('No se cumplió ' + condition);
    };
    const click = async selector => {
        const button = `document.querySelector('${selector}')`;
        await wait(button);
        await run(button + '.click()');
    };
    const press = key => run(`window.dispatchEvent(new KeyboardEvent('keydown', { key: '${key}' }))`);
    const menu = async () => {
        await click('.play-ui .pause');
        await wait('document.querySelector(".curtain")?.dataset.state === "paused"');
        await press('q');
        await wait('document.querySelector("#campaign") && !document.querySelector(".play-ui")');
    };
    await win.loadFile(path.resolve(__dirname, '../dist/index.html'));
    await click('#campaign');
    await wait('document.querySelector(".comic-stage")');
    await press('p');
    await click('.comic-next');
    await click('.comic-back');
    assert.equal(await run('document.querySelector(".comic-pause").textContent'), 'Continuar');
    await press('Escape');
    const lab = 'document.querySelector(".location")?.textContent.includes("LABORATORIO")';
    await wait(lab);
    await menu();
    console.log('OK · Cómic con pausa, navegación y omisión');
    await click('#campaign');
    for (let i = 1; i <= 6; i++) {
        await wait(`document.querySelector(".comic-stage section:nth-child(${i}):not([hidden])")`, 15000);
    }
    await wait(lab, 15000);
    await menu();
    console.log('OK · Seis escenas automáticas y acceso al laboratorio');
    for (const [index, name] of ['LABORATORIO', 'GENERADORES', 'CONDUCTOS', 'NÚCLEO CENTRAL', 'ASCENSO FINAL'].entries()) {
        await click('#practice');
        await click(`.sector:nth-of-type(${index + 1})`);
        const location = `document.querySelector(".location")?.textContent.includes("${name}")`;
        await wait(location);
        await press('p');
        const time = await run('document.querySelector("time").textContent');
        await sleep(250);
        assert.equal(await run('document.querySelector("time").textContent'), time);
        await run('window.oldUI = document.querySelector(".play-ui"); true');
        await press('r');
        await wait('!window.oldUI.isConnected && ' + location);
        assert.match(await run('document.querySelector(".location").textContent'), /Práctica/);
        await menu();
        console.log('OK · Pausa, reinicio y menú en ' + name);
    }
    assert.equal(await run('localStorage.getItem("voltix_campaign_best_score")'), null);
    assert.deepEqual(errors, []);
}

app.whenReady().then(test).then(() => app.exit(0)).catch(error => {
    console.error(error);
    app.exit(1);
});
