import { api } from './client'
import type {
  Alarm,
  AuditEntry,
  AuditQuery,
  Backup,
  BackupDetail,
  BackupDiff,
  Command,
  Feasibility,
  MapBox,
  MapBoxDetail,
  MapBoxIn,
  MapBoxPatch,
  MapCable,
  MapData,
  MapOlt,
  MapPole,
  Health,
  IspUser,
  IspUserUpdate,
  IspUserWithPassword,
  Me,
  Olt,
  OltCreate,
  OltCreated,
  OltDefaults,
  OltPasswordChange,
  OltUpdate,
  OnuRef,
  ProvisionTemplate,
  TemplateIn,
  AuthorizeIn,
  ConfigureIn,
  LoginOut,
  MonitoringSummary,
  OnuFilter,
  OnuHistory,
  OnuStatus,
  OnuTraffic,
  PppoeWan,
  ProvisionJob,
  WritePlan,
  Plan,
  PlanSummary,
  QueryRequest,
  Recon,
  ReconSummary,
  RouterScripts,
  TunnelRouter,
} from './types'

export { ApiError } from './client'
export type * from './types'

export const getHealth = () => api<Health>('/health', { auth: false })
export const getMe = (key?: string) => api<Me>('/v1/me', { key })
export const login = (username: string, password: string, remember: boolean) =>
  api<LoginOut>('/v1/auth/login', { json: { username, password, remember }, auth: false })
export const logout = () => api<void>('/v1/auth/logout', { method: 'POST' })
export const changePassword = (current: string, next: string) =>
  api<void>('/v1/auth/password', {
    json: { current_password: current, new_password: next },
  })

export const listOlts = () => api<Olt[]>('/v1/olts')
export const getOlt = (id: string) => api<Olt>(`/v1/olts/${encodeURIComponent(id)}`)
export const getOltDefaults = () => api<OltDefaults>('/v1/olts/defaults')
export const createOlt = (body: OltCreate) => api<OltCreated>('/v1/olts', { json: body })
export const deleteOlt = (id: string) =>
  api<void>(`/v1/olts/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const updateOlt = (id: string, body: OltUpdate) =>
  api<Olt>(`/v1/olts/${encodeURIComponent(id)}`, { method: 'PATCH', json: body })
export const listCommands = (id: string) =>
  api<Command[]>(`/v1/olts/${encodeURIComponent(id)}/commands`)
export const queryOlt = (id: string, body: QueryRequest) =>
  api<Plan>(`/v1/olts/${encodeURIComponent(id)}/queries`, { json: body })
export const listPlans = (id: string) =>
  api<PlanSummary[]>(`/v1/olts/${encodeURIComponent(id)}/plans`)
export const getPlan = (id: string, signal?: AbortSignal) =>
  api<Plan>(`/v1/plans/${encodeURIComponent(id)}`, { signal })

export const listTemplates = () => api<ProvisionTemplate[]>('/v1/provision-templates')
export const getTemplate = (id: string) =>
  api<ProvisionTemplate>(`/v1/provision-templates/${encodeURIComponent(id)}`)
export const createTemplate = (body: TemplateIn) =>
  api<ProvisionTemplate>('/v1/provision-templates', { json: body })
export const updateTemplate = (id: string, body: TemplateIn) =>
  api<ProvisionTemplate>(`/v1/provision-templates/${encodeURIComponent(id)}`, {
    method: 'PUT',
    json: body,
  })
export const deleteTemplate = (id: string) =>
  api<void>(`/v1/provision-templates/${encodeURIComponent(id)}`, { method: 'DELETE' })

/** ONU nuevas en todos los PON y la lista de ONU con su cliente, en una sola lectura. */
export const scanOnus = (oltId: string) =>
  api<Plan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/scan`, { method: 'POST' })
export const authorizeOnu = (oltId: string, body: AuthorizeIn) =>
  api<ProvisionJob>(`/v1/olts/${encodeURIComponent(oltId)}/onus/authorize`, { json: body })
export const configureOnu = (oltId: string, body: ConfigureIn) =>
  api<ProvisionJob>(`/v1/olts/${encodeURIComponent(oltId)}/onus/configure`, { json: body })
export const getJob = (id: string, signal?: AbortSignal) =>
  api<ProvisionJob>(`/v1/provision-jobs/${encodeURIComponent(id)}`, { signal })
export const listJobs = (oltId: string, kind: 'onu' | 'olt_password' = 'onu') =>
  api<ProvisionJob[]>(`/v1/olts/${encodeURIComponent(oltId)}/provision-jobs?kind=${kind}`)
/** Cambia la clave en la OLT: la pone, entra con ella y solo entonces la guarda (trabajo). */
export const changeOltPassword = (oltId: string, body: OltPasswordChange) =>
  api<ProvisionJob>(`/v1/olts/${encodeURIComponent(oltId)}/password`, { json: body })
export const rebootOnu = (oltId: string, body: OnuRef) =>
  api<WritePlan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/reboot`, { json: body })
export const deleteOnu = (oltId: string, body: OnuRef) =>
  api<WritePlan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/delete`, { json: body })
