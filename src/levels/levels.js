/**
 * Definición de niveles del juego (balanceados y alineados para Voltix 84x65).
 * Cada nivel tiene plataformas, baterías, pinchos, drones, centinelas, cazadores, spawn y meta.
 */
export const LEVELS = [
    {
        name: 'SECTOR 01: LABORATORIO',
        entryLine: 'Si me atrapan, vuelvo a la cápsula. Necesito 40 V para salir.',
        clue: '¡Se activó el dron! ¿Y si hay más gente en esas cápsulas?',
        exitLine: 'Doctor por altavoz — «Recupérenlo vivo. Necesitamos su memoria».',
        requiredEnergy: 40,
        playerSpawn: { x: 260, y: 520 },
        goal: { x: 140, y: 112 },
        platforms: [
            { x: 400, y: 588, floor: true }, // Suelo principal
            { x: 140, y: 475, scaleX: 1.35 },
            { x: 400, y: 410, scaleX: 1.75 },
            { x: 650, y: 345, scaleX: 1.35 },
            { x: 400, y: 260, scaleX: 1.45 },
            { x: 140, y: 165, scaleX: 1.35 }
        ],
        batteries: [
            { x: 140, y: 435 },
            { x: 325, y: 375 },
            { x: 650, y: 310 },
            { x: 400, y: 225 },
            { x: 560, y: 540 }
        ],
        spikes: [
            { x: 360, y: 564 },
            { x: 475, y: 386 }
        ],
        drones: [
            { x: 420, y: 382, minX: 370, maxX: 445, speed: 95, dormant: true }
        ]
    },
    {
        name: 'SECTOR 02: GENERADORES',
        entryLine: '¿Mi memoria? ¿Por eso no recuerdo mi nombre?',
        clue: 'Ese centinela vigila el paso. Puedo cruzar cuando suba.',
        exitLine: 'Doctor por altavoz — «¡Cierren los conductos que dan al exterior!»',
        requiredEnergy: 50,
        playerSpawn: { x: 240, y: 520 },
        goal: { x: 700, y: 112 },
        platforms: [
            { x: 400, y: 588, floor: true },
            { x: 120, y: 480, scaleX: 1.25 },
            { x: 350, y: 425, scaleX: 1.45 },
            { x: 630, y: 465, scaleX: 1.35 },
            { x: 640, y: 325, scaleX: 1.35, passThrough: true },
            { x: 380, y: 265, scaleX: 1.5 },
            { x: 150, y: 205, scaleX: 1.25 },
            { x: 420, y: 160, scaleX: 1.25 },
            { x: 700, y: 165, scaleX: 1.25 }
        ],
        batteries: [
            { x: 120, y: 440 },
            { x: 590, y: 425 },
            { x: 600, y: 285 },
            { x: 320, y: 225 },
            { x: 150, y: 165 },
            { x: 420, y: 115 }
        ],
        spikes: [
            { x: 350, y: 564 },
            { x: 520, y: 564 },
            { x: 385, y: 401 },
            { x: 680, y: 301 }
        ],
        drones: [
            { x: 395, y: 232, minX: 345, maxX: 450, speed: 130 }
        ],
        sentinels: [
            { x: 520, y: 250, minY: 180, maxY: 360, speed: 100 }
        ],
        jumpPads: [
            { x: 630, y: 446, boost: -640 }
        ]
    },
    {
        name: 'SECTOR 03: CONDUCTOS',
        entryLine: 'Los conductos llevan afuera. ¿Podré despistar al cazador?',
        clue: 'Ese ruido… ¡Es el motor de la camioneta!',
        exitLine: 'La salida está arriba. Tengo que pasar junto al núcleo.',
        requiredEnergy: 50,
        playerSpawn: { x: 400, y: 520 },
        goal: { x: 400, y: 98 },
        platforms: [
            { x: 400, y: 588, floor: true },
            { x: 140, y: 485, scaleX: 1.25 },
            { x: 660, y: 485, scaleX: 1.25 },
            { x: 400, y: 405, scaleX: 1.55 },
            { x: 150, y: 325, scaleX: 1.35, passThrough: true },
            { x: 650, y: 325, scaleX: 1.35 },
            { x: 400, y: 240, scaleX: 1.6 },
            { x: 160, y: 165, scaleX: 1.2 },
            { x: 640, y: 165, scaleX: 1.2 },
            { x: 400, y: 145, scaleX: 1.2 }
        ],
        batteries: [
            { x: 180, y: 445 },
            { x: 660, y: 445 },
            { x: 185, y: 285 },
            { x: 615, y: 285 },
            { x: 335, y: 200 },
            { x: 160, y: 120 },
            { x: 640, y: 120 }
        ],
        spikes: [
            { x: 250, y: 564 },
            { x: 550, y: 564 },
            { x: 455, y: 381 }
        ],
        drones: [
            { x: 375, y: 372, minX: 325, maxX: 430, speed: 150 }
        ],
        sentinels: [
            { x: 270, y: 240, minY: 160, maxY: 330, speed: 105 }
        ],
        hunters: [
            { x: 430, y: 207, minX: 380, maxX: 475, speed: 95 }
        ],
        movingPlatforms: [
            { x: 400, y: 325, minX: 310, maxX: 490, speed: 85, scaleX: 1.0 }
        ],
        jumpPads: [
            { x: 140, y: 466, boost: -650 }
        ]
    },
    {
        name: 'SECTOR 04: NÚCLEO CENTRAL',
        entryLine: '¿Por qué el núcleo late al mismo ritmo que mi pecho?',
        clue: '¿Qué me conectaron aquí dentro? Primero tengo que salir.',
        exitLine: 'Doctor por altavoz — «¡Activen el núcleo! Que no llegue a la superficie».',
        requiredEnergy: 60,
        playerSpawn: { x: 260, y: 520 },
        goal: { x: 705, y: 102 },
        platforms: [
            { x: 400, y: 588, floor: true },
            { x: 140, y: 490, scaleX: 1.2 },
            { x: 380, y: 440, scaleX: 1.45 },
            { x: 640, y: 480, scaleX: 1.25 },
            { x: 660, y: 345, scaleX: 1.25, passThrough: true },
            { x: 410, y: 290, scaleX: 1.55 },
            { x: 150, y: 240, scaleX: 1.25 },
            { x: 160, y: 140, scaleX: 1.2 },
            { x: 430, y: 150, scaleX: 1.35 },
            { x: 705, y: 155, scaleX: 1.1 }
        ],
        batteries: [
            { x: 140, y: 450 },
            { x: 325, y: 400 },
            { x: 640, y: 440 },
            { x: 625, y: 305 },
            { x: 345, y: 250 },
            { x: 185, y: 200 },
            { x: 160, y: 95 },
            { x: 370, y: 105 }
        ],
        spikes: [
            { x: 480, y: 564 },
            { x: 695, y: 321 },
            { x: 115, y: 216 }
        ],
        drones: [
            { x: 400, y: 407, minX: 345, maxX: 455, speed: 150 }
        ],
        sentinels: [
            { x: 540, y: 250, minY: 165, maxY: 350, speed: 110 }
        ],
        hunters: [
            { x: 425, y: 257, minX: 365, maxX: 485, speed: 120 }
        ],
        movingPlatforms: [
            { x: 228, y: 375, axis: 'y', minY: 315, maxY: 405, speed: 65, scaleX: 0.75 }
        ],
        jumpPads: [
            { x: 640, y: 461, boost: -650 }
        ]
    }
];
