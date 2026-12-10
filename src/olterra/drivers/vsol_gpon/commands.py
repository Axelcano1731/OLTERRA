"""Catálogo de comandos CLI de las OLT VSOL GPON (serie V1600G).

Todos van con ``verified=False``: la sintaxis sale del manual v2.1 y de fuentes
públicas, y cada firmware la cambia un poco (el mismo manual escribe ``uservlan``
en la tabla y ``user-vlan`` en el ejemplo). Un comando pasa a ``verified=True``
cuando hay una captura de laboratorio de ese modelo y firmware en ``tests/fixtures``
y su parser la reconoce.
"""

from __future__ import annotations

import dataclasses
from typing import Any

from olterra.drivers.base import Access, CliMode, CommandOverride, CommandTemplate
from olterra.drivers.vsol_gpon.sources import (
    HELP_G0B,
    INFERRED,
    LAB_G0B,
    LAB_TOCAIMA,
    LIBRENMS_19368,
    PUBLIC_GUIDES,
    RUNNING_G0B,
    TOCAIMA_ONU,
    manual,
)
from olterra.executor.plan import PromptReply, secret_marker

R, W = Access.READ, Access.WRITE
EXEC, CONFIG, PON = CliMode.EXEC, CliMode.CONFIG, CliMode.PON

# Pregunta de clave a mitad de un comando: "New password:", "Confirm password:", "Retype:"… Se
# exige el ":" final para no confundirla con un aviso como "Password changed successfully".
PASSWORD_QUESTION = r"(?i)(?:pass ?w(?:or)?d|confirm|retype|re-?enter|again)[^\n]*:\s*$"  # noqa: S105 - es la pregunta


def _c(
    key: str, template: str, mode: CliMode, access: Access, source: str, **kw: Any
) -> CommandTemplate:
    return CommandTemplate(
        key=key, template=template, mode=mode, access=access, source=source, **kw
    )


