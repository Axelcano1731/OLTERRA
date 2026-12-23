# Interfaz web

> Última actualización: 2026-12-10

La interfaz vive en `web/`: Vue 3 + TypeScript + Vite + Tailwind 4, la misma familia que
Converza (barra lateral azul noche, Inter) con acento propio. Es una SPA que habla con la API
por HTTP; no tiene lógica de negocio propia.

## Pantallas

| Ruta | Pantalla | Usa |
|---|---|---|
| `/entrar` (antes `/conectar`) | Entrar con usuario y contraseña (o con una llave de API, para integraciones) | `POST /v1/auth/login`, `GET /v1/me` |
| `/cambiar-clave` | Cambiar la contraseña; obligatoria con la inicial | `POST /v1/auth/password` |
| `/aprovisionar` | **Autorizar ONU**: con una sola OLT va directo a su pantalla; con varias, se elige | `GET /v1/olts` |
| `/usuarios` | **Usuarios** (solo admin): el nombre del ISP y sus usuarios. Crear (Olterra genera una contraseña inicial que se muestra una vez y obliga a cambiarla), cambiar el rol, deshabilitar (cierra sus sesiones) y restablecer la contraseña. Un admin no puede quitarse el rol ni deshabilitarse, y el ISP no se queda sin admin activo | `GET/POST /v1/users`, `PATCH /v1/users/{id}`, `POST /v1/users/{id}/password`, `PATCH /v1/tenant` |
| `/` | **Inicio**: buscador de clientes, la red de un vistazo (en línea, caídos, señal baja y alarmas, cada cifra lleva a su lista), cada OLT con su estado, **Autorizar ONU**, primeros pasos (solo si falta alguno) y el estado de la plataforma | `/health`, `/v1/monitoring/summary`, listas |
| `/olts`, `/olts/nueva` | OLT del ISP con su estado (**Sin consultar**, **Responde** o **Sin respuesta**: lo actualiza cada consulta o escritura), con **Consultar**, **Aprovisionar**, **Editar** y **Eliminar** en cada fila (el borrado pide confirmación y dice si hay que rotar el MikroTik), y alta con su **Marca** (VSOL, HSGQ o BCD; las dos últimas son de solo lectura y no muestran **Aprovisionar** ni **Cambiar clave**) y credenciales cifradas, que nunca se vuelven a mostrar. Con una VSOL nueva se dejan usuario y clave vacíos y el servidor usa los de fábrica (aviso para cambiarlos); la clave de enable la pone el cliente | `GET/POST /v1/olts`, `GET /v1/olts/defaults`, `DELETE /v1/olts/{id}` |
| `/olts/:id/editar` | Corregir lo que Olterra tiene guardado: marca, modelo, firmware, IP, **acceso a la CLI (SSH o Telnet)**, puertos y credenciales (incluida la de enable); las claves se vuelven a cifrar y la bitácora solo anota cuáles cambiaron. No toca la OLT: para eso está **Cambiar clave** | `PATCH /v1/olts/{id}` |
| `/olts/:id/clave` | **Cambiar la clave en la OLT** (acceso, enable o las dos, cada una repetida): Olterra la pone, entra con ella en otra sesión y solo entonces la guarda en la OLT y en su bóveda; se ven los pasos con ✓ y los cambios anteriores. Si no puede entrar con la nueva no guarda nada y dice si la anterior sigue sirviendo | `POST /v1/olts/{id}/password`, `/v1/provision-jobs/{id}`, `/v1/olts/{id}/provision-jobs?kind=olt_password` |
| `/olts/:id` | Detalle: consultas de solo lectura con atajos, resultado interpretado, historial. **Aprovisionar**, **Respaldos**, **Editar**, **Cambiar clave**, **Eliminar** y un enlace a su bitácora | `/v1/olts/{id}/commands`, `/queries`, `/plans`, `/v1/plans/{id}` |
| `/olts/:id/respaldos` | **Respaldos** de la configuración: la lista (automático o a pedido, "Sin cambios" o +agregadas −quitadas), **Respaldar ahora** (se abre solo al terminar), **Cambios** (diferencia con el anterior, en colores) y **Completa**, y **Descargar** como `.txt`. Las claves salen tapadas | `/v1/olts/{id}/backups`, `/v1/backups/{id}`, `/v1/backups/{id}/diff` |
| `/clientes` (antes `/monitoreo`) | **Clientes**: cifras que filtran (en línea, caídos, señal baja; alarmas lleva a su página), cada OLT (filtra al tocarla) y la tabla con buscador (nombre, serial o posición `1/12`) y filtros, que van en la URL (`?olt=…&estado=offline&q=…`). Cada fila: cliente y serial, dónde, estado, señal, velocidad de bajada ahora y desde hace cuánto; toda la fila abre la ficha. **Autorizar ONU** y **Actualizar ahora**; se refresca sola cada 30 s | `/v1/monitoring/summary`, `/v1/monitoring/onus`, `/v1/olts/{id}/monitoring/poll` |
| `/clientes/:olt/:pon/:onu` | **Ficha del cliente**: nombre, estado, señal y alarmas abiertas arriba, con **Renombrar** (en Olterra y, si se marca, en la OLT sin espacios ni tildes), **Reiniciar**, **Eliminar** (con confirmación) y **⋮** (Cambiar perfiles en HSGQ, Copiar como plan en VSOL). Pestañas: **Resumen** (estado, señal, consumo de hoy, velocidad ahora, señal de 24 h y alarmas recientes), **Señal** (24 h, 7 o 30 días), **Consumo** (hoy, 7 días, el mes y el plan del cliente; **Velocidad** en Mbps como MRTG con la raya del plan, máximo, promedio, actual y tiempo al tope, o **Consumo (GB)** por hora o por día con tabla; la BCD no lo entrega), **Internet y Wi‑Fi** (la **sesión en el MikroTik** en las 3 marcas: usuario PPPoE —por el nombre o a mano—, IP, MAC, tiempo conectado y plan de su cola; en VSOL además lo que reporta la ONU, sin claves, y cambiar el PPPoE y el Wi‑Fi), **Equipos** (MAC), **Alarmas** (30 días) y **Técnico** (óptica, distancia, puertos, versión y detalle según la marca). La pestaña va en la URL (`?pestana=…`) | `/v1/monitoring/onus/{olt}/{pon}/{onu}`, `…/traffic`, `PUT …/name`, `/v1/olts/{id}/queries`, `/onus/description`, `/onus/reboot`, `/onus/delete`, `/onus/profiles`, `/onus/wifi`, `/onus/pppoe` |
| `/alarmas` | **Alarmas**: abiertas (críticas primero) o el historial, por OLT; cada una lleva a la ficha de su ONU o a los clientes de su OLT o PON. Se refresca sola cada minuto | `/v1/alarms`, `/v1/olts` |
| `/mapa` | **Mapa FTTH** (MapLibre, teselas de OpenFreeMap): modos **Ver** (tocar una caja, cable, poste u OLT abre su detalle), **Caja**, **Cable** (puntos, deshacer, terminar con doble toque), **Poste**, **Ubicar OLT** y **Factibilidad** (radio de 150 m a 1 km). La caja muestra sus puertos con el cliente, su estado y su señal; **Asignar** busca el cliente entre las ONU del monitoreo. Las cajas se pintan con la leyenda (clientes caídos, sin puertos, con puertos, empalme/ODF). Sin `map:write` solo se ve y se busca factibilidad | `/v1/map`, `/v1/map/config`, `/v1/map/boxes`, `/v1/map/cables`, `/v1/map/poles`, `/v1/map/olts/{id}/location`, `/v1/map/feasibility`, `/v1/monitoring/onus` |
| `/bitacora` | **Bitácora** (solo con el permiso `audit:read`, es decir admin): quién hizo qué, cuándo y desde dónde, con lo que cambió (antes → después); filtros por OLT y por tipo y **Ver más** | `GET /v1/audit`, `GET /v1/olts` |
| `/olts/:id/aprovisionar` | **Autorizar ONU** en esa OLT: al abrir busca sola en todos los PON (ONU nuevas) y lee la lista de clientes. En VSOL, **Autorizar** pide solo nombre del cliente (tildes y espacios se arreglan), plan, PPPoE y WiFi (las claves a la vista, sin campo de contraseña, para que el navegador no meta ahí un usuario y clave guardados): el resto lo hace el trabajo de alta y se ven los pasos con ✓. En HSGQ y BCD pide el nombre, la posición (la primera libre) y los perfiles de línea y de servicio de la OLT, ya puestos con los de la última alta (o los fijados en **Editar OLT**). Si la ONU no acepta el PPPoE ni el WiFi desde la OLT (VSOL V422), el alta termina en verde y lo dice. Si el serial ya está registrado en otra posición de la OLT (según el monitoreo), la tarjeta lo avisa (`SerialTakenNotice`) y, con el registro viejo caído, **Mover aquí** lo quita en el mismo paso del alta (`replace`); en línea no se deja. Los errores conocidos de la OLT salen en palabras (`explainOltError` en `lib/oltText.ts`). **Últimas altas** guarda el resultado. Cada cliente de la OLT abre su ficha (y en VSOL tiene además Internet y WiFi con un plan) | `POST /v1/olts/{id}/onus/scan`, `/onus/authorize`, `/onus/authorize-profiles`, `/onus/configure`, `/v1/provision-jobs/{id}`, `/v1/olts/{id}/provision-jobs` |
| `/plantillas`, `/plantillas/nueva`, `/plantillas/:id` | **Planes** (plantillas de aprovisionamiento): se copian de un cliente que ya navega ("Copiar como plan" en Aprovisionar abre esta pantalla y lee la ONU sola) o se llenan a mano; formulario para el caso de una VLAN y JSON para lo demás. **Gestión remota de la ONU**: firewall, ping, servicios abiertos desde internet (selección múltiple) y usuario y contraseña de administración de la ONU (y la cuenta normal del cliente, activa o desactivada). Las contraseñas se escriben y no se vuelven a mostrar ("Guardada"); avisa si se abre la web sin poner la de administración | `/v1/provision-templates`, `/queries` |
| `/tunel` | MikroTik en el túnel: alta con su versión de RouterOS (7 → WireGuard, 6 → SSTP), rotación y cambio de versión; el script se muestra una sola vez | `/v1/tunnel/routers` |
| `/conciliacion`, `/conciliacion/nueva`, `/conciliacion/:id` | Historial, nueva (archivos o demo) y detalle con filtros y CSV | `/v1/reconciliations` |
| `/manual` | **Manual de uso**: capítulos por pantalla con pasos, consejos, tablas, problemas frecuentes y glosario; buscador (sin tildes ni guiones: "senal" encuentra "Señal", "wifi" encuentra "Wi‑Fi"), índice que resalta el capítulo que se lee, atajos a lo más buscado e **Imprimir o guardar en PDF**. Cada capítulo va en `#ancla` (`/manual#clientes`) | Nada: el texto está en `web/src/lib/manual.ts` |

