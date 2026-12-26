# Voltix — Documento de diseño v0.1

Borrador de trabajo para orientar la demo y sus próximas fases.

## Visión acordada

Voltix es una aventura accesible de plataformas 2D con momentos de tensión. El jugador controla a alguien que fue capturado y transformado en una fábrica. Cuando falla la seguridad, despierta y aprovecha la oportunidad para huir.

| Pilar | Qué implica en una partida |
|---|---|
| Escape bajo presión | Alternar tramos para observar y recuperar el ritmo con picos de tensión, especialmente en la persecución final. |
| Movimiento ágil | Correr, hacer salto doble y usar el dash debe sentirse preciso. El jugador aprende estos movimientos en situaciones que puede leer y repetir. |
| Misterio eléctrico | La cápsula, los monitores y las señales de la fábrica dan pistas sobre la transformación. La identidad anterior de Voltix queda abierta. |

## Qué hace el jugador

Observa la ruta y los peligros, salta entre plataformas, recoge células para activar el portal y avanza al siguiente sector. El combo premia recoger células seguidas y aumenta el puntaje. El portal se abre con la energía recogida. En el cierre, Voltix asciende por la fábrica mientras esquiva al Núcleo y sus disparos. El portal superior marca la salida.

La demo reúne una introducción breve y saltable, cuatro sectores y el escape vertical. La campaña empieza con seis escenas de cómic. La práctica entra directamente en cualquiera de los cinco tramos. El proyecto se puede probar en navegador y se empaqueta como AppImage para Linux.

## Historia de la demo

Voltix despierta en una cápsula. Recuerda que lo subieron a la fuerza a una camioneta. Al romper el cristal, los científicos intentan capturarlo. Oye que le dicen Voltix, esquiva la red y alcanza la puerta. Al cruzarla empieza el sector 1. La introducción se puede omitir al iniciar campaña y la práctica de otros sectores entra directamente al juego.

La fábrica intenta recuperar a su experimento. Esa amenaza empieza con señales del entorno y se vuelve explícita cuando el Núcleo lo persigue. Al escapar, Voltix se propone encontrar la camioneta y ayudar a las personas que quedaron en las otras cápsulas. Sigue sin saber quién era o por qué lo eligieron.

## Lectura del escenario

| Tramo | Señal visual | Acción |
|---|---|---|
| Laboratorio | Cápsulas cian y dron apagado | Despertar la seguridad al recoger la primera célula y obtener 40 V |
| Generadores | Bobinas ámbar, centinela y flechas de impulso | Usar el impulsor, esquivar y reunir 50 V |
| Conductos | Turbinas azules y plataforma horizontal naranja | Cruzar la patrulla del cazador y reunir 50 V |
| Núcleo central | Lente roja y elevador lateral | Llegar a 60 V y alcanzar la salida superior |
| Ascenso | Luces del pozo y plataformas verdes | Huir del Núcleo, activar puntos de control y salir por arriba |

Cada célula da 10 V. El multiplicador de puntos dura 3,5 segundos y llega a ×5. La barra bajo el puntaje indica el tiempo para enlazar otra célula. Un impacto corta la cadena. Los pinchos se ponen ámbar 450 ms antes de hacer daño.

Una derrota permite reintentar el tramo con tres vidas. En campaña se conservan el tiempo acumulado y los puntos de los tramos completados. El reinicio voluntario mantiene las vidas actuales. Solo una victoria de campaña actualiza los récords. La práctica restablece vidas, puntaje y tiempo en cada intento.

Los [prompts y criterios de arte](arte-voltix.md) documentan la portada y los fondos.

## Propuestas para probar

- **Público y dificultad.** Diseñar para personas que disfrutan los plataformas aunque tengan poca experiencia. Mostrar el primer peligro con espacio para reaccionar. Introducir cada amenaza en una situación fácil de leer antes de combinarla con otra. Conservar los puntos de recuperación del escape como apoyo durante el tramo más tenso.
- **Arte y sonido.** Mantener el estilo industrial y eléctrico. Probar una paleta y un detalle ambiental propios por sector. Reservar el contraste más alto para Voltix, las plataformas y las amenazas. Usar señales visuales y sonoras para anticipar peligros y confirmar acciones importantes.
- **Prueba con jugadores.** Observar si alguien que entra sin explicación entiende por qué huye, cómo se abre el primer portal y qué hacer al llegar al Núcleo. Registrar dónde duda, pierde vidas o se desorienta antes de ajustar la dificultad.

## Orden de trabajo

1. **Historia y fábrica.** Introducción y aspecto de los sectores ([#19](https://github.com/BACB14/Voltix/issues/19), [#18](https://github.com/BACB14/Voltix/issues/18)).
2. **Personajes y peligros.** Animar a Voltix y hacer más claras las señales de amenaza ([#15](https://github.com/BACB14/Voltix/issues/15), [#16](https://github.com/BACB14/Voltix/issues/16)).
3. **Escape y presentación.** Pulir la persecución, las transiciones y los resultados ([#13](https://github.com/BACB14/Voltix/issues/13), [#17](https://github.com/BACB14/Voltix/issues/17)).
4. **Accesibilidad y publicación.** Añadir la opción de reducir efectos intensos y validar la campaña y el paquete de Linux ([#14](https://github.com/BACB14/Voltix/issues/14)).

La [hoja de ruta #20](https://github.com/BACB14/Voltix/issues/20) reúne los criterios de cierre por fase. Queda por definir la duración objetivo de la demo, el balance de los sectores y qué forma tendría una versión posterior.

## Cómo trabajaremos cada fase

Adaptamos el ciclo de [ChatGPT Learn para juegos en navegador](https://learn.chatgpt.com/use-cases/browser-games) a la demo existente de Phaser, Vite y Electron.

1. **Definir una mejora jugable.** Especificar en su issue qué verá o hará el jugador y cómo comprobaremos que funciona.
2. **Construir y probar en navegador.** Probar la mejora desde su entrada normal en el juego. Revisar controles, tiempos, legibilidad y sonido según corresponda. Usar capturas cuando ayuden a comparar versiones.
3. **Iterar con lo observado.** Anotar en la issue las decisiones, los problemas encontrados y el resultado. Si generamos nuevos recursos con ImageGen, guardar sus prompts para mantener el estilo.
4. **Validar al cerrar.** Compilar y revisar la fase completa. Antes de promover una versión, validar en `test` con GitHub Actions y probar en Electron cuando el cambio afecte la versión de escritorio.

En la siguiente prueba con jugadores conviene observar si se entiende la diferencia entre puntos y voltaje, qué rutas eligen para los impulsores y si interpretan la señal del Núcleo antes de que dispare.
