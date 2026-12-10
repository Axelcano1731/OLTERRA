# Driver VSOL GPON

> Última actualización: 2026-10-27 · Código: `src/olterra/drivers/vsol_gpon/`

Cubre la serie V1600G (V1600G0-B, V1600G1, V1600G1B, V1600G2, V1600GS…). La sintaxis sale
del manual público y de fuentes abiertas, y cada comando lleva `verified=False` hasta que una
captura real lo confirme (ver [LABORATORIO.md](LABORATORIO.md)). **Desde el 2026-10-03 hay una
captura real: V1600G0-B con firmware V1.4.8R** (`tests/fixtures/vsol-gpon/V1600G0-B/`), que
verifica 26 comandos con la sintaxis del catálogo y 3 con la sintaxis propia de ese modelo
(abajo). El resto, y todos los demás modelos, siguen sin verificar.

## OLT de 8 PON de Tocaima, V1.1.9R (2026-10-27)

Captura de una OLT en producción por Telnet desde la red del ISP
(`tests/fixtures/vsol-gpon/desconocido-8pon/V1.1.9R/`, con nombres, usuarios PPPoE y seriales
reemplazados). `show version` no dice el modelo ("eight gpon olt platform"): hay que leerlo en
la etiqueta del equipo. Los 34 comandos de lectura responden; lo distinto:

- `show onu state` numera las ONU `1/1/<pon>:<onu>` y no `GPON0/<pon>:<onu>`.
- `show pon onu all rx-power` pone `0.00` a las ONU desconectadas: se toma como "sin lectura"
  (sin esto, el monitoreo levantaba una alarma falsa de señal alta).
- `show running-config onu N` no trae la línea `onu add` (el serial solo está en la
  configuración completa) y el servicio sale con `cos N/A`.
- `show pon {pon} statistics` se acepta y no devuelve nada.
- **SSH no sirve con los usuarios de la CLI**: es un OpenSSH 7.3 que autentica contra los
  usuarios internos del sistema; el de la web/Telnet (y los de fábrica) los rechaza. Olterra
  entra a esta OLT por Telnet (`cli_protocol = telnet`, ver DESPLIEGUE 6.1.1). Además traía
  `Deny ssh 0.0.0.0 0.0.0.0` en `show login-access-list`, que no sale en la configuración.
- La WAN de las ONU se guarda como `pri wan_conn index … route tr069_internet nat enable pppoe
  proxy disable user … pwd … mode auto` (la VLAN en otra línea, `vlan enable vid 109 pri 0`), no
  como `pri wan_adv` de la V1600G0-B. Cambiar el PPPoE reescribe esa línea con sus mismas
  opciones (`onu.pppoe_change`); el WiFi se pone con `onu.wifi_set` y desde ahí lo guarda la OLT.
  Los dos se probaron en producción el 2026-10-31 reescribiendo los mismos valores de un cliente
  (quedó conectado y con su misma red) y siguieron iguales después de reiniciar la ONU.
- **La V422 no habla los comandos privados** (`pri`): ninguna de las 23 de la OLT 2 tiene
  `pri equid` ni WAN en la OLT, y `show onu N pri wan_conn` responde `Unsupport private
  protocol`. Su PPPoE vive en la ONU. Las V212 sí (16 de 16 con `pri equid`, 7 con PPPoE en la
  OLT). El alta con un plan con PPPoE termina en verde y lo dice (2026-12-05).
- **La ONU devuelve las claves en claro** por los comandos privados (`show onu N pri wan_conn`
  trae `pppoePassword` y la línea `… pwd <clave>`; `show onu N pri wifi_ssid 1`, `Preshared Key`):
  el ejecutor las tapa (`security/masking.py`) antes de que salgan; la configuración de la OLT
  las guarda tapadas (`pwd ******`). Una ONU que no es VSOL responde `Unsupport private
  protocol`.
- La sintaxis que el manual da para `onu.optical`, `onu.description`, `pon.statistics` y
  `profile.list` la rechazan esta OLT y la V1600G0-B; la que aceptan las dos pasó a ser la del
  catálogo para todos los modelos.

## V1600G0-B V1.4.8R: lo que se aprendió en laboratorio (2026-10-03)

