<picture>
  <source media="(prefers-color-scheme: dark)" srcset="web/public/brand/olterra-logo-dark.svg">
  <img src="web/public/brand/olterra-logo-light.svg" alt="Olterra" height="56">
</picture>

# Olterra

**Tu OLT, tu fibra y tus clientes en un solo mapa.**

Gestión de OLT VSOL y mapa FTTH en un solo modelo de datos, amarrados al CRM del ISP
(ISPWatch, WispHub, Mikrowisp). Tercera pieza del ecosistema ISPWatch + Converza.

Estado: **fase 0** (esqueleto técnico, laboratorio y pilotos). Plan completo en
[docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Qué hay hoy

| Pieza | Estado |
|---|---|
| Conciliación OLT ↔ MikroTik ↔ CRM (`olterra-conciliar`) | Lista para demo con pilotos: 13 tipos de descuadre con acción sugerida; lee CSV/Excel, export de RouterOS, API de RouterOS, API de socios de ISPWatch y capturas de OLT |
| Captura de laboratorio (`olterra-capture`) | Lista: corre el catálogo de lectura y deja salidas listas para volverse pruebas |
| Driver VSOL GPON | Catálogo de 51 comandos con su fuente, parsers tolerantes, OIDs del MIB, matriz de capacidades por modelo. **Sin verificar en laboratorio** |
| Ejecutor genérico + NATS JetStream | Listo: colas por OLT con prioridad, una sesión por OLT, credenciales selladas, deduplicación |
| Túnel + NAT 1:1 para MikroTik | WireGuard para RouterOS 7 y SSTP para RouterOS 6. Concentrador andando en el CHR (compartido con ISPWatch) y la plataforma conectada |
| API FastAPI + PostgreSQL/PostGIS con RLS | Esqueleto: OLT, consultas de lectura con su catálogo e historial, túnel, conciliación (JSON, archivos o demo), planes |
| Despliegue (`deploy/produccion/`) | Andando en un droplet de DigitalOcean: Caddy con HTTPS, respaldos diarios que se prueban restaurando; todo con `./olterra.sh`. Se actualiza solo desde `main` cuando el CI queda en verde. La base es la de Supabase de ISPWatch y Converza, en el esquema propio `olterra` (ARQUITECTURA A.13). CI lo instala de punta a punta en cada PR |
| Interfaz web (`web/`) | Lista para pilotos: entrar con usuario y contraseña, aprovisionar, planes, OLT (con cambio de clave), túnel, conciliación |
| Respaldo y bitácora | La configuración de cada OLT se respalda sola cada día (y a pedido), cifrada, con las diferencias entre versiones; la bitácora muestra quién hizo qué, cuándo y desde dónde |
| Cambio de clave de la OLT | La de acceso y la de enable desde Olterra: la pone sin guardar, entra con ella en otra sesión y solo entonces la guarda en la OLT y en la bóveda. Si algo falla, nada queda guardado. Validándose en la OLT del laboratorio |
| Aprovisionamiento de ONU | En un solo flujo: Olterra busca las ONU nuevas en todos los PON; el operador pone nombre del cliente, plan y PPPoE, y el alta (posición libre, servicio, esperar la conexión, WAN y WiFi según el modelo, señal) avanza sola. Planes copiados de un cliente que ya navega. Validándose en la OLT del laboratorio |
| Monitoreo y alarmas | Cada 5 minutos Olterra lee el estado y la señal de cada ONU: en línea, caídas (sin luz, sin energía, desconectada), señal baja o alta, caídas de PON con su causa probable y OLT sin respuesta. Historial de señal de 30 días. Faltan los avisos por Telegram/correo/WhatsApp |
| Mapa FTTH | Mapa con la OLT, cajas NAP/CEO/ODF, cables y postes; cada cliente en su puerto NAP con su estado y señal del monitoreo; factibilidad (cajas con puertos libres cerca de un punto). Falta importar KMZ, fusiones y presupuesto óptico |
| App de campo | Fase 3 |

## Probarlo en un minuto

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -e ".[dev]"
.venv\Scripts\olterra-conciliar demo
```

Abre el HTML que queda en `reportes/`: es la demo de conciliación con datos sintéticos.

La interfaz web necesita la API corriendo (ver el manual del desarrollador) y Node 22.12+:

```powershell
cd web; npm install; npm run dev      # http://localhost:5173
```

## Documentación

| Documento | Qué tiene | Se actualiza cuando cambia… |
|---|---|---|
| [ARQUITECTURA.md](docs/ARQUITECTURA.md) | El plan y las decisiones de implementación (Anexo A) | Diseño, stack, integraciones, despliegue |
| [LABORATORIO.md](docs/LABORATORIO.md) | Protocolo de la fase 0: preparar la OLT, capturar, revisar, preguntas abiertas | Lo que se prueba en el laboratorio |
| [DRIVERS_VSOL.md](docs/DRIVERS_VSOL.md) | Comandos, SNMP, capacidades por modelo y sus fuentes | Un comando, parser u OID |
| [DRIVERS_HSGQ_BCD.md](docs/DRIVERS_HSGQ_BCD.md) | Drivers de solo lectura HSGQ-G008 y BCD-1508GS: comandos y diferencias | Un comando o parser de esas marcas |
| [BASE_DATOS.md](docs/BASE_DATOS.md) | Roles, RLS, tablas, cómo sumar una tabla | Una migración |
| [DESPLIEGUE.md](docs/DESPLIEGUE.md) | Producción: servidor, dominio, `./olterra.sh`, respaldos, túnel y seguridad | `deploy/produccion/`, imágenes, variables de producción |
| [INTERFAZ.md](docs/INTERFAZ.md) | Pantallas, cómo habla con la API, sesión, seguridad y comandos de la interfaz | Una pantalla, un endpoint que usa, la sesión |
| [MANUAL_DESARROLLADOR.md](docs/MANUAL_DESARROLLADOR.md) | Instalación, pruebas, variables, herramientas | Entorno, comandos, pruebas |
| [MARCA.md](docs/MARCA.md) | Logo, colores, archivos de marca y cómo usarlos | El logo, un color de la marca o un archivo de `web/public/brand` |
| [CHANGELOG.md](CHANGELOG.md) | Versiones | Cada versión |

La documentación se actualiza en el mismo cambio que el código.
