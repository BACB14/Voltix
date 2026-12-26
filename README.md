# ⚡ VOLTIX (Demo v1.0)

<p align="center">
  <img src="public/assets/logo.png" alt="Voltix Logo" width="260" />
</p>

Plataformero 2D de acción y alto voltaje desarrollado con **Phaser 3**, **Vite** y **Electron** para **Linux**.

Despiertas en una cápsula sin recordar tu nombre. Dos científicos te llaman Voltix y quieren atraparte. Reúne energía para abrir los portales y escapa de la fábrica antes de que el Núcleo te alcance.

![Portada de Voltix](public/assets/cover.webp)

## Cómo jugar

- **Iniciar fuga** abre el cómic, que avanza automáticamente. Recorre Laboratorio, Generadores, Conductos y Núcleo Central. El último tramo es un ascenso con puntos de control verdes. El Núcleo es invulnerable.
- **Practicar sector** permite elegir entre los cuatro sectores y el ascenso. Cada intento es independiente. Los récords locales se guardan al terminar una campaña.
- Cada célula suma **10 V**. Sigue el indicador amarillo hasta que se abra la salida verde. Recoge otra antes de 3,5 segundos para multiplicar tus puntos hasta ×5.
- Los drones patrullan en horizontal, los centinelas en vertical y los cazadores aceleran al acercarte. Los pinchos avisan en ámbar antes de activarse. Las plataformas naranjas se mueven y los impulsores azules te lanzan hacia arriba.
- **Controles y ajustes** permite cambiar el volumen de la música y reducir los efectos. El silencio y los ajustes se conservan localmente.

Consulta el [documento de diseño](docs/diseno-voltix.md) para ver la historia y los criterios de cada sector.

## 🕹️ Controles

| Tecla | Acción |
| :--- | :--- |
| `Enter` | Confirmar o avanzar al siguiente sector |
| `←` / `→` | Moverse o navegar por el cómic |
| `P` / `Esc` en el cómic | Pausar la lectura / omitir |
| `↑` o `Espacio` | Saltar / Salto doble |
| `Shift` | Dash eléctrico |
| `P` o `Esc` | Pausar / Reanudar |
| `M` | Activar / Silenciar sonido |
| `R` | Reiniciar el tramo o volver a jugar tras la victoria |
| `Q` | Volver al menú desde pausa o al terminar |

---

En pantallas táctiles aparecen botones de movimiento, dash y salto. La orientación horizontal deja más espacio para el escenario.

## 🚀 Instalación y ejecución en Linux

```bash
# Clonar el repositorio
git clone https://github.com/BACB14/Voltix.git
cd Voltix

# Instalar dependencias
npm install

# Compilar y comprobar los recorridos del menú, cómic y práctica
npm test

# Ejecutar en ventana nativa (Electron)
npm run electron

# Generar ejecutable .AppImage en release/
npm run build:linux
```

Para desarrollo rápido en navegador:
```bash
npm run dev
```

---

## 📁 Estructura del proyecto

```text
├── electron/          # Proceso principal de Electron y hook AppImage
├── public/assets/     # Portada, escenarios, tipografía, viñetas y sprites
├── src/
│   ├── audio/         # Efectos de sonido procedurales (Web Audio API)
│   ├── entities/      # Player, Drone, Sentinel, Hunter
│   ├── graphics/      # Texturas procedurales neón/circuito
│   ├── levels/        # Definición de los 4 sectores
│   ├── ui/            # Interfaz, controles táctiles y preferencias
│   └── scenes/        # Menú, cómic, sectores y escape final
├── index.html
├── package.json
└── vite.config.js
```
