// Reflejo de src/olterra/api/schemas.py. Si cambia un esquema, cambia aquí también.

export interface Health {
  status: 'ok' | 'degradado'
  version: string
  database: 'ok' | 'error'
  nats: 'conectado' | 'sin conexión'
  vault: 'lista' | 'sin llave maestra'
}

export interface UserInfo {
  username: string
  display_name: string
  role: 'admin' | 'tecnico' | 'lectura'
  must_change_password: boolean
}

export interface Me {
  tenant: { id: string; slug: string; name: string }
  key_name: string
  scopes: string[]
  /** Solo si entró con usuario y contraseña (no con una llave de API). */
  user: UserInfo | null
}

export interface LoginOut {
  /** Va en Authorization: Bearer, igual que una llave de API. */
  token: string
  expires_at: string
  must_change_password: boolean
}

export interface Olt {
  id: string
  name: string
  driver: string
  model: string | null
  firmware: string | null
  router_id: string | null
  real_ip: string | null
  nat_ip: string | null
  ssh_port: number
  snmp_port: number
  /** Por dónde entra Olterra a la CLI. Telnet solo si la OLT no acepta su usuario por SSH. */
  cli_protocol: CliProtocol
  telnet_port: number
  /** El MikroTik por el que entra Olterra (null: conexión directa). */
  router_name: string | null
  /** Ese MikroTik ya es puerta; false: tiene el script viejo y hay que rotarlo una vez. */
  router_gateway: boolean | null
  /** pending (nunca consultada), online o unreachable: lo actualiza cada consulta. */
  status: string
  last_seen_at: string | null
  /** Perfiles que propone el alta en HSGQ y BCD: los de la última alta o los fijados. */
  default_line_profile?: number | null
  default_srv_profile?: number | null
  created_at: string
}

export type CliProtocol = 'ssh' | 'telnet'

export interface OltCreate {
  name: string
  /** Marca: vsol-gpon (por omisión), hsgq-gpon o bcd-gpon. */
  driver?: string
  model?: string
  firmware?: string
  router_id?: string
  real_ip?: string
  ssh_port: number
  snmp_port: number
  cli_protocol?: CliProtocol
  telnet_port?: number
  /** Vacío: el usuario de fábrica de VSOL (lo informa /v1/olts/defaults). */
  username?: string
  /** Vacío en una OLT nueva: el servidor usa su clave de fábrica. */
  password?: string
  enable_password?: string
  snmp_community?: string
  latitude?: number
  longitude?: number
}

export interface OltCreated extends Olt {
  used_default_credentials: boolean
}

export interface DriverOption {
  key: string
  label: string
  /** Si Olterra sabe aprovisionar y cambiar cosas en esta marca (si no, solo lee). */
  writes: boolean
}

export interface OltDefaults {
  username: string
  password_configured: boolean
  drivers: DriverOption[]
}

/** Solo lo que cambia. En enable y comunidad SNMP, una cadena vacía la quita. */
export interface OltUpdate {
  driver?: string
  model?: string
  firmware?: string
  real_ip?: string
  ssh_port?: number
  snmp_port?: number
  cli_protocol?: CliProtocol
  telnet_port?: number
  username?: string
  password?: string
  enable_password?: string
  snmp_community?: string
  /** Perfiles con que se dan de alta las ONU (HSGQ, BCD). */
  default_line_profile?: number | null
  default_srv_profile?: number | null
}

/** Claves nuevas del usuario con el que Olterra entra a la OLT (al menos una). */
export interface OltPasswordChange {
  new_password?: string
  new_enable_password?: string
}

export type CommandScope = 'olt' | 'pon' | 'onu'

export interface Command {
  key: string
  command: string
  scope: CommandScope
  verified: boolean
  parsed: boolean
  notes: string
}

export interface QueryRequest {
  commands: string[]
  pon: number[]
  onu: string[]
}

export type PlanStatus = 'queued' | 'ok' | 'partial' | 'failed' | 'expired' | 'rejected'

export interface PlanOutput {
  key: string
  params: Record<string, number | string>
  ok: boolean
  error: string | null
  output: string | null
  data?: unknown
  parse_error?: string
}