_COMMANDS = [
    # --- Sistema -------------------------------------------------------------------
    _c("system.version", "show version", CONFIG, R, manual("22.3.2")),
    _c("system.running_time", "show sys running-time", CONFIG, R, manual("22.3.3")),
    _c("system.cpu", "show sys cpu-usage", CONFIG, R, manual("22.3.1")),
    _c("system.memory", "show sys mem", CONFIG, R, manual("22.3.1")),
    _c(
        "system.fan",
        "show fan",
        CONFIG,
        R,
        manual("22.5.8"),
        notes="Incluye la temperatura del equipo",
    ),
    _c("system.running_config", "show running-config", CONFIG, R, manual("22.2.4")),
    _c("system.startup_config", "show startup-config", CONFIG, R, manual("22.2.3")),
    _c("system.alarm_config", "show alarm configuration", CONFIG, R, manual("25.3.1")),
    _c("system.syslog_major", "show syslog level major", CONFIG, R, manual("26.3.1")),
    _c("system.users", "user list", CONFIG, R, manual("23.5")),
    _c("interfaces.brief", "show interface brief", CONFIG, R, PUBLIC_GUIDES),
    _c("snmp.communities", "show snmp-server community", CONFIG, R, manual("24.4.1")),
    _c("snmp.trap_hosts", "show snmp-server targetaddress", CONFIG, R, manual("24.4.2")),
    _c(
        "profile.list",
        "show profile {kind}",
        CONFIG,
        R,
        LAB_TOCAIMA,
        param_types={"kind": "profile_kind"},
        notes="El manual v2.1 (§20.9) agrega 'all'; las OLT reales lo rechazan",
    ),
    _c(
        "mac.by_pon",
        "show mac address-table interface gpon 0/{pon}",
        CONFIG,
        R,
        manual("9.3.1"),
        notes="El manual no muestra la sintaxis completa de la interfaz; confirmar",
    ),
    # De la ayuda '?' de la OLT de Tocaima (2026-10-30): a diferencia de la tabla por
    # interfaz, esta dice de qué ONU es cada MAC (GPON0/<pon>:<onu>).
    _c(
        "onu.mac",
        "show mac address-table pon {pon} {onu}",
        CONFIG,
        R,
        LAB_TOCAIMA,
        notes="MAC que aprendió la ONU (la de su WAN y las de los equipos en modo puente)",
    ),
    # --- Puerto PON ----------------------------------------------------------------
    _c("pon.info", "show pon info", PON, R, manual("18.3.1")),
    _c("pon.optical", "show pon optical transceiver", PON, R, manual("18.2.2")),
    _c("pon.statistics", "show pon {pon} statistics", PON, R, LAB_TOCAIMA),
    _c("onu.autolearn", "show onu auto-learn", PON, R, manual("17.1")),
    _c("onu.autofind", "show onu auto-find", PON, R, manual("19.2.1")),
    _c("onu.autofind_detail", "show onu auto-find detail-info", PON, R, manual("19.2.1")),
    _c(
        "onu.list",
        "show onu info",
        PON,
        R,
        manual("19.2.3"),
        notes="El manual lo escribe 'Show onuinfo [<1-128>]'",
    ),
    _c("onu.rx_power_all", "show pon onu all rx-power", PON, R, manual("18.2.3")),
    # --- Una ONU -------------------------------------------------------------------
    _c("onu.detail", "show onu detail-info {onu}", PON, R, manual("19.2.4")),
    _c("onu.optical", "show onu {onu} optical_info", PON, R, LAB_TOCAIMA),
    _c("onu.capability", "show onu {onu} capability", PON, R, manual("19.3.12")),
    _c("onu.service_config", "show running-config onu {onu}", PON, R, manual("19.3.11")),
    _c("onu.description", "show onu {onu} desc", PON, R, LAB_TOCAIMA),
    # Los dos de abajo no están en el manual v2.1: salieron de la ayuda de la V1600G0-B.
    _c("onu.state", "show onu state", PON, R, LAB_G0B, notes="Estado de todas las ONU del PON"),
    _c("onu.distance", "show onu {onu} distance", PON, R, LAB_G0B),
    # --- Consumo, WAN y WiFi de cada ONU --------------------------------------------------
    # "show onu all statistics" sale en la ayuda pero la OLT lo rechaza ("onu_list invalid"):
    # con la lista 1-128 responde solo las ONU que existen.
    _c(
        "onu.traffic_all",
        "show onu 1-128 statistics",
        PON,
        R,
        TOCAIMA_ONU,
        notes="Bytes de subida (Input) y de bajada (Output) de cada ONU del PON",
    ),
    _c("onu.traffic", "show onu {onu} statistics", PON, R, TOCAIMA_ONU),
    _c(
        "onu.wan_status",
        "show onu {onu} pri wan_conn",
        PON,
        R,
        TOCAIMA_ONU,
        notes="La WAN como la reporta la ONU: estado, usuario PPPoE y VLAN (la clave sale tapada)",
    ),
    _c(
        "onu.wifi_status",
        "show onu {onu} pri wifi_ssid 1",
        PON,
        R,
        TOCAIMA_ONU,
        notes="El primer SSID como lo reporta la ONU (la clave sale tapada)",
    ),
    _c(
        "onu.wan_config",
        "show running-config onu {onu}",
        PON,
        R,
        TOCAIMA_ONU,
        notes="La WAN que guarda la OLT: de ahí sale cómo reescribir su PPPoE",
    ),
    # --- Escrituras sobre ONU --------------------------------------------------------
    _c(
        "onu.authorize",
        "onu add {onu} profile {profile} sn {serial}",
        PON,
        W,
        manual("19.2.6") + " y ejemplo §19.4.7",
        param_types={"profile": "name"},
    ),
    _c("onu.delete", "no onu {onu}", PON, W, INFERRED),
    _c("onu.reboot", "onu {onu} reboot", PON, W, manual("19.3.4")),
    _c("onu.activate", "onu {onu} activate", PON, W, manual("19.2.5")),
    _c("onu.deactivate", "onu {onu} deactivate", PON, W, manual("19.2.5")),
    # El manual dice "description"; las dos OLT reales (V1600G0-B y la V1.1.9R de Tocaima) solo
    # aceptan "desc" ("% Unknown command" con la otra, 2026-10-31).
    _c("onu.set_description", "onu {onu} desc {description}", PON, W, LAB_TOCAIMA),
    _c(
        "onu.bind_line_profile",
        "onu {onu} profile line {profile}",
        PON,
        W,
        manual("20.2"),
        param_types={"profile": "name"},
    ),
    _c(
        "onu.bind_srv_profile",
        "onu {onu} profile srv {profile}",
        PON,
        W,
        manual("20.2"),
        param_types={"profile": "name"},
    ),
    _c(
        "onu.tcont",
        "onu {onu} tcont {tcont} dba {profile}",
        PON,
        W,
        manual("19.3.5"),
        param_types={"profile": "name", "tcont_name": "label"},
    ),
    _c(
        "onu.gemport",
        "onu {onu} gemport {gemport} tcont {tcont}",
        PON,
        W,
        manual("19.3.6"),
        param_types={"gemport_name": "label"},
    ),
    _c(
        "onu.service",
        "onu {onu} service {service} gemport {gemport} vlan {vlan}",
        PON,
        W,
        manual("19.3.7"),
        param_types={"service": "name"},
    ),
    _c(
        "onu.service_port",
        "onu {onu} service-port {service_port} gemport {gemport} uservlan {user_vlan} vlan {vlan}",
        PON,
        W,
        manual("19.3.8"),
        param_types={"user_vlan": "vlan"},
        notes="La tabla del manual dice 'uservlan' y el ejemplo §19.4.7 'user-vlan'",
    ),
    _c(
        "onu.portvlan_tag",
        "onu {onu} portvlan {uni_kind} {uni} mode tag vlan {vlan}",
        PON,
        W,
        manual("19.3.9"),
    ),
    _c(
        "onu.portvlan_transparent",
        "onu {onu} portvlan {uni_kind} {uni} mode transparent",
        PON,
        W,
        manual("19.3.9"),
    ),
    # --- Aprovisionamiento con la sintaxis de la V1600G0-B ---------------------------------
    # Tomada de la configuración que la propia OLT guarda de sus ONU (RUNNING_G0B). La WAN y el
    # WiFi van por los comandos privados ("pri") de VSOL, que la OLT pasa a la ONU por OMCI.
    _c(
        "onu.bind_onu_profile",
        "onu {onu} profile onu {profile}",
        PON,
        W,
        RUNNING_G0B,
        param_types={"profile": "name"},
        notes="La V1600G0-B lo rechaza (% Unknown command): el perfil va en 'onu add'",
    ),
    _c(
        "onu.gemport_limit_down",
        "onu {onu} gemport {gemport} traffic-limit downstream {profile}",
        PON,
        W,
        RUNNING_G0B,
        param_types={"profile": "name"},
    ),
    _c(
        "onu.pri_equid",
        "onu {onu} pri equid {equipment_id}",
        PON,
        W,
        RUNNING_G0B,
        param_types={"equipment_id": "name"},
        notes="Modelo VSOL de la ONU (Equipment ID del autofind): habilita los comandos 'pri'",
    ),
    _c("onu.wan_add_route", "onu {onu} pri wan_adv add route", PON, W, RUNNING_G0B),
    _c(
        "onu.wan_route_mode",
        "onu {onu} pri wan_adv index {wan} route mode internet mtu {mtu}",
        PON,
        W,
        RUNNING_G0B,
    ),
    _c(
        "onu.wan_pppoe",
        "onu {onu} pri wan_adv index {wan} route ipv4 pppoe proxy disable "
        "user {pppoe_user} pwd {pppoe_password} mode auto nat {nat}",
        PON,
        W,
        RUNNING_G0B,
        sensitive=True,
        param_types={"nat": "on_off"},
        secret_params={"pppoe_password": "pppoe_password"},
    ),
    _c(
        "onu.wan_vlan",
        "onu {onu} pri wan_adv index {wan} vlan tag wan_vlan {vlan} {cos}",
        PON,
        W,
        RUNNING_G0B,
    ),
    _c(
        "onu.wan_bind",
        "onu {onu} pri wan_adv index {wan} bind {binds}",
        PON,
        W,
        RUNNING_G0B,
        param_types={"binds": "uni_bind"},
    ),
    _c(
        "onu.wifi_ssid",
        "onu {onu} pri wifi_ssid {ssid_index} name {ssid} hide disable auth_mode wpa2psk "
        "encrypt_type tkipaes shared_key {wifi_key} rekey_interval 0",
        PON,
        W,
        RUNNING_G0B,
        sensitive=True,
        secret_params={"wifi_key": "wifi_key"},
        notes="WPA2-PSK; el SSID no admite espacios por CLI",
    ),
    # Cambios desde la ficha del cliente. Tocaima guarda la WAN como "pri wan_conn index 1 route
    # tr069_internet nat enable pppoe proxy disable user … pwd … mode auto" (la VLAN va en otra
    # línea); la V1600G0-B como "pri wan_adv index 1 route ipv4 pppoe proxy disable user … pwd …
    # mode auto nat enable". Se reescribe esa línea con sus mismas opciones y otro usuario/clave.
    _c(
        "onu.pppoe_change",
        "onu {onu} pri {wan_kind} index {wan} route {route} user {pppoe_user} pwd {pppoe_password}"
        " {tail}",
        PON,
        W,
        TOCAIMA_ONU,
        sensitive=True,
        param_types={"route": "wan_route", "tail": "wan_tail"},
        secret_params={"pppoe_password": "pppoe_password"},
        notes="Solo para una WAN PPPoE que ya está en la configuración de la OLT",
    ),
    _c(
        "onu.wifi_set",
        "onu {onu} pri wifi_ssid {ssid_index} name {ssid} hide {hide} auth_mode wpa2psk "
        "encrypt_type {encrypt} shared_key {wifi_key} rekey_interval {rekey}",
        PON,
        W,
        TOCAIMA_ONU,
        sensitive=True,
        param_types={"hide": "on_off", "encrypt": "wifi_encrypt"},
        secret_params={"wifi_key": "wifi_key"},
        notes="Nombre y clave (WPA2) de un SSID; la OLT lo guarda y se lo pasa a la ONU",
    ),
    # Cuentas de la ONU: la de administración y la normal del cliente ("user"). Las claves van
    # por secret_params: el plan lleva el marcador y el ejecutor las pone al escribir.
    _c(
        "onu.account_admin",
        "onu {onu} pri username admin_control enable {admin_user} {admin_password} "
        "user_control disable",
        PON,
        W,
        HELP_G0B,
        sensitive=True,
        param_types={"admin_user": "onu_account"},
        secret_params={"admin_password": "onu_admin_password"},
        notes="Cuenta de administración; la cuenta normal (user) queda desactivada",
    ),
    _c(
        "onu.account_admin_user",
        "onu {onu} pri username admin_control enable {admin_user} {admin_password} "
        "user_control enable {user_name} {user_password}",
        PON,
        W,
        HELP_G0B,
        sensitive=True,
        param_types={"admin_user": "onu_account", "user_name": "onu_account"},
        secret_params={
            "admin_password": "onu_admin_password",
            "user_password": "onu_user_password",
        },
        notes="Cuenta de administración y la normal del cliente",
    ),
    # Gestión remota: firewall de la ONU y qué servicios responden desde la WAN.
    _c(
        "onu.firewall",
        "onu {onu} pri firewall level {level}",
        PON,
        W,
        RUNNING_G0B,
        param_types={"level": "firewall_level"},
    ),
    _c(
        "onu.acl",
        "onu {onu} pri acl {service} control enable lan enable wan {wan_access} "
        "ipv4_control disable ipv6_control disable",
        PON,
        W,
        RUNNING_G0B,
        param_types={"service": "onu_acl_service", "wan_access": "on_off"},
        notes="Ayuda de la V1600G0-B: telnet, ftp, http, https, tftp, ping, ssh; 'port N' es "
        "opcional (la OLT a veces lo guarda). 'wan disable' cierra ese servicio desde internet",
    ),
    # --- Configuración del equipo ----------------------------------------------------
    _c(
        "config.save",
        "write",
        EXEC,
        W,
        manual("22.2.1"),
        notes="Guarda en flash. VSOL pierde lo no guardado al reiniciar",
    ),
    _c(
        "snmp.set_community",
        "snmp-server community {community} ro",
        CONFIG,
        W,
        manual("24.4.1"),
        sensitive=True,
    ),
    _c(
        "snmp.add_trap_host",
        "snmp-server host {host} version 2c community {community}",
        CONFIG,
        W,
        manual("24.4.2"),
        sensitive=True,
        param_types={"host": "ipv4"},
    ),
    _c("snmp.enable_traps", "snmp-server enable traps snmp", CONFIG, W, manual("24.4.2")),
    _c("snmp.start", "snmp-server start", CONFIG, W, LIBRENMS_19368),
    _c(
        "access.permit",
        "login-access-list permit {service} {host} {mask}",
        CONFIG,
        W,
        LIBRENMS_19368 + "; " + PUBLIC_GUIDES,
        param_types={"service": "access_service", "host": "ipv4", "mask": "netmask"},
    ),
    _c(
        "user.add",
        "user add {username} login-password {password}",
        CONFIG,
        W,
        manual("23.4"),
        sensitive=True,
    ),
    _c(
        "user.role_admin",
        "user role {username} admin",
        CONFIG,
        W,
        manual("23.4"),
        notes="La sintaxis del manual es ambigua: '{admin | normal enable-password …}'",
    ),
    _c("user.delete", "user delete {username}", CONFIG, W, manual("23.6")),
    # Cambio de claves de acceso. La ayuda de la V1600G0-B (2026-10-08) muestra
    # `user login-password <usuario>` y luego solo <cr>: la OLT pide la clave nueva DESPUÉS del
    # Enter (y casi seguro la confirmación). El ejecutor contesta esas preguntas con la clave de la
    # credencial sellada; la clave no va en la línea ni en el plan. Sin captura de la pregunta
    # todavía: el texto exacto se confirma con la primera corrida en el laboratorio.
    _c(
        "user.set_login_password",
        "user login-password {username}",
        CONFIG,
        W,
        HELP_G0B,
        prompts=(
            PromptReply(
                pattern=PASSWORD_QUESTION, answer=secret_marker("new_password"), max_times=2
            ),
        ),
        notes="Clave de acceso (SSH/web) de un usuario: la OLT la pregunta después del Enter",
    ),
    _c(
        "user.set_enable_password",
        "user enable-password {username}",
        CONFIG,
        W,
        HELP_G0B,
        prompts=(
            PromptReply(
                pattern=PASSWORD_QUESTION,
                answer=secret_marker("new_enable_password"),
                max_times=2,
            ),
        ),
        notes="Clave de enable de un usuario: la OLT la pregunta después del Enter",
    ),
]