**Sintaxis distinta del manual** (hoy es la del catálogo para todos, ver la sección de Tocaima):

| Llave | Manual | V1600G0-B V1.4.8R |
|---|---|---|
| `onu.optical` | `show onu {onu} optical-info` | `show onu {onu} optical_info` (guion bajo) |
| `onu.description` | `show onu {onu} description` | `show onu {onu} desc` |
| `pon.statistics` | `show pon statistics` | `show pon {pon} statistics` |

**No existe en este firmware** `show profile {kind} all` (`profile.list`): los perfiles están
en modo PON y como `show profile dba`, `show profile onu`, `show profile srv`… (con `id`,
`name` o `running-config`). Queda para la fase 1 (plantillas de autorización).

**La CLI posiciona las columnas con el cursor**: cada celda se imprime como `
` + `ESC[<n>C`
(vuelve al inicio y avanza `n` columnas). Quien borre las secuencias ANSI y trate cada `
`
como "sobrescribir desde el inicio" pierde todo menos la última celda. Olterra lo emula
(`executor/cli.py`, `_render_line`). Los parsers de `show onu info`, `show onu state` y
`show pon onu all rx-power` dependen de esto.

**Otros hechos de esa OLT:**

- `show version` trae `Olt Serial Number` y `Olt Device Model`: el serial también empieza con
  `V`; el modelo es el segundo.
- Los usuarios de la web y los de la CLI son distintos, y la clave de `enable` es otra más.
- La descripción de cada ONU (el nombre del cliente) se ve en `show interface brief` y en
  `show onu <n> desc`; en `show running-config onu <n>` (`onu.service_config`) viene además el
  usuario PPPoE de la WAN, con la clave tapada (`pwd ******`). Es dato personal: las capturas
  del repo lo reemplazan.
- Comandos nuevos que la ayuda `?` mostró y que el catálogo todavía no usa: `show onu <n> ber`,
  `show onu <n> statistics`, `show pon transceiver-info`, `show pon rx_power`.
- Una OLT con 57 ONU respondió `show onu info` y `show onu state` en menos de un segundo.

## Aprovisionamiento (V1600G0-B)

La receta de un alta sale de cómo la propia OLT guarda sus ONU (`show running-config onu N`):

```
onu add N profile <perfil> sn <serial>
onu N desc <descripción>
onu N profile onu <perfil>                              (solo si difiere del de 'onu add'; la G0-B lo rechaza)
onu N tcont 1 name INTERNET dba <perfil DBA>
onu N gemport 1 tcont 1 gemport_name INTERNET          (la OLT agrega "portid")
onu N gemport 1 traffic-limit downstream <perfil>
onu N service ser_1 gemport 1 vlan <vlan>
onu N service-port 1 gemport 1 uservlan <vlan> vlan <vlan> new_cos 0
onu N pri wan_adv add route                             (WAN PPPoE en la ONU)
onu N pri wan_adv index 1 route mode internet mtu 1492
onu N pri wan_adv index 1 route ipv4 pppoe proxy disable user <u> pwd <clave> mode auto nat enable
onu N pri wan_adv index 1 vlan tag wan_vlan <vlan> 0
onu N pri wan_adv index 1 bind lan1 lan2 … ssid1
onu N pri wifi_ssid 1 name <ssid> hide disable auth_mode wpa2psk encrypt_type tkipaes shared_key <clave> rekey_interval 0
onu N pri username admin_control enable <usuario> <clave> user_control disable
                                                        (o: user_control enable <usuario> <clave>)
onu N pri firewall level low                            (gestión remota)
onu N pri acl ping control enable lan enable wan enable ipv4_control disable ipv6_control disable
onu N pri acl http control enable lan enable wan enable ipv4_control disable ipv6_control disable
…                                                       (telnet, ftp, https, tftp, ssh: wan enable o disable)
write
```

- `drivers/vsol_gpon/provisioning.py`: `TemplateBody` (lo común a un plan), `ClientData` (lo de
  cada cliente), `authorize_calls` (la receta) y `parse_onu_running_config` ("copiar una ONU").
  Una prueba regenera el alta de la ONU 3 de la captura y la compara línea por línea con lo que
  la OLT guardó.