/** Un paso de cambio de modo (configure terminal…) que falló: no es una llamada del catálogo. */
export interface SessionError {
  command: string
  error: string | null
  output: string | null
}

export interface PlanResult {
  status: PlanStatus
  error: string | null
  executor: string
  host_key: string | null
  outputs?: PlanOutput[]
  session_errors?: SessionError[]
}

export interface Plan {
  plan_id: string
  olt_id: string
  status: PlanStatus
  created_at: string
  finished_at: string | null
  result: PlanResult | null
}

export interface PlanSummary {
  plan_id: string
  status: PlanStatus
  requested_by: string
  commands: string[]
  created_at: string
  finished_at: string | null
}

export interface TunnelRouter {
  id: string
  name: string
  peer_index: number
  overlay_ip: string
  /** wireguard (RouterOS 7) o sstp (RouterOS 6) */
  transport: 'wireguard' | 'sstp'
  wg_public_key: string | null
  ppp_user: string | null
  routeros_version: string | null
  /** Puerto del SSH del MikroTik: por ahí entra Olterra a la puerta. */
  ssh_port: number
  /** Su script ya lo deja como puerta: toda OLT nueva funciona sola. Si no, hay que rotarlo una vez. */
  gateway: boolean
  created_at: string
}

export interface RouterScripts {
  router: TunnelRouter
  isp_script: string
  /** Para pegar en el concentrador solo si Olterra no pudo darlo de alta sola. */
  hub_script: string
  hub_registered: boolean
  hub_error: string | null
}

export type Severity = 'error' | 'advertencia' | 'info'

export interface Finding {
  kind: string
  severity: Severity
  title: string
  detail: string
  suggestion: string
  refs: Record<string, string | number | null>
}

export type ReconFileKind = 'onus' | 'secrets' | 'sessions' | 'customers'

export interface ReconFile {
  kind: ReconFileKind
  name: string
  records: number
}

export interface ReconSummary {
  id: string
  created_at: string
  requested_by: string
  source: 'api' | 'upload' | 'demo'
  files: ReconFile[]
  counts: Record<string, number>
}

export interface Recon extends ReconSummary {
  findings: Finding[]
}

// --- Aprovisionamiento (api/schemas.py y drivers/vsol_gpon/provisioning.py) ---------------

export interface Tcont {
  id: number
  name: string
  dba: string
}

export interface Gemport {
  id: number
  tcont: number
  name: string
  limit_down: string | null
}

export interface OnuService {
  name: string
  gemport: number
  vlan: number
}

export interface ServicePort {
  id: number
  gemport: number
  user_vlan: number
  vlan: number
  cos: number
}

/** WAN en modo router con PPPoE: la ONU marca. */
export interface Wan {
  index: number
  mtu: number
  vlan: number
  cos: number
  nat: boolean
  binds: string[]
}

export type WanService = 'telnet' | 'ftp' | 'http' | 'https' | 'tftp' | 'ssh'

/** Gestión remota de la ONU: firewall y qué responde desde internet (la WAN). */
export interface Management {
  /** null = no se toca. */
  firewall: 'disable' | 'low' | 'middle' | 'high' | null
  ping_wan: boolean
  /** Lo que no está aquí se cierra desde la WAN. Desde la LAN todo sigue abierto. */
  wan_access: WanService[]
  /** Usuario de administración de la ONU; null = sus cuentas no se tocan. */
  admin_user: string | null
  /** Cuenta normal del cliente (user); null = desactivada. */
  user_account: string | null
}

export interface TemplateBody {
  auth_profile: string
  onu_profile: string | null
  tconts: Tcont[]
  gemports: Gemport[]
  services: OnuService[]
  service_ports: ServicePort[]
  wan: Wan | null
  wifi: { ssid_index: number } | null
  management: Management | null
}

export interface ProvisionTemplate {
  id: string
  name: string
  driver: string
  body: TemplateBody
  /** Las claves de las cuentas de la ONU no se devuelven: solo si están guardadas. */
  onu_admin_password_set: boolean
  onu_user_password_set: boolean
  created_at: string
  updated_at: string
}