La barra lateral va por tareas: arriba lo del día a día (Inicio, Clientes, Autorizar ONU,
Alarmas con el número de abiertas, Mapa FTTH), luego **Red** (OLT, Túnel), **Ajustes** (Planes,
Usuarios, Conciliación, Bitácora) y **Ayuda** (Manual), y un buscador de clientes que lleva a
Clientes con la búsqueda puesta. Se ven, sin abrirse, los módulos que vienen según el plan (app
de campo).

## Manual de uso

- **El texto vive en `web/src/lib/manual.ts`**: capítulos con temas y bloques (párrafo, pasos,
  lista, consejo, cuidado, tabla). Los nombres de botones y pestañas van entre `**` y salen en
  negrita sin `v-html`. **Si cambia un texto de una pantalla, cambia en el manual en el mismo
  PR.**
- **El botón Ayuda** (`HelpLink.vue`, en `PageHeader` y en la ficha del cliente) abre el
  capítulo de la pantalla según `web/src/lib/manualHelp.ts`, que va aparte para que el texto
  del manual solo se descargue al abrirlo.
- `manual.test.ts` falla si una ruta nueva de `router.ts` no tiene capítulo, si un atajo apunta
  a un tema que no existe, si una negrita queda abierta o si una tabla tiene filas cojas.
