// Qué capítulo del manual explica cada pantalla: lo usa el botón Ayuda de todas las pantallas.
// Va aparte de manual.ts para que el texto del manual solo se descargue al abrirlo. Los id y los
// títulos son los de manual.ts (lo comprueba manual.test.ts).

export interface HelpEntry {
  /** El id del capítulo en manual.ts (es el #ancla en /manual). */
  id: string
  title: string
  /** Las pantallas (nombre de la ruta) que explica. */
  routes: string[]
}

export const HELP: HelpEntry[] = [
  { id: 'empezar', title: 'Primeros pasos', routes: ['change-password'] },
  { id: 'inicio', title: 'Inicio', routes: ['panel'] },
  { id: 'clientes', title: 'Clientes', routes: ['clients'] },
  { id: 'ficha', title: 'Ficha del cliente', routes: ['onu'] },
  { id: 'autorizar', title: 'Autorizar ONU', routes: ['provision', 'olt-provision'] },
  { id: 'alarmas', title: 'Alarmas', routes: ['alarms'] },
  { id: 'mapa', title: 'Mapa FTTH', routes: ['map'] },
  {
    id: 'olt',
    title: 'OLT',
    routes: ['olts', 'olt-new', 'olt', 'olt-edit', 'olt-password', 'olt-backups'],
  },
  { id: 'tunel', title: 'Túnel', routes: ['tunnel'] },
  { id: 'planes', title: 'Planes', routes: ['templates', 'template-new', 'template-edit'] },
  { id: 'usuarios', title: 'Usuarios', routes: ['users'] },
  { id: 'conciliacion', title: 'Conciliación', routes: ['recons', 'recon-new', 'recon'] },
  { id: 'bitacora', title: 'Bitácora', routes: ['audit'] },
]

/** El capítulo que explica una pantalla (por el nombre de su ruta). */
export function chapterForRoute(routeName: string): HelpEntry | undefined {
  return HELP.find((entry) => entry.routes.includes(routeName))
}