export interface TemplateIn {
  name: string
  body: TemplateBody
  /** Sin valor se deja la guardada. */
  onu_admin_password?: string
  onu_user_password?: string
}

/** PPPoE y WiFi del cliente. Las claves solo viajan selladas; la API no las devuelve nunca. */
interface CustomerService {
  template_id: string
  pppoe_user?: string
  pppoe_password?: string
  /** Como lo escribe el cliente: tildes y espacios los arregla Olterra (la OLT no los acepta). */
  wifi_name?: string
  wifi_key?: string
}

/** Alta de una ONU nueva: lo que sabe quien aprovisiona. Lo técnico lo resuelve Olterra. */
export interface AuthorizeIn extends CustomerService {
  pon: number
  serial: string
  /** Nombre del cliente tal cual (José Pérez → Jose_Perez en la OLT). */
  customer: string
  equipment_id?: string
  /** Vacío: la primera posición libre del PON. */
  onu?: number
  /** Dónde tiene la OLT este mismo serial (sin servicio): se borra antes del alta. */
  replace?: OnuRef
}

/** Internet y WiFi de una ONU ya autorizada. */
export interface ConfigureIn extends CustomerService {
  pon: number
  onu: number
}

export type JobStepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped'

export interface JobStep {
  key: string
  label: string
  status: JobStepStatus
  message: string | null
}

/** Un alta, "configurar internet" o un cambio de clave de la OLT, que avanza solo en el servidor. */
export interface ProvisionJob {
  id: string
  olt_id: string
  kind: 'authorize' | 'configure' | 'olt_password'
  status: 'running' | 'done' | 'failed'
  step: string
  template_name: string | null
  pon: number | null
  onu: number | null
  serial: string | null
  description: string | null
  pppoe_user: string | null
  wifi_ssid: string | null
  equipment_id: string | null
  /** Cambio de clave: el usuario de la OLT al que se le cambió. */
  username: string | null
  phase: string | null
  rx_dbm: number | null
  /** Comandos sin validar que corre (solo en modo laboratorio). */
  unverified: string[]
  steps: JobStep[]
  error: string | null
  created_at: string
  finished_at: string | null
}

/** Una ONU de la OLT según "show interface brief": dónde está, de quién es y si está arriba. */
export interface OnuPort {
  pon: number
  onu: number
  description: string | null
  up: boolean
}

export interface InterfacesBrief {
  pons: number[]
  onus: OnuPort[]
}

/** Una ONU conectada que la OLT todavía no autoriza. */
export interface AutofindRow {
  pon: number | null
  serial: string
  index: number | null
  model: string | null
}

export interface OnuRef {
  pon: number
  onu: number
}

export interface WritePlan {
  plan_id: string
  olt_id: string
  status: PlanStatus
  created_at: string
  /** Comandos sin captura de laboratorio que este plan corre (solo en modo laboratorio). */
  unverified: string[]
}

/** Lo que devuelve la consulta onu.service_config ya interpretada ("copiar una ONU"). */
export interface OnuRunningConfig {
  onu: number
  serial: string | null
  template: TemplateBody
  client: {
    serial?: string
    description?: string
    equipment_id?: string
    pppoe_user?: string
    wifi_ssid?: string
  }
  ignored: string[]
}

/** Un respaldo de la configuración de la OLT ("show running-config", con las claves tapadas). */
export interface Backup {
  id: string
  olt_id: string
  trigger: 'auto' | 'manual'
  status: 'pending' | 'ok' | 'failed'
  requested_by: string
  size_bytes: number | null
  line_count: number | null
  /** Distinto del respaldo anterior. */
  changed: boolean | null
  added: number | null
  removed: number | null
  error: string | null
  created_at: string
  finished_at: string | null
}

export interface BackupDetail extends Backup {
  content: string
}

export interface DiffLine {
  kind: '+' | '-' | ' ' | '@'
  text: string
}