- Las claves PPPoE y WiFi van en la credencial sellada; el paso lleva `{{secret:pppoe_password}}`
  y `{{secret:wifi_key}}`. No pueden llevar espacios ni `?` (la CLI abriría la ayuda); el SSID
  tampoco lleva espacios.
- **Dos fases** (laboratorio 2026-10-07): `pri equid` entra con la ONU recién autorizada, pero la
  WAN responde `Unsupport private protocol` hasta que la ONU se conecta. El alta de la interfaz
  autoriza y guarda primero; la WAN y el WiFi van cuando `show onu state` dice `working`.
- **Equipment ID**: el autofind puede decir `NULL` (2026-10-08, una V824 recién conectada). No es
  un modelo: con `pri equid NULL` la OLT guardó `pri equid MONUVPRI` y la ONU no tomó la WAN (se
  quedó con la que traía de antes). `real_equipment_id` descarta `NULL`, `N/A` y parecidos, y con
  la ONU conectada manda el `Equipment ID` de `show onu detail-info N`, que es el real.
- **WAN repetida**: antes de configurar se lee `show running-config onu N`; si ya tiene la WAN del
  plan (`pri wan_adv index 1 route …`), un "Internet y WiFi" repetido la reescribe sin otro
  `pri wan_adv add route`.
- Los puertos de la WAN se adaptan al modelo con `show onu N capability` (`Ethernet UNI
  number`): una V422 tiene 2 LAN, una V824 4. `show onu detail-info N` da el `Equipment ID`.
- `show interface brief` da en una lectura los PON de la OLT y cada ONU con su descripción y si
  está arriba (la descripción larga empuja la columna de estado: se lee desde el final).
- **Gestión remota** (sección `management` del plan): nivel de firewall (`disable`, `low`,
  `middle`, `high`) y qué responde desde internet. Cada servicio (ping, telnet, ftp, http, https,
  tftp, ssh: la ayuda `onu N pri acl ?` de la V1600G0-B) se manda explícito: `wan enable` si el
  plan lo abre, `wan disable` si no, así un "Internet y WiFi" repetido también cierra lo que se
  quitó. Desde la LAN todo queda abierto. `port N` es opcional (la ayuda lo confirma) y no se
  manda.
- **Cuentas de la ONU** (`management.admin_user` / `user_account`): la ayuda de la V1600G0-B
  (2026-10-08) da `onu N pri username admin_control enable <usuario> <clave> user_control
  {disable | enable <usuario> <clave>}`; `user_control` es obligatorio. Van antes del firewall y
  de abrir la web. Las claves se guardan cifradas en el plan (`provision_templates.secrets`) y
  viajan como `{{secret:onu_admin_password}}` / `{{secret:onu_user_password}}`. Si la OLT las
  muestra en `show running-config`, `redact` las tapa (la segunda palabra tras
  `admin_control enable` / `user_control enable`). Falta confirmar en la ONU 6 qué hace
  `user_control disable` (si apaga la cuenta normal o solo no la toca).
- La OLT guarda la clave PPPoE tapada (`pwd ******`) pero la WiFi **en claro** (`shared_key`):
  `redact` tapa las dos en cualquier salida.
- Laboratorio 2026-10-07: `onu add` y `onu N desc` entraron bien; `onu N profile onu default`
  dio `% Unknown command` (es lo que ya deja `onu add … profile default`). `show onu auto-find`
  responde `Index / Sn / Equipment ID` con filas `1<TAB>sn:GPON005c9160<TAB><TAB>VSOLV422`.
- **Sin verificar todavía**: hasta ejecutarlos en la OLT del laboratorio. `onu.delete` (`no onu N`)
  es inferido del manual; confirmar cuál usa la V1600G0-B.

## Fuentes