/** Cambia el nombre en la OLT (sin espacios ni tildes) y guarda. */
export const renameOnuOnOlt = (oltId: string, body: OnuRef & { description: string }) =>
  api<WritePlan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/description`, { json: body })
/** Alta con los perfiles de línea y de servicio de la OLT (HSGQ, BCD), nombre y guardar. */
export const authorizeWithProfiles = (
  oltId: string,
  body: OnuRef & {
    serial: string
    line_profile: number
    srv_profile: number
    customer: string
    /** Dónde tiene la OLT este mismo serial (sin servicio): se borra antes del alta. */
    replace?: OnuRef
  },
) => api<WritePlan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/authorize-profiles`, { json: body })
/** Nombre y clave del WiFi desde la OLT (VSOL). La clave viaja sellada y no se guarda. */
export const changeOnuWifi = (
  oltId: string,
  body: OnuRef & { ssid: string; wifi_key: string; ssid_index?: number; hidden?: boolean },
) => api<WritePlan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/wifi`, { json: body })
/** Usuario y clave PPPoE de una WAN que ya guarda la OLT (VSOL), con sus mismas opciones. */
export const changeOnuPppoe = (
  oltId: string,
  body: OnuRef & {
    wan: Pick<PppoeWan, 'kind' | 'index' | 'route' | 'tail'>
    pppoe_user: string
    pppoe_password: string
  },
) => api<WritePlan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/pppoe`, { json: body })
/** Perfiles de línea y de servicio (solo HSGQ). */
export const changeOnuProfiles = (
  oltId: string,
  body: OnuRef & { line_profile: number; srv_profile: number },
) => api<WritePlan>(`/v1/olts/${encodeURIComponent(oltId)}/onus/profiles`, { json: body })

export const listBackups = (oltId: string) =>
  api<Backup[]>(`/v1/olts/${encodeURIComponent(oltId)}/backups`)
/** Respalda ya la configuración de la OLT (una lectura de show running-config). */
export const backupNow = (oltId: string) =>
  api<Backup>(`/v1/olts/${encodeURIComponent(oltId)}/backups`, { method: 'POST' })
export const getBackup = (id: string) => api<BackupDetail>(`/v1/backups/${encodeURIComponent(id)}`)
/** Qué cambió desde el respaldo anterior (o desde ``against``). */
export const diffBackup = (id: string, against?: string) =>
  api<BackupDiff>(
    `/v1/backups/${encodeURIComponent(id)}/diff` +
      (against ? `?against=${encodeURIComponent(against)}` : ''),
  )

export const getMonitoringSummary = () => api<MonitoringSummary>('/v1/monitoring/summary')
export const listOnuStatus = (query: { olt_id?: string; filter?: OnuFilter; q?: string } = {}) => {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) if (value) params.set(name, String(value))
  const search = params.toString()
  return api<OnuStatus[]>(`/v1/monitoring/onus${search ? `?${search}` : ''}`)
}
export const getOnuHistory = (oltId: string, pon: number, onu: number, hours = 168) =>
  api<OnuHistory>(`/v1/monitoring/onus/${encodeURIComponent(oltId)}/${pon}/${onu}?hours=${hours}`)
/** Consumo por hora de una ONU (lo lee el monitoreo cada 15 minutos). */
export const getOnuTraffic = (oltId: string, pon: number, onu: number, days = 7) =>
  api<OnuTraffic>(
    `/v1/monitoring/onus/${encodeURIComponent(oltId)}/${pon}/${onu}/traffic?days=${days}`,
  )
export const listAlarms = (state: 'open' | 'all' = 'open', oltId?: string) =>
  api<Alarm[]>(`/v1/alarms?state=${state}` + (oltId ? `&olt_id=${encodeURIComponent(oltId)}` : ''))
/** Sondea ya la OLT (estado y potencia de sus ONU). */
export const pollOlt = (oltId: string) =>
  api<{ queued: boolean }>(`/v1/olts/${encodeURIComponent(oltId)}/monitoring/poll`, {
    method: 'POST',
  })

export const getMapConfig = () => api<{ style_url: string }>('/v1/map/config')
export const getMap = () => api<MapData>('/v1/map')
export const createBox = (body: MapBoxIn) => api<MapBox>('/v1/map/boxes', { json: body })
export const getBox = (id: string) => api<MapBoxDetail>(`/v1/map/boxes/${encodeURIComponent(id)}`)
export const updateBox = (id: string, body: MapBoxPatch) =>
  api<MapBoxDetail>(`/v1/map/boxes/${encodeURIComponent(id)}`, { method: 'PATCH', json: body })
export const deleteBox = (id: string) =>
  api<void>(`/v1/map/boxes/${encodeURIComponent(id)}`, { method: 'DELETE' })
/** Pone un cliente (ONU) en un puerto; si estaba en otro, lo mueve. */
export const assignPort = (
  boxId: string,
  port: number,
  onu: { olt_id: string; pon: number; onu: number },
) =>
  api<MapBoxDetail>(`/v1/map/boxes/${encodeURIComponent(boxId)}/ports/${port}`, {
    method: 'PUT',
    json: onu,
  })