export interface BackupDiff {
  to_id: string
  /** El respaldo anterior con el que se compara (null si es el primero). */
  from_id: string | null
  from_created_at: string | null
  added: number
  removed: number
  lines: DiffLine[]
}

/** Una entrada de la bitácora: quién, qué, cuándo, desde dónde, antes y después. */
export interface AuditEntry {
  id: number
  actor: string
  action: string
  target_type: string | null
  target_id: string | null
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  source_ip: string | null
  created_at: string
}

export interface AuditQuery {
  limit?: number
  before?: number
  target_id?: string
  action?: string
}

/** Lo último que se sabe de una ONU (del monitoreo). */
export interface OnuStatus {
  olt_id: string
  pon: number
  onu: number
  serial: string | null
  /** La descripción que tiene la ONU en la OLT. */
  description: string | null
  /** El nombre del cliente puesto en el panel; manda sobre la descripción. */
  customer_name: string | null
  phase: string | null
  /** La fase en palabras: En línea, Sin luz (fibra)… */
  phase_label: string
  online: boolean
  rx_dbm: number | null
  /** Desde cuándo está en línea o caída. */
  status_since: string
  last_online_at: string | null
  updated_at: string
  /** Bajada y subida promedio entre las dos últimas lecturas de tráfico (bit/s). */
  down_bps?: number | null
  up_bps?: number | null
  /** Cuándo se leyó el tráfico (cada 5 minutos; la BCD no lo da). */
  traffic_at?: string | null
  /** Velocidad del plan del cliente (Mbps), puesta en la ficha. */
  plan_mbps?: number | null
  /** Usuario PPPoE con que navega: por el nombre del cliente o puesto a mano. */
  pppoe_user?: string | null
  pppoe_user_source?: 'nombre' | 'manual' | null
  /** Su sesión en el MikroTik ahora (null: no hay sesión activa). */
  pppoe?: PppoeSession | null
}

/** La sesión PPPoE del cliente en el MikroTik (último sondeo del router, cada 5 minutos). */
export interface PppoeSession {
  mac: string | null
  address: string | null
  uptime: string | null
  plan_down_bps: number | null
  plan_up_bps: number | null
  seen_at: string
}

/** Bajada y subida promedio entre dos lecturas de tráfico (cada 5 minutos). */
export interface OnuRate {
  at: string
  down_bps: number
  up_bps: number
}

/** Lo que bajó y subió una ONU en una hora, y el pico de su promedio de 15 minutos. */
export interface OnuTrafficHour {
  hour: string
  down_bytes: number
  up_bytes: number
  peak_down_bps: number
  peak_up_bps: number
}

export interface OnuTraffic {
  /** False si la marca de la OLT no da el tráfico por ONU (BCD). */
  supported: boolean
  every_minutes: number
  down_bps: number | null
  up_bps: number | null
  traffic_at: string | null
  plan_mbps: number | null
  /** El plan salió de la cola del MikroTik (no se puso a mano). */
  plan_from_router: boolean
  /** De dónde sale el tráfico: la OLT o el MikroTik (BCD). */
  source: 'olt' | 'mikrotik' | null
  hours: OnuTrafficHour[]
  /** Velocidad cada 5 minutos, hasta 8 días. */
  rates: OnuRate[]
}

/** onu.wan_status (VSOL): la WAN como la reporta la ONU. Nunca trae la clave. */
export interface WanStatus {
  index: number
  mode: string | null
  /** PPPOE, DHCP o STATIC. */
  connection: string | null
  kind: string | null
  vlan: number | null
  nat: boolean | null
  pppoe_user: string | null
  /** connected, disconnected… */
  status: string | null
  mtu: number | null
  ip: string | null
}

/** onu.wifi_status (VSOL): el primer SSID como lo reporta la ONU, sin la clave. */
export interface WifiStatus {
  index: number | null
  name: string | null
  enabled: boolean | null
  hidden: boolean | null
  auth: string | null
  encrypt: string | null
  rekey_s: number | null
}

/** onu.wan_config (VSOL): una WAN PPPoE que guarda la OLT; se reescribe con otro usuario y clave. */
export interface PppoeWan {
  kind: 'wan_conn' | 'wan_adv'
  index: number
  route: string
  tail: string
  pppoe_user: string
  vlan: number | null
}