# Comandos que respondieron en las capturas (tests/fixtures): V1600G0-B V1.4.8R y la OLT de
# 8 PON de Tocaima V1.1.9R. profile.list, pon.statistics, onu.optical y onu.description van con
# la sintaxis que aceptan las dos, no con la del manual v2.1.
_LAB_VERIFIED = {
    "system.version", "system.running_time", "system.cpu", "system.memory", "system.fan",
    "system.running_config", "system.startup_config", "system.alarm_config",
    "system.syslog_major", "system.users", "interfaces.brief", "snmp.communities",
    "snmp.trap_hosts", "mac.by_pon", "pon.info", "pon.optical", "onu.autolearn",
    "onu.autofind", "onu.autofind_detail", "onu.list", "onu.rx_power_all", "onu.detail",
    "onu.capability", "onu.service_config", "onu.state", "onu.distance",
    "profile.list", "pon.statistics", "onu.optical", "onu.description",
    "onu.mac",  # solo la de Tocaima (2026-10-30); la V1600G0-B no se ha probado
    # Escrituras probadas en producción en la de Tocaima (2026-10-31), ONU restaurada igual.
    "onu.set_description", "onu.delete", "onu.authorize", "config.save",
    # Consumo, WAN y WiFi: lecturas de la de Tocaima (2026-10-31); la V1600G0-B no se ha probado.
    "onu.traffic_all", "onu.traffic", "onu.wan_status", "onu.wifi_status", "onu.wan_config",
    # Ficha del cliente, en producción en Tocaima (2026-10-31): PPPoE y WiFi reescritos con los
    # mismos valores (quedaron iguales y conectados) y la ONU reiniciada (volvió en 76 s).
    "onu.pppoe_change", "onu.wifi_set", "onu.reboot",
    # Líneas de servicio, del alta de la ONU 3/1 desde Olterra en Tocaima (2026-12-05). Con la
    # sintaxis base: la de la V1600G0-B (con nombres y new_cos) sigue sin verificar.
    "onu.tcont", "onu.gemport", "onu.service", "onu.service_port",
}  # fmt: skip