| Fuente | Qué aporta | Confianza |
|---|---|---|
| Manual "GPON OLT CLI User Manual" v2.1 de VSOL (2021-04-25), 293 páginas | Sintaxis de casi todos los comandos, modos de la CLI, mensajes de error (§2.3.4), paginación (§2.3.2) | Media: firmware de 2021; el mismo manual se contradice (`uservlan` vs `user-vlan`) |
| MIB V1600G del fabricante (incluido en LibreNMS PR #19368) | OIDs de las tablas por ONU | Alta para los OIDs; que existan depende del firmware |
| LibreNMS PR #19368 (V1600GS fw V1.2.0/V4.0.0, sin fusionar) | Qué tablas SNMP responde un V1600GS real; `write memory`, `snmp-server start`, `snmp-server trap-host`, `login-access-list` | Media-alta: probado en equipo real por su autor |
| LibreNMS PR #19850 (V1600G1B fw V1.4.4R, sin fusionar) | Que el V1600G1B no expone tablas por ONU | Media: un solo equipo |
| Guías públicas (technicalafnan.com, yusufmiahbd.blogspot.com) | Prompts reales, `show interface brief`, rangos `onu 6-20 activate` | Baja-media |

No se encontró en ninguna fuente pública una **salida** real de `show onu info` ni de
`show onu auto-find`. Por eso los parsers no suponen nombres de columna: reconocen la tabla
por su forma y las columnas por nombre aproximado o por contenido, y si no entienden algo lo
dicen (`UnrecognizedOutput`) en vez de devolver datos a medias.

## Sesión CLI

| Aspecto | Valor | Fuente |
|---|---|---|
| Prompts | `gpon-olt>`, `gpon-olt#`, `gpon-olt(config)#`, `gpon-olt(config-pon-0/1)#`, `gpon-olt(profile-onu:10)#` | Manual §2.2 y guías |
| Modo privilegiado | `enable` + clave | Manual §1 |
| Paginación | Pausa por pantalla, cualquier tecla sigue; `terminal length 0` la apaga (§22.4.2). El ejecutor responde a `--More--` aunque ese comando no exista | Manual §2.3.2 |
| Errores | `Unknown command`, `Command incomplete`, `Too many parameters`, `Ambiguous command` | Manual §2.3.4 |
| Guardar | `write` (V1600GS: `write memory`) | Manual §22.2.1, LibreNMS |
| Interfaz PON | `interface gpon 0/<pon>` | Manual §18 |
| Usuarios | Admin y Normal (solo lectura) | Manual §23.2 |

El V1600GS podría dejar la sesión SSH en una shell y no en la CLI (la guía de LibreNMS usa
`vtysh -c`). El patrón de prompt acepta los dos casos y la capacidad `ssh_lands_in_shell`
queda como desconocida hasta confirmarlo.

## Catálogo de comandos

Generado desde `commands.py`. Los parámetros se validan antes de armar el comando (rangos,
serial canónico, sin espacios ni saltos de línea): nada que venga de un usuario puede
inyectar otro comando en la OLT.

| Llave | Comando | Modo | Tipo | Fuente |
|---|---|---|---|---|
| `system.version` | `show version` | config | lectura | Manual v2.1 §22.3.2 |
| `system.running_time` | `show sys running-time` | config | lectura | Manual v2.1 §22.3.3 |
| `system.cpu` | `show sys cpu-usage` | config | lectura | Manual v2.1 §22.3.1 |
| `system.memory` | `show sys mem` | config | lectura | Manual v2.1 §22.3.1 |
| `system.fan` | `show fan` | config | lectura | Manual v2.1 §22.5.8. Incluye la temperatura del equipo |
| `system.running_config` | `show running-config` | config | lectura | Manual v2.1 §22.2.4 |
| `system.startup_config` | `show startup-config` | config | lectura | Manual v2.1 §22.2.3 |
| `system.alarm_config` | `show alarm configuration` | config | lectura | Manual v2.1 §25.3.1 |
| `system.syslog_major` | `show syslog level major` | config | lectura | Manual v2.1 §26.3.1 |
| `system.users` | `user list` | config | lectura | Manual v2.1 §23.5 |
| `interfaces.brief` | `show interface brief` | config | lectura | Guías públicas |
| `snmp.communities` | `show snmp-server community` | config | lectura | Manual v2.1 §24.4.1 |
| `snmp.trap_hosts` | `show snmp-server targetaddress` | config | lectura | Manual v2.1 §24.4.2 |
| `profile.list` | `show profile {kind}` | config | lectura | V1600G0-B y OLT de Tocaima (el manual agrega `all`, que rechazan) |
| `mac.by_pon` | `show mac address-table interface gpon 0/{pon}` | config | lectura | Manual v2.1 §9.3.1. En la V1600G0-B la columna de puertos dice la ONU (`GPON 0/1:008`); en la V1.1.9R de Tocaima solo dice `PON` |
| `onu.mac` | `show mac address-table pon {pon} {onu}` | config | lectura | Ayuda `?` de Tocaima (2026-10-30). Dice la ONU de cada MAC (`GPON0/1:31`); la OLT lista el PON entero aunque se le pida una ONU, así que se filtra. Sin probar en la V1600G0-B |
| `pon.info` | `show pon info` | PON | lectura | Manual v2.1 §18.3.1 |
| `pon.optical` | `show pon optical transceiver` | PON | lectura | Manual v2.1 §18.2.2 |
| `pon.statistics` | `show pon {pon} statistics` | PON | lectura | V1600G0-B y OLT de Tocaima (en V1.1.9R responde vacío) |
| `onu.autolearn` | `show onu auto-learn` | PON | lectura | Manual v2.1 §17.1 |
| `onu.autofind` | `show onu auto-find` | PON | lectura | Manual v2.1 §19.2.1 |
| `onu.autofind_detail` | `show onu auto-find detail-info` | PON | lectura | Manual v2.1 §19.2.1 |
| `onu.list` | `show onu info` | PON | lectura | Manual v2.1 §19.2.3. El manual escribe `Show onuinfo` |
| `onu.rx_power_all` | `show pon onu all rx-power` | PON | lectura | Manual v2.1 §18.2.3 |
| `onu.detail` | `show onu detail-info {onu}` | PON | lectura | Manual v2.1 §19.2.4 |
| `onu.optical` | `show onu {onu} optical_info` | PON | lectura | V1600G0-B y OLT de Tocaima (el manual dice `optical-info`) |
| `onu.capability` | `show onu {onu} capability` | PON | lectura | Manual v2.1 §19.3.12 |
| `onu.service_config` | `show running-config onu {onu}` | PON | lectura | Manual v2.1 §19.3.11 |
| `onu.description` | `show onu {onu} desc` | PON | lectura | V1600G0-B y OLT de Tocaima (el manual dice `description`) |
| `onu.state` | `show onu state` | PON | lectura | Laboratorio V1600G0-B (no está en el manual) |
| `onu.distance` | `show onu {onu} distance` | PON | lectura | Laboratorio V1600G0-B (no está en el manual) |
| `onu.traffic_all` | `show onu 1-128 statistics` | PON | lectura | OLT de Tocaima (2026-10-31). Bytes de subida (`Input`) y bajada (`Output`) de cada ONU del PON; `show onu all statistics` sale en la ayuda pero responde `onu_list invalid`. El monitoreo lo lee cada 15 minutos |
| `onu.traffic` | `show onu {onu} statistics` | PON | lectura | OLT de Tocaima (2026-10-31). Lo mismo para una ONU |
| `onu.wan_status` | `show onu {onu} pri wan_conn` | PON | lectura | OLT de Tocaima (2026-10-31). La WAN como la reporta la ONU (estado, usuario PPPoE, VLAN, MTU). **La ONU devuelve la clave PPPoE en claro**: el ejecutor la tapa (`pppoePassword`, `pwd`) antes de que salga |
| `onu.wifi_status` | `show onu {onu} pri wifi_ssid 1` | PON | lectura | OLT de Tocaima (2026-10-31). El primer SSID (nombre, estado, seguridad). **La clave sale en claro** (`Preshared Key`): el ejecutor la tapa |
| `onu.wan_config` | `show running-config onu {onu}` | PON | lectura | OLT de Tocaima (2026-10-31). Las WAN PPPoE que guarda la OLT (`pri wan_conn` o `pri wan_adv`): de ahí sale cómo reescribirlas |
| `onu.authorize` | `onu add {onu} profile {profile} sn {serial}` | PON | escritura | Manual v2.1 §19.2.6 y ejemplo §19.4.7 |
| `onu.delete` | `no onu {onu}` | PON | escritura | Inferido del patrón `no onu …`; confirmar |
| `onu.reboot` | `onu {onu} reboot` | PON | escritura | Manual v2.1 §19.3.4. Probado en producción en Tocaima (2026-10-31): responde `set onu 3 reboot OK.` y la ONU volvió en 76 s con su WAN y su WiFi |
| `onu.activate` | `onu {onu} activate` | PON | escritura | Manual v2.1 §19.2.5 |
| `onu.deactivate` | `onu {onu} deactivate` | PON | escritura | Manual v2.1 §19.2.5 |
| `onu.set_description` | `onu {onu} desc {description}` | PON | escritura | Probada en producción en Tocaima (2026-10-31); el manual dice `description` y las dos OLT reales lo rechazan |
| `onu.bind_line_profile` | `onu {onu} profile line {profile}` | PON | escritura | Manual v2.1 §20.2 |
| `onu.bind_srv_profile` | `onu {onu} profile srv {profile}` | PON | escritura | Manual v2.1 §20.2 |
| `onu.tcont` | `onu {onu} tcont {tcont} dba {profile}` | PON | escritura | Manual v2.1 §19.3.5. Probado en producción en Tocaima (alta de la ONU 3/1 desde Olterra, 2026-12-05) |
| `onu.gemport` | `onu {onu} gemport {gemport} tcont {tcont}` | PON | escritura | Manual v2.1 §19.3.6. Probado en producción en Tocaima (alta de la ONU 3/1 desde Olterra, 2026-12-05) |
| `onu.service` | `onu {onu} service {service} gemport {gemport} vlan {vlan}` | PON | escritura | Manual v2.1 §19.3.7. Probado en producción en Tocaima (alta de la ONU 3/1 desde Olterra, 2026-12-05) |
| `onu.service_port` | `onu {onu} service-port {service_port} gemport {gemport} uservlan {user_vlan} vlan {vlan}` | PON | escritura | Manual v2.1 §19.3.8. La tabla dice `uservlan` y el ejemplo `user-vlan`. Probado en producción en Tocaima (alta de la ONU 3/1 desde Olterra, 2026-12-05) |
| `onu.portvlan_tag` | `onu {onu} portvlan {uni_kind} {uni} mode tag vlan {vlan}` | PON | escritura | Manual v2.1 §19.3.9 |
| `onu.portvlan_transparent` | `onu {onu} portvlan {uni_kind} {uni} mode transparent` | PON | escritura | Manual v2.1 §19.3.9 |
| `onu.bind_onu_profile` | `onu {onu} profile onu {profile}` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún) |
| `onu.gemport_limit_down` | `onu {onu} gemport {gemport} traffic-limit downstream {profile}` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún) |
| `onu.pri_equid` | `onu {onu} pri equid {equipment_id}` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B. Va antes de la WAN y el WiFi: sin ella la OLT responde `Unsupport private protocol` (alta real, 2026-10-07). El Equipment ID sale del autofind |
| `onu.wan_add_route` | `onu {onu} pri wan_adv add route` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún) |
| `onu.wan_route_mode` | `onu {onu} pri wan_adv index {wan} route mode internet mtu {mtu}` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún) |
| `onu.wan_pppoe` | `onu {onu} pri wan_adv index {wan} route ipv4 pppoe proxy disable user {pppoe_user} pwd {pppoe_password} mode auto nat {nat}` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún). Clave en `{{secret:pppoe_password}}` |
| `onu.wan_vlan` | `onu {onu} pri wan_adv index {wan} vlan tag wan_vlan {vlan} {cos}` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún) |
| `onu.wan_bind` | `onu {onu} pri wan_adv index {wan} bind {binds}` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún) |
| `onu.wifi_ssid` | `onu {onu} pri wifi_ssid {ssid_index} name {ssid} hide disable auth_mode wpa2psk encrypt_type tkipaes shared_key {wifi_key} rekey_interval 0` | PON | escritura | Configuración guardada de ONU reales en la V1600G0-B (sin ejecutar aún). Clave en `{{secret:wifi_key}}` |
| `onu.pppoe_change` | `onu {onu} pri {wan_kind} index {wan} route {route} user {pppoe_user} pwd {pppoe_password} {tail}` | PON | escritura | OLT de Tocaima (2026-10-31). Cambia usuario y clave de una WAN PPPoE que ya guarda la OLT: `route` y `tail` se copian tal cual de `onu.wan_config` (`tr069_internet nat enable pppoe proxy disable` … `mode auto` en Tocaima; `ipv4 pppoe proxy disable` … `mode auto nat enable` en la V1600G0-B). La VLAN va en otra línea y no se toca. Clave en `{{secret:pppoe_password}}` |
| `onu.wifi_set` | `onu {onu} pri wifi_ssid {ssid_index} name {ssid} hide {hide} auth_mode wpa2psk encrypt_type {encrypt} shared_key {wifi_key} rekey_interval {rekey}` | PON | escritura | Ayuda `?` de Tocaima (2026-10-31): `encrypt_type` acepta `tkip`, `aes` y `tkipaes`, y después de la clave va `rekey_interval`. Olterra usa `aes` y `0`. Clave en `{{secret:wifi_key}}` |
| `onu.account_admin` | `onu {onu} pri username admin_control enable {admin_user} {admin_password} user_control disable` | PON | escritura | Ayuda '?' de la V1600G0-B (2026-10-08). Clave en `{{secret:onu_admin_password}}` |
| `onu.account_admin_user` | `onu {onu} pri username admin_control enable {admin_user} {admin_password} user_control enable {user_name} {user_password}` | PON | escritura | Ídem. Claves en `{{secret:onu_admin_password}}` y `{{secret:onu_user_password}}` |
| `onu.firewall` | `onu {onu} pri firewall level {level}` | PON | escritura | Configuración guardada de ONU reales y ayuda de la V1600G0-B. `level`: disable, low, middle o high |
| `onu.acl` | `onu {onu} pri acl {service} control enable lan enable wan {wan_access} ipv4_control disable ipv6_control disable` | PON | escritura | Configuración guardada de ONU reales y ayuda de la V1600G0-B. `service`: ping, telnet, ftp, http, https, tftp, ssh; `wan_access`: enable o disable |
| `config.save` | `write` | privilegiado | escritura | Manual v2.1 §22.2.1. VSOL pierde lo no guardado al reiniciar |
| `snmp.set_community` | `snmp-server community {community} ro` (lleva clave) | config | escritura | Manual v2.1 §24.4.1 |
| `snmp.add_trap_host` | `snmp-server host {host} version 2c community {community}` (lleva clave) | config | escritura | Manual v2.1 §24.4.2 |
| `snmp.enable_traps` | `snmp-server enable traps snmp` | config | escritura | Manual v2.1 §24.4.2 |
| `snmp.start` | `snmp-server start` | config | escritura | LibreNMS PR #19368 |
| `access.permit` | `login-access-list permit {service} {host} {mask}` | config | escritura | LibreNMS PR #19368 y guías públicas |
| `user.add` | `user add {username} login-password {password}` (lleva clave) | config | escritura | Manual v2.1 §23.4; la ayuda de la V1600G0-B confirma la clave en la línea |
| `user.role_admin` | `user role {username} admin` | config | escritura | Manual v2.1 §23.4. Sintaxis ambigua en el manual |
| `user.delete` | `user delete {username}` | config | escritura | Manual v2.1 §23.6 |
| `user.set_login_password` | `user login-password {username}` y la clave en la pregunta | config | escritura | Ayuda de la V1600G0-B (2026-10-08): después de `<usuario>` solo hay `<cr>`, la OLT **pide la clave después del Enter**. El paso lleva una respuesta (`PromptReply`) a la pregunta de clave (`PASSWORD_QUESTION`: "password", "confirm", "retype"… terminada en `:`), hasta 2 veces (clave y confirmación), con `{{secret:new_password}}`. Falta capturar el texto exacto de la pregunta |
| `user.set_enable_password` | `user enable-password {username}` y la clave en la pregunta | config | escritura | Ídem. Clave nueva en `{{secret:new_enable_password}}` |