- Para imprimir, el menú y los controles llevan `print:hidden`.

## Cómo habla con la API

- **Mismo dominio, sin CORS.** En producción Caddy sirve la interfaz y pasa `/v1`, `/health`,
  `/docs` y `/openapi.json` a la API. En desarrollo hace lo mismo el proxy de Vite.
- **Tipos a mano.** `web/src/api/types.ts` refleja `src/olterra/api/schemas.py`: si cambia un
  esquema, cambia ahí en el mismo PR.
- **Errores.** El cliente (`web/src/api/client.ts`) muestra el `detail` de FastAPI tal cual
  (ya viene en español) y arma un texto legible con los errores de validación. Un 401 cierra
  la sesión y vuelve a `/conectar`.
- **Consultas a la OLT.** `POST /queries` responde 202 con el id del plan; la interfaz pregunta
  por el plan cada 1 a 3 s hasta que el ejecutor devuelve el resultado, y avisa si tarda.

## Sesión

Se entra con **usuario y contraseña** (`/entrar`). La llave de API sigue sirviendo para
integraciones (n8n, scripts): en la misma pantalla, "Entrar con una llave de API".

- Los usuarios los crea el administrador (`./olterra.sh usuario`, ver DESPLIEGUE.md) con una
  contraseña inicial que **hay que cambiar al entrar**: mientras tanto la API solo deja ver quién
  es, cambiarla o salir, y la interfaz manda a `/cambiar-clave`.
