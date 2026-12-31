<h1 align="center"><img src="dist/logo.svg" width="330" alt="Caos Porteño"></h1>

<p align="center"><strong>Cuatro semáforos, cinco barrios y 114 vehículos por hacer pasar.</strong><br>
Controlá una esquina de Buenos Aires. Evitá los choques, cuidá a los peatones y abriles paso a las ambulancias.</p>

<p align="center">
  <a href="https://github.com/valentin-ratti/caos-potenio/archive/refs/heads/main.zip"><strong>Descargar el juego en ZIP</strong></a>
  · <a href="index.html">Archivo único</a>
  · <a href="#controles">Controles</a>
  · <a href="#niveles">Niveles</a>
  · <a href="#desarrollo">Desarrollo</a>
</p>

## Cómo jugar

1. [Descargá el ZIP](https://github.com/valentin-ratti/caos-potenio/archive/refs/heads/main.zip), descomprimilo y abrí con doble clic el **`index.html` de la carpeta principal**. Ese archivo funciona sin internet y podés llevarlo solo a otra computadora.
2. Elegí **Jugar** para empezar en Palermo. La partida espera hasta que cambies el primer semáforo.
3. Tocá la luz marcada junto al taxi o apretá **←**. Se enciende el verde. También podés dar paso a los que llegan por la derecha con **→**.
4. Antes de abrir la calle perpendicular, cerrá las luces que sigan en verde y esperá a que termine de salir el último vehículo. Cada vehículo que despeja el cruce suma un punto.

Para descargar solamente el HTML, entrá en [index.html](index.html) y usá **Download raw file**. Si el navegador muestra código, guardalo con la extensión `.html` y abrí la copia descargada.

| Palermo · De día | Retiro · Tormenta |
| :---: | :---: |
| ![Un taxi y un auto azul cruzan en sentidos opuestos mientras las filas de arriba y abajo esperan.](media/palermo.webp) | ![Dos semáforos habilitan la calle horizontal. La alerta amarilla señala a un peatón en la senda inferior.](media/retiro.webp) |
| El auto azul sigue cruzando aunque su semáforo ya volvió a rojo. | Mantené en rojo la luz con el signo amarillo hasta que el peatón libere el carril. |

## Controles

Con el mouse o el dedo, tocá **el semáforo o la fila de vehículos**. Un toque abre el paso y otro lo cierra. Si la fila se vacía, la luz vuelve sola a rojo.

Con el teclado, elegí el lado **desde donde llegan** los vehículos. Por ejemplo, para el taxi que entra por la izquierda y viaja hacia la derecha, usá **←** o **A**.

| Vehículos que llegan desde | Flecha | Tecla |
| --- | :---: | :---: |
| Arriba | ↑ | W |
| Izquierda | ← | A |
| Abajo | ↓ | S |
| Derecha | → | D |

- Para **pausar**, usá el botón de pausa, `P` o `Esc`. Para seguir, tocá **Continuar** o repetí la tecla. Si cambiás de pestaña durante la partida, el juego se pausa.
- El botón del **parlante** activa o silencia las bocinas, las sirenas y los demás efectos.
- El botón de **ayuda (?)** de la portada explica las reglas dentro del juego.

## Niveles

Cada barrio se desbloquea al completar el anterior. Desde **Niveles** podés volver a practicar cualquier cruce habilitado. Si perdés, elegí **Reintentar** para repetir ese barrio.

| Nivel | Escenario | Ambiente | Vehículos | Qué conviene observar |
| ---: | --- | --- | ---: | --- |
| 1 | Palermo | Día | 12 | Probá abrir juntas las dos manos de una misma calle. |
| 2 | San Telmo | Atardecer | 18 | Las motos se acercan rápido y las ambulancias toleran menos espera. |
| 3 | Caballito | Lluvia | 22 | Aparecen peatones y colectivos. Con lluvia los vehículos avanzan más despacio. |
| 4 | Corrientes | Noche | 28 | Las filas crecen más rápido. Alterná las calles antes de que se llenen las barras. |
| 5 | Retiro | Tormenta | 34 | Reservá tiempo para que salga la parte trasera de cada colectivo. |

### Supervivencia en la 9 de Julio

Está disponible desde la primera partida. El objetivo es **mantener el cruce en funcionamiento el mayor tiempo posible**. Cada 23 segundos cambia el ambiente entre día, atardecer, lluvia, noche y tormenta. El tránsito se intensifica durante los primeros 115 segundos.

La portada muestra el mejor tiempo. Al entrar en **Supervivencia** también ves cuántos vehículos pasaron en esa partida.

## Qué significa cada aviso

| Señal | Cómo responder |
| --- | --- |
| Barra de espera en rojo y bocina | Habilitá esa fila cuando quede libre el cruce. Si se llena la barra, perdés por embotellamiento. |
| Cruz azul y sirena | Hay una ambulancia en la fila. Dale prioridad para evitar una demora crítica. |
| Signo amarillo y senda iluminada | Mantené el semáforo en rojo mientras el peatón ocupa ese carril. |
| «¡Atención! Se cruzan dos calles» | Cerrá una de las calles. Los vehículos que ya entraron siguen avanzando y pueden chocar. |

El progreso, el récord de Supervivencia, la cantidad de vehículos de esa partida y la preferencia de sonido se guardan en el navegador con la clave `caos.porteno.v1`. Si cambiás de dispositivo o de navegador, el historial queda en el anterior. El juego también funciona cuando el almacenamiento está bloqueado, aunque los datos pueden perderse al cerrar la página.

## Desarrollo

Para jugar alcanza con el archivo de la raíz. Para modificar el juego, trabajá en [dist/](dist/) y volvé a generar el HTML autónomo antes de compartirlo.

| Ruta | Contenido |
| --- | --- |
| [index.html](index.html) | Juego completo para abrir sin conexión. |
| [dist/index.html](dist/index.html) y [dist/style.css](dist/style.css) | Pantallas, estilos, indicadores y controles adaptables. |
| [dist/app.mjs](dist/app.mjs) | Menús, teclado, controles táctiles, audio, guardado y bucle principal. |
| [dist/traffic.mjs](dist/traffic.mjs) | Tránsito, semáforos, peatones, tiempos de espera, colisiones y metas. |
| [dist/street.mjs](dist/street.mjs) y [dist/art/](dist/art/) | Dibujo en Canvas 2D, vehículos, veredas, peatones, iluminación y lluvia. |
| [dist/fonts/](dist/fonts/) | Tipografía Poppins y [SIL Open Font License 1.1](dist/fonts/OFL.txt). |
| [tools/build.cjs](tools/build.cjs) | Integración de módulos, gráficos, estilos y fuentes en un único archivo. |
| [tests/road.mjs](tests/road.mjs) y [tests/offline.mjs](tests/offline.mjs) | Pruebas de tránsito y comprobación del HTML independiente. |

### Probar la versión modular

Desde la raíz del proyecto, con Python 3, ejecutá el siguiente comando y abrí [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

En Windows también podés usar `py`. En Linux y macOS, `python3`. Para detener el servidor usá `Ctrl+C`.

### Generar el HTML y ejecutar las pruebas

Con Node.js 20 o superior y npm, ejecutá desde la raíz del repositorio.

```sh
npm install
npm run build
npm test
npm run check
```

- `npm run build` genera el archivo autónomo de la raíz.
- `npm test` comprueba los cinco niveles, las cuatro causas de derrota, la separación entre los vehículos y cinco partidas de Supervivencia. También valida que los ocho recursos integrados coincidan con los originales.
- `npm run check` comprueba que el HTML esté actualizado y que pueda ejecutarse sin descargar archivos adicionales.

### Publicación web

Para un servidor estático, publicá el `index.html` de la raíz o el contenido completo de `dist/` con sus subcarpetas. El juego funciona sin servidor de aplicación ni base de datos.

Para habilitar GitHub Pages, elegí **Settings → Pages → Deploy from a branch**, rama **main** y carpeta **/ (root)**. Cuando termine la publicación, GitHub mostrará la dirección para jugar desde el celular o la computadora.