export interface OnuSample {
  at: string
  online: boolean
  rx_dbm: number | null
}

export type AlarmKind = 'olt_unreachable' | 'pon_down' | 'onu_offline' | 'rx_low' | 'rx_high'

export interface Alarm {
  id: string
  olt_id: string
  olt_name: string | null
  /** 0 = toda la OLT. */
  pon: number
  /** 0 = toda la OLT o todo el PON. */
  onu: number
  kind: AlarmKind
  severity: 'critical' | 'warning'
  message: string
  started_at: string
  last_seen_at: string
  cleared_at: string | null
}

export interface OltHealth {
  id: string
  name: string
  /** Marca: vsol-gpon, hsgq-gpon o bcd-gpon. */
  driver: string
  status: string
  monitored_at: string | null
  onus: number
  online: number
  offline: number
  low_signal: number
  alarms: number
}

export interface MonitoringSummary {
  /** Cada cuánto se sondea (0 = apagado). */
  every_minutes: number
  onus: number
  online: number
  offline: number
  low_signal: number
  critical: number
  warning: number
  olts: OltHealth[]
}

export interface OnuHistory {
  status: OnuStatus
  samples: OnuSample[]
  alarms: Alarm[]
}

export type OnuFilter = 'all' | 'online' | 'offline' | 'low'

// --- Mapa FTTH ---

export type BoxKind = 'nap' | 'ceo' | 'odf'
export type Splitter = '1:2' | '1:4' | '1:8' | '1:16' | '1:32' | '1:64'

export interface MapBox {
  id: string
  kind: BoxKind
  name: string
  lat: number
  lng: number
  ports: number
  /** Puertos con cliente. */
  used: number
  splitter: string | null
  olt_id: string | null
  pon: number | null
  notes: string | null
  /** Clientes de la caja que están caídos (monitoreo). */
  down: number
  low_signal: number
}

export interface MapPort {
  port: number
  olt_id: string
  pon: number
  onu: number
  description: string | null
  /** null si el monitoreo todavía no la vio. */
  online: boolean | null
  phase_label: string | null
  rx_dbm: number | null
}

export interface MapBoxDetail extends MapBox {
  port_list: MapPort[]
}

export interface MapBoxIn {
  kind: BoxKind
  name: string
  lat: number
  lng: number
  ports: number
  splitter?: Splitter | null
  olt_id?: string | null
  pon?: number | null
  notes?: string | null
}

export type MapBoxPatch = Partial<MapBoxIn>

export interface MapPole {
  id: string
  name: string | null
  lat: number
  lng: number
  owner: string | null
  notes: string | null
}

export interface MapCable {
  id: string
  name: string
  fibers: number
  /** Puntos [lng, lat] en orden. */
  coords: [number, number][]
  length_m: number
  notes: string | null
}

export interface MapOlt {
  id: string
  name: string
  status: string
  lat: number | null
  lng: number | null
}

export interface MapData {
  olts: MapOlt[]
  boxes: MapBox[]
  poles: MapPole[]
  cables: MapCable[]
}

export interface FeasibilityOption {
  box: MapBox
  distance_m: number
  free_ports: number
}

export interface Feasibility {
  radius_m: number
  options: FeasibilityOption[]
}

export type UserRole = 'admin' | 'tecnico' | 'lectura'

/** Un usuario del ISP (lo administra el admin del ISP en Usuarios). */
export interface IspUser {
  id: string
  username: string
  display_name: string
  role: UserRole
  /** Todavía tiene la contraseña inicial. */
  must_change_password: boolean
  disabled: boolean
  /** Bloqueado 15 minutos por intentos fallidos. */
  locked: boolean
  last_login_at: string | null
  created_at: string
}

export interface IspUserWithPassword {
  user: IspUser
  /** Se muestra una sola vez; hay que cambiarla al entrar. */
  initial_password: string
}

export interface IspUserUpdate {
  display_name?: string
  role?: UserRole
  disabled?: boolean
}
