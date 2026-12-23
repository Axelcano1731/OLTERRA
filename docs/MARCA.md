# Marca de Olterra

El logo, sus colores y los archivos listos para usar. Los archivos están en
[`web/public/brand/`](../web/public/brand/) y la app los sirve en `/brand/…`.

## La idea

**Olterra = OLT + terra.** El aro es el territorio que cubre el ISP (y la "O" del nombre).
Adentro va un splitter: la OLT, a la izquierda, reparte la fibra a tres ONU. Es lo que hace el
producto: la fibra que sale de la OLT y llega a cada casa, sobre un mapa.

| Producto | Qué hace | Color | Símbolo |
|---|---|---|---|
| ISPWatch | CRM y monitoreo del ISP | Azul a cian | Nodos de red unidos, con un visto bueno |
| Converza | WhatsApp y atención | Verde | Burbuja de chat |
| **Olterra** | OLT y mapa FTTH | **Índigo a lavanda** | **Aro con un splitter adentro** |

Los tres comparten el ícono en un cuadro de esquinas redondeadas, el símbolo en blanco, trazos de
puntas redondas y el azul noche de fondo. Cada uno tiene su propio color.

## Colores

| Nombre | Hex | Uso |
|---|---|---|
| Índigo profundo | `#1F3BEF` | Inicio del degradado (esquina de abajo a la izquierda) |
| Índigo Olterra | `#4B5CF7` | Centro del degradado; el color de la marca cuando va uno solo |
| Lavanda | `#948DFD` | Final del degradado (esquina de arriba a la derecha) |
| Azul noche | `#0F1A2E` | Nombre sobre fondo claro, barra lateral, logo de un solo color |
| Blanco | `#FFFFFF` | Símbolo dentro del ícono, nombre sobre fondo oscuro |

El degradado va en diagonal, de abajo a la izquierda hacia arriba a la derecha.

En la interfaz, los botones y enlaces usan `#4F5BD5` (y `#8B93FF` en modo oscuro), definidos en
[`web/src/styles.css`](../web/src/styles.css). Son de la misma familia del índigo pero cumplen el
contraste mínimo sobre los fondos suaves de la app. El índigo puro de la marca queda para el logo.

La letra es **Inter SemiBold** (600), con letras un poco más juntas (−2,5 %), la misma de la
interfaz.

## Archivos

| Archivo | Para qué |
|---|---|
| `olterra-logo-light.svg` / `.png` | Logo con nombre sobre fondo claro (documentos, propuestas, correos) |
| `olterra-logo-dark.svg` / `.png` | Logo con nombre sobre fondo oscuro (presentaciones, fondos azul noche) |
| `olterra-logo-mono.svg` | Un solo color, azul noche: sellos, impresión en blanco y negro, grabados |
| `olterra-icon.svg` / `olterra-icon-1024.png` | El ícono solo: foto de perfil (WhatsApp, redes), tiendas de apps |
| `olterra-symbol.svg` | El símbolo sin cuadro, en degradado, sobre fondo claro |
| `olterra-symbol-white.svg` | El símbolo sin cuadro, en blanco, sobre fondo oscuro o foto |

En la raíz de `web/public/` están los íconos del navegador: `favicon.svg` (pestañas),
`favicon.ico` (16, 32 y 48 px), `apple-touch-icon.png` (iPhone), `icon-192.png`, `icon-512.png`,
`icon-maskable-512.png` (Android) y `manifest.webmanifest`.

Los PNG tienen fondo transparente, salvo `apple-touch-icon.png` e `icon-maskable-512.png`, que
llenan todo el cuadro porque el sistema les recorta las esquinas.

## Cómo usarlo

- Deja alrededor del logo un espacio libre de al menos la mitad del alto del ícono.
- Tamaño mínimo: ícono de 16 px en pantalla; logo con nombre de 24 px de alto (8 mm impreso).
- Sobre fotos o fondos con mucho color, usa el ícono (que lleva su propio fondo) o el símbolo
  en blanco.
- No cambies los colores, no le pongas sombras ni contornos, no lo estires y no separes el
  splitter del aro.
- No uses el azul-cian de ISPWatch ni el verde de Converza en el logo de Olterra.

## Cómo está hecho

Todo sale de la misma geometría, en una rejilla de 64 × 64 con centro en (32, 32):

| Pieza | Medida |
|---|---|
| Cuadro | 64 × 64, esquinas de radio 14 |
| Aro | Radio 20,9, trazo 4,6 |
| OLT | Círculo en (20,2; 32), radio 4,6 |
| Splitter | Trazo 2,1; se abre en x = 28 con dos curvas hacia arriba y hacia abajo |
| ONU | Arriba (42,1; 21,2) y abajo (42,1; 42,8) con radio 3,4; al medio (45,1; 32) con radio 3,7 |

En la app, el símbolo es [`BrandSymbol.vue`](../web/src/components/BrandSymbol.vue) y el ícono con
el nombre es [`Logo.vue`](../web/src/components/Logo.vue). El reporte de conciliación lleva una
copia del ícono dentro del HTML porque se abre suelto. Si cambia la geometría, cambia en los
tres lugares y en los archivos de `web/public/`.

`favicon.svg` usa trazos y nodos más gruesos (aro 5,8; splitter 3; OLT 5,4; ONU 4,2 y 4,4) para
que se lea en una pestaña de 16 a 32 px. Desde 48 px se usan las medidas normales.

El nombre de los logos está convertido a trazos (no necesita la letra instalada), con el mismo
tamaño y separación que en la barra lateral de la app.