export const releasePort = (boxId: string, port: number) =>
  api<MapBoxDetail>(`/v1/map/boxes/${encodeURIComponent(boxId)}/ports/${port}`, {
    method: 'DELETE',
  })
export const createPole = (body: Omit<MapPole, 'id'>) =>
  api<MapPole>('/v1/map/poles', { json: body })
export const deletePole = (id: string) =>
  api<void>(`/v1/map/poles/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const createCable = (body: Omit<MapCable, 'id' | 'length_m'>) =>
  api<MapCable>('/v1/map/cables', { json: body })
export const updateCable = (id: string, body: Partial<Pick<MapCable, 'name' | 'fibers'>>) =>
  api<MapCable>(`/v1/map/cables/${encodeURIComponent(id)}`, { method: 'PATCH', json: body })
export const deleteCable = (id: string) =>
  api<void>(`/v1/map/cables/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const placeOlt = (id: string, lat: number, lng: number) =>
  api<MapOlt>(`/v1/map/olts/${encodeURIComponent(id)}/location`, {
    method: 'PUT',
    json: { lat, lng },
  })
/** Cajas con puertos libres cerca de un punto (lo que pregunta un prospecto). */
export const feasibility = (lat: number, lng: number, radiusM = 300) =>
  api<Feasibility>(`/v1/map/feasibility?lat=${lat}&lng=${lng}&radius_m=${radiusM}`)

export const listAudit = (query: AuditQuery = {}) => {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(name, String(value))
  }
  const search = params.toString()
  return api<AuditEntry[]>(`/v1/audit${search ? `?${search}` : ''}`)
}

export const listRouters = () => api<TunnelRouter[]>('/v1/tunnel/routers')
export const createRouter = (name: string, routerosVersion?: string, sshPort = 22) =>
  api<RouterScripts>('/v1/tunnel/routers', {
    json: { name, routeros_version: routerosVersion || null, ssh_port: sshPort },
  })
/** Corrige el puerto SSH del MikroTik sin rotar: el script ya importado sigue sirviendo. */
export const updateRouterPort = (id: string, sshPort: number) =>
  api<TunnelRouter>(`/v1/tunnel/routers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    json: { ssh_port: sshPort },
  })
/** Rota las credenciales; con otra versión de RouterOS cambia el transporte (6 → SSTP). */
export const rotateRouter = (id: string, routerosVersion?: string, sshPort?: number) => {
  const json: Record<string, unknown> = {}
  if (routerosVersion) json.routeros_version = routerosVersion
  if (sshPort !== undefined) json.ssh_port = sshPort
  return api<RouterScripts>(`/v1/tunnel/routers/${encodeURIComponent(id)}/script`, {
    method: 'POST',
    json: Object.keys(json).length ? json : undefined,
  })
}

export const listRecons = (limit = 20) => api<ReconSummary[]>(`/v1/reconciliations?limit=${limit}`)
export const getRecon = (id: string) => api<Recon>(`/v1/reconciliations/${encodeURIComponent(id)}`)
export const runReconDemo = () => api<Recon>('/v1/reconciliations/demo', { method: 'POST' })
export const runReconFiles = (form: FormData) => api<Recon>('/v1/reconciliations/files', { form })

export const setOnuCustomerName = (oltId: string, pon: number, onu: number, name: string | null) =>
  api<OnuStatus>(`/v1/monitoring/onus/${encodeURIComponent(oltId)}/${pon}/${onu}/name`, {
    method: 'PUT',
    json: { customer_name: name },
  })

/** Velocidad del plan del cliente (Mbps) para la raya de la gráfica; null la quita. */
export const setOnuPlan = (oltId: string, pon: number, onu: number, planMbps: number | null) =>
  api<OnuStatus>(`/v1/monitoring/onus/${encodeURIComponent(oltId)}/${pon}/${onu}/plan`, {
    method: 'PUT',
    json: { plan_mbps: planMbps },
  })

/** Con qué usuario PPPoE navega la ONU; null vuelve a buscarlo por el nombre del cliente. */
export const setOnuPppoeUser = (oltId: string, pon: number, onu: number, user: string | null) =>
  api<OnuStatus>(`/v1/monitoring/onus/${encodeURIComponent(oltId)}/${pon}/${onu}/pppoe-user`, {
    method: 'PUT',
    json: { pppoe_user: user },
  })

export const listUsers = () => api<IspUser[]>('/v1/users')
export const createUser = (username: string, displayName: string, role: string) =>
  api<IspUserWithPassword>('/v1/users', {
    json: { username, display_name: displayName, role },
  })
export const updateUser = (id: string, changes: IspUserUpdate) =>
  api<IspUser>(`/v1/users/${encodeURIComponent(id)}`, { method: 'PATCH', json: changes })
export const resetUserPassword = (id: string) =>
  api<IspUserWithPassword>(`/v1/users/${encodeURIComponent(id)}/password`, { method: 'POST' })
export const renameTenant = (name: string) =>
  api<Me['tenant']>('/v1/tenant', { method: 'PATCH', json: { name } })