Sintaxis distinta por modelo (`CommandOverride`):

| Llave | Modelo | Comando | Fuente |
|---|---|---|---|
| `onu.set_description` | `V1600G0*` | `onu {onu} desc {description}` | Configuración guardada de la V1600G0-B |
| `onu.tcont` | `V1600G0*` | `onu {onu} tcont {tcont} name {tcont_name} dba {profile}` | Ídem |
| `onu.gemport` | `V1600G0*` | `onu {onu} gemport {gemport} tcont {tcont} gemport_name {gemport_name}` | Ídem |
| `onu.service_port` | `V1600G0*` | `onu {onu} service-port {service_port} gemport {gemport} uservlan {user_vlan} vlan {vlan} new_cos {cos}` | Ídem |
| `config.save` | `V1600GS*` | `write memory` | LibreNMS PR #19368 |
| `snmp.add_trap_host` | `V1600GS*` | `snmp-server trap-host {host} community {community}` | LibreNMS PR #19368 |

## SNMP

Empresa VSOL: `1.3.6.1.4.1.37950`. Índice de las tablas por ONU: `<columna>.<pon>.<onu>`.
Los valores ópticos llegan como texto decimal (`"-10.47"`); `0.00` significa sin lectura.

| Tabla | OID | Columnas que usa Olterra |
|---|---|---|
| `gOnuStaInfoTable` | `.37950.1.1.6.1.1.1` | 3 admin, 5 fase (`working(3)`, `los(1)`, `dyingGasp(4)`, `offLine(6)`…), 7 descripción, 8-10 registro/desregistro |
| `gOnuAuthInfoTable` | `.37950.1.1.6.1.1.2` | 3 perfil, 4 modo de autenticación, 5 serial, 6 modelo |
| `gOnuOpticalInfoTable` | `.37950.1.1.6.1.1.3` | 3 temperatura, 4 voltaje, 5 bias, 6 TX, 7 RX en la ONU, 8 RX en la OLT |
| `gOnuDetailInfoTable` | `.37950.1.1.6.1.1.4` | 3 fabricante, 5 serial, 17 modelo, 25 versión |
| `gOnuRttTable` | `.37950.1.1.6.1.1.12` | 3 distancia (unidad por confirmar) |
| `ponTransceiverTable` | `.37950.1.1.5.10.13.1.1` | 2 temperatura, 3 voltaje, 4 bias, 5 TX del puerto PON |