- La sesión es un token `ols_…` (mismo diseño que las llaves: el tenant va adentro y se valida
  bajo RLS). Dura 12 horas, o 30 días con "mantener la sesión"; queda en `sessionStorage` o
  `localStorage` como la llave. Salir la cierra también en el servidor.
- Roles: `admin` (todo), `tecnico` (consultar y aprovisionar) y `lectura` (solo consultar).
- Contraseñas con scrypt; 5 intentos fallidos bloquean la cuenta 15 minutos y hay un tope de
  intentos por IP. Usuario inexistente y contraseña equivocada responden igual.
- Pendiente: cookie `HttpOnly` en vez de almacenamiento del navegador, 2FA e identidad común con
  ISPWatch y Converza (ARQUITECTURA, A.10).

## Seguridad

- Nada de `v-html` (regla de ESLint): todo texto que llega de la API se pinta escapado.
- La CSP la pone el servidor (Caddy): solo scripts, estilos y fuentes del mismo origen. La
  fuente Inter va dentro del build; no hay llamadas a terceros.
- El script del túnel trae la llave privada del router: vive solo en memoria mientras se
  muestra y no se guarda en el navegador.
- Las credenciales de la OLT solo viajan al crearla; la API nunca las devuelve.

## Desarrollo

```powershell
cd web
npm install
npm run dev            # http://localhost:5173, con la API en :8000 (o OLTERRA_API_URL)
npm run lint           # ESLint (con reglas de tipos)
npm run format:check   # Prettier (npm run format para aplicarlo)
npm run typecheck      # vue-tsc
npm test               # Vitest
npm run build          # dist/ para producción
```

Requiere Node 22.12 o superior (CI y la imagen usan Node 24).

## Convenciones

- Identificadores en inglés; textos en español, cortos y en segunda persona ("Agrega tu OLT").
- Colores como variables en `web/src/styles.css`; el modo oscuro sigue al sistema y solo
  redefine esas variables.
- El logo es `Logo.vue` (ícono y nombre) y el símbolo suelto `BrandSymbol.vue`; los favicon,
  los íconos del celular y los archivos de marca están en `web/public`. Ver
  [MARCA.md](MARCA.md).
- Piezas reutilizables en `web/src/components`; lógica pura (con pruebas) en `web/src/lib`.
- Sin librería de componentes: Tailwind y unos pocos componentes propios alcanzan por ahora.

## Lo que viene

- Mapa FTTH (fase 2): MapLibre con teselas licenciadas (MapTiler o Esri), no Google.
- Monitoreo (fase 1); acciones masivas y mover ONU de puerto.
- Login de usuarios cuando se decida el proveedor de identidad.