COMMANDS: dict[str, CommandTemplate] = {
    command.key: dataclasses.replace(command, verified=True)
    if command.key in _LAB_VERIFIED
    else command
    for command in _COMMANDS
}

OVERRIDES = [
    # Aprovisionamiento: la V1600G0-B guarda sus ONU con estas palabras (RUNNING_G0B).
    CommandOverride(
        "V1600G0*",
        "*",
        "onu.tcont",
        "onu {onu} tcont {tcont} name {tcont_name} dba {profile}",
        RUNNING_G0B,
    ),
    CommandOverride(
        "V1600G0*",
        "*",
        "onu.gemport",
        "onu {onu} gemport {gemport} tcont {tcont} gemport_name {gemport_name}",
        RUNNING_G0B,
    ),
    CommandOverride(
        "V1600G0*",
        "*",
        "onu.service_port",
        "onu {onu} service-port {service_port} gemport {gemport} uservlan {user_vlan} "
        "vlan {vlan} new_cos {cos}",
        RUNNING_G0B,
    ),
    CommandOverride("V1600GS*", "*", "config.save", "write memory", LIBRENMS_19368),
    CommandOverride(
        "V1600GS*",
        "*",
        "snmp.add_trap_host",
        "snmp-server trap-host {host} community {community}",
        LIBRENMS_19368,
    ),
]