`sysObjectID` es el mismo en V1600GS y V1600G1B (`.37950.1.1.5.10.14.1`): el modelo sale de
`sysDescr`.

## Matriz de capacidades

Punto de partida, por modelo y firmware (`capabilities.py`); el alta de cada OLT debe sondear
y guardar lo que de verdad responde.

El modelo se compara sin guiones ni espacios y sin importar mayúsculas: la web de la OLT dice
"V1600G1-B" (Device Model) y otras fuentes "V1600G1B", y son el mismo. Un modelo sin reglas
propias, como la **V1600G0-B** (firmware V1.4.8R) del laboratorio, recibe las de la columna
"Por defecto" hasta que sus capturas digan otra cosa.

| Capacidad | Por defecto | V1600GS | V1600G1B (V1.4.4R) |
|---|---|---|---|
| Estado, serial, potencias y distancia por ONU vía SNMP | desconocido | sí | **no** |
| Tráfico por ONU (IF-MIB, `GPON01ONU1`) | desconocido | sí | desconocido |
| Potencias por ONU vía CLI (`show pon onu all rx-power`) | sí (manual) | sí | sí |
| Autofind y autorización por CLI | sí (manual) | sí | sí |
| WAN de la ONU desde la OLT | desconocido: el manual la configura en la web de la ONU | — | — |
| WiFi de la ONU desde la OLT | desconocido: si no se puede, GenieACS se adelanta | — | — |

## Cómo se suma o corrige un comando

1. Captura de laboratorio con `olterra-capture` (ver LABORATORIO.md), revisada y copiada a
   `tests/fixtures/vsol-gpon/<modelo>/<firmware>/`.
2. Si el parser no la reconoce, `tests/unit/test_fixtures.py` falla: se corrige el parser.
3. Si la sintaxis cambia en ese modelo o firmware, se agrega un `CommandOverride`.
4. Se marca `verified=True` y se actualiza esta página en el mismo cambio.
