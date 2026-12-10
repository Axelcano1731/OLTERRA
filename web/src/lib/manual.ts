// Manual de uso de Olterra: lo que se ve en /manual. Qué capítulo explica cada pantalla está en
// manualHelp.ts (el botón Ayuda), para no cargar este texto en todas.
// Los nombres de botones y pestañas van entre ** (se pintan en negrita) y deben ser los mismos
// que en la interfaz: si cambia un texto en una pantalla, cambia aquí en el mismo PR.

export type ManualBlock =
  | { kind: 'p'; text: string }
  | { kind: 'steps'; items: string[] }
  | { kind: 'list'; items: string[] }
  | { kind: 'tip'; text: string }
  | { kind: 'warn'; text: string }
  | { kind: 'table'; head: string[]; rows: string[][] }

export interface ManualTopic {
  id: string
  title: string
  blocks: ManualBlock[]
}

export interface ManualChapter {
  id: string
  title: string
  summary: string
  /** Botón para ir a la pantalla desde el manual. */
  open?: { name: string; label: string }
  /** Permiso que hace falta para usar la pantalla (el capítulo se ve igual). */
  scope?: string
  topics: ManualTopic[]
}

const p = (text: string): ManualBlock => ({ kind: 'p', text })
const steps = (...items: string[]): ManualBlock => ({ kind: 'steps', items })
const list = (...items: string[]): ManualBlock => ({ kind: 'list', items })
const tip = (text: string): ManualBlock => ({ kind: 'tip', text })
const warn = (text: string): ManualBlock => ({ kind: 'warn', text })
const table = (head: string[], rows: string[][]): ManualBlock => ({ kind: 'table', head, rows })

export const MANUAL: ManualChapter[] = [
  {
    id: 'empezar',
    title: 'Primeros pasos',
    summary: 'Entrar, elegir tu contraseña, moverte por Olterra y qué puede hacer cada usuario.',
    topics: [
      {
        id: 'entrar',
        title: 'Entrar',
        blocks: [
          steps(
            'Abre Olterra en el navegador (en el celular también funciona).',
            'Escribe tu **Usuario** y tu **Contraseña**. Te los da el administrador de tu ISP.',
            'Marca **Mantener la sesión en este equipo** solo si el equipo es tuyo: así no se cierra en 30 días. Sin marcarla, la sesión se cierra al cerrar la pestaña o a las 12 horas.',
            'Pulsa **Entrar**.',
          ),
          tip(
            'Si escribes mal la contraseña 5 veces, la cuenta se bloquea 15 minutos. Espera o pide al administrador que te la restablezca.',
          ),
          p(
            '**Entrar con una llave de API** es para integraciones (n8n, scripts), no para personas.',
          ),
        ],
      },
      {
        id: 'contrasena',
        title: 'Elegir y cambiar tu contraseña',
        blocks: [
          p(
            'La primera vez que entras, Olterra te pide elegir una contraseña tuya: la inicial solo sirve para eso.',
          ),
          steps(
            'Escribe la **Contraseña actual** (la inicial que te dieron).',
            'Escribe la **Contraseña nueva**, de al menos 10 caracteres. Una frase corta sirve, por ejemplo "fibra hasta la casa de Rosa".',
            'Repítela y pulsa **Guardar y entrar**.',
          ),
          p(
            'Para cambiarla después, abajo en el menú, debajo de tu nombre, pulsa **cambiar contraseña**. Las demás sesiones abiertas con tu usuario se cierran.',
          ),
          warn(
            'Olterra maneja las OLT de tus clientes: usa una contraseña que nadie adivine y no la compartas.',
          ),
        ],
      },
      {
        id: 'menu',
        title: 'Moverte por Olterra',
        blocks: [
          p(
            'El menú de la izquierda (en el celular se abre con el botón ☰) va en el orden en que se usa:',
          ),
          list(
            'Arriba, lo del día a día: **Inicio**, **Clientes**, **Autorizar ONU**, **Alarmas** (con el número de alarmas abiertas, en rojo si hay críticas) y **Mapa FTTH**.',
            '**Red**: **OLT** y **Túnel**, que se tocan al montar la red.',
            '**Ajustes**: **Planes**, **Usuarios**, **Conciliación** y **Bitácora**.',
            '**Manual**: esta guía.',
          ),
          p(
            'El buscador de arriba del menú (**Buscar cliente o serial**) está en todas las pantallas: escribe un nombre, un serial o una posición como 1/12 y pulsa Enter.',
          ),
          tip(
            'En casi todas las pantallas hay un botón **Ayuda** arriba a la derecha que abre la parte de este manual que habla de esa pantalla.',
          ),
        ],
      },
      {
        id: 'roles',
        title: 'Quién puede hacer qué',
        blocks: [
          p('Cada usuario tiene un rol. Lo pone el administrador en **Usuarios**.'),
          table(
            ['Rol', 'Puede'],
            [
              ['Admin', 'Todo, incluso usuarios, túnel y bitácora'],
              ['Técnico', 'Consultar, autorizar ONU, cambiar Wi‑Fi y PPPoE, y editar el mapa'],
              ['Solo lectura', 'Ver clientes, alarmas, mapa y consultas; no cambia nada'],
            ],
          ),
          p('Si un botón no aparece, lo más probable es que tu rol no lo tenga.'),
        ],
      },
    ],
  },
  {
    id: 'inicio',
    title: 'Inicio',
    summary: 'Cómo está tu red ahora mismo, en una sola pantalla.',
    open: { name: 'panel', label: 'Abrir Inicio' },
    topics: [
      {
        id: 'vistazo',
        title: 'La red de un vistazo',
        blocks: [
          p(
            'Arriba hay cuatro cifras. Cada una se puede tocar y lleva a la lista correspondiente:',
          ),
          list(
            '**Clientes en línea**: cuántas ONU están conectadas, de cuántas hay.',
            '**Caídos**: ONU sin servicio ahora. **ver cuáles** abre la lista.',
            '**Señal baja**: clientes con la señal por debajo de −25 dBm.',
            '**Alarmas abiertas**: cuántas hay y cuántas son críticas.',
          ),
          p(
            'Debajo, **Tus OLT**: cada OLT con cuántos clientes tiene en línea, cuántos con señal baja y hace cuánto se leyó. Tocar una OLT abre sus clientes.',
          ),
        ],
      },
      {
        id: 'pasos',
        title: 'Primeros pasos y estado de la plataforma',
        blocks: [
          p(
            'Mientras falte algo por montar, **Primeros pasos** dice qué sigue: conectar tu MikroTik al túnel, agregar tu OLT y conciliar. Desaparece cuando todo está hecho.',
          ),
          p(
            '**Estado de la plataforma** muestra si los servicios de Olterra responden. Si uno sale en rojo, las lecturas pueden llegar tarde: avisa al administrador de Olterra.',
          ),
        ],
      },
    ],
  },
  {
    id: 'clientes',
    title: 'Clientes',
    summary: 'La lista de todas las ONU con su estado, su señal y su consumo.',
    open: { name: 'clients', label: 'Abrir Clientes' },
    topics: [
      {
        id: 'buscar',
        title: 'Buscar y filtrar',
        blocks: [
          list(
            'En **Buscar por nombre, serial o posición (1/12)** escribe parte del nombre del cliente, su serial o su posición (PON/ONU).',
            'Los botones **Todos**, **En línea**, **Caídos** y **Señal baja** filtran la tabla.',
            'Tocar una OLT de arriba deja solo sus clientes.',
          ),
          tip(
            'Los filtros quedan en la dirección de la página: puedes guardarla en favoritos o mandarla a un compañero y verá la misma lista.',
          ),
        ],
      },
      {
        id: 'tabla',
        title: 'Cómo leer la tabla',
        blocks: [
          table(
            ['Columna', 'Qué dice'],
            [
              ['Cliente', 'El nombre del cliente y el serial de su ONU'],
              ['Dónde', 'La OLT, el PON y la posición de la ONU'],
              ['Estado', 'En línea, Sin luz (fibra), Apagada (sin energía), Desconectada…'],
              ['Señal', 'La potencia que recibe la ONU, en palabras y en dBm'],
              ['Consumo ahora', 'La velocidad de bajada de la última lectura'],
              ['Desde hace', 'Cuánto lleva en ese estado'],
            ],
          ),
          p('Toda la fila se puede tocar: abre la **ficha del cliente**.'),
        ],
      },
      {
        id: 'estados',
        title: 'Qué significa cada estado',
        blocks: [
          table(
            ['Estado', 'Qué pasa', 'Qué revisar'],
            [
              ['En línea', 'La ONU está conectada', '—'],
              [
                'Sin luz (fibra)',
                'A la ONU no le llega luz',
                'Fibra cortada o doblada, conector suelto o caja NAP',
              ],
              [
                'Apagada (sin energía)',
                'La ONU avisó que se quedó sin corriente',
                'Que esté enchufada; si son muchas del mismo PON, un corte de energía en la zona',
              ],
              ['Desconectada', 'La ONU no responde', 'Que esté encendida y conectada'],
              [
                'Autenticación fallida',
                'La OLT la rechaza',
                'Que esté autorizada con su serial correcto',
              ],
              ['Conectándose', 'Está arrancando', 'Espera uno o dos minutos'],
            ],
          ),
        ],
      },
      {
        id: 'senal',
        title: 'La señal (dBm)',
        blocks: [
          p(
            'La señal es la luz que le llega a la ONU, en dBm. Siempre es un número negativo: más cerca de cero es más luz.',
          ),
          table(
            ['Señal', 'Valor', 'Qué hacer'],
            [
              ['Buena', 'De −8 a −25 dBm', 'Nada'],
              ['Baja', 'De −25 a −27 dBm', 'Revisar conectores y empalmes: puede empezar a fallar'],
              ['Muy baja', 'Menos de −27 dBm', 'Ir a revisar: el cliente se cae o va lento'],
              ['Muy alta', 'Más de −8 dBm', 'Falta un atenuador: satura la ONU'],
            ],
          ),
        ],
      },
      {
        id: 'actualizar',
        title: 'Qué tan fresca es la información',
        blocks: [
          p(
            'Olterra lee el estado y la señal de cada OLT cada minuto, y el consumo cada 5 minutos. La lista se refresca sola cada 30 segundos.',
          ),
          p(
            'Si necesitas el dato de este instante, pulsa **Actualizar ahora**: Olterra pregunta a las OLT en ese momento.',
          ),
        ],
      },
    ],
  },
  {
    id: 'ficha',
    title: 'Ficha del cliente',
    summary:
      'Todo de un cliente: estado, señal, consumo, Internet y Wi‑Fi, equipos, alarmas y acciones.',
    topics: [
      {
        id: 'arriba',
        title: 'Lo de arriba',
        blocks: [
          p(
            'Arriba ves el nombre del cliente, si está en línea o caído, cómo está su señal, si tiene sesión PPPoE en el MikroTik y cuántas alarmas tiene abiertas. Debajo, en qué OLT, PON y posición está y su serial.',
          ),
          p(
            '**En la OLT** muestra la descripción que tiene la ONU guardada en la OLT, si le pusiste otro nombre en Olterra.',
          ),
        ],
      },
      {
        id: 'pestanas',
        title: 'Las pestañas',
        blocks: [
          table(
            ['Pestaña', 'Qué tiene'],
            [
              [
                'Resumen',
                'Estado, señal, consumo de hoy, velocidad ahora, la señal de las últimas 24 horas y las alarmas recientes',
              ],
              [
                'Señal',
                'La gráfica de la señal en 24 horas, 7 o 30 días, con las rayas de aviso (−25) y crítico (−27)',
              ],
              ['Consumo', 'La velocidad como MRTG y los GB de hoy, la semana y el mes'],
              [
                'Internet y Wi‑Fi',
                'La sesión PPPoE en el MikroTik y, en VSOL, el Wi‑Fi y el PPPoE de la ONU',
              ],
              ['Equipos', 'Las MAC que la OLT ve detrás de la ONU'],
              ['Alarmas', 'Las alarmas de los últimos 30 días'],
              ['Técnico', 'Óptica, distancia, puertos, versión y otros datos de la OLT'],
            ],
          ),
        ],
      },
      {
        id: 'consumo',
        title: 'Consumo: ¿el cliente llega a su plan?',
        blocks: [
          p(
            'En **Consumo**, **Velocidad** dibuja la bajada y la subida del cliente en Mbps, leídas cada 5 minutos, con una raya en la velocidad de su plan.',
          ),
          steps(
            'Si no ves la raya, en **Plan del cliente** pulsa **Poner**, escribe los Mbps del plan y **Guardar**. Si el MikroTik tiene una cola para el cliente, Olterra la toma de ahí.',
            'Mira **Al tope del plan**: el porcentaje del tiempo en que el cliente usó el 90 % o más de su plan.',
            'Elige **24 horas**, **7 días** o **30 días** para ver más tiempo.',
          ),
          tip(
            'Si el cliente se queja de lentitud y la gráfica toca la raya del plan, está usando todo lo que paga. Si nunca llega y la señal es buena, revisa su Wi‑Fi o sus equipos.',
          ),
          p(
            '**Consumo (GB)** muestra lo que bajó y subió por hora o por día. Los huecos en las gráficas son ratos en que la OLT no respondió o la ONU estuvo caída.',
          ),
          p(
            'La BCD no entrega el consumo por ONU: ahí Olterra lo saca de la sesión PPPoE del cliente en el MikroTik (ver la sesión en el MikroTik más abajo).',
          ),
        ],
      },
      {
        id: 'mikrotik',
        title: 'La sesión en el MikroTik',
        blocks: [
          p(
            'En **Internet y Wi‑Fi**, **Sesión en el MikroTik** dice si el cliente está navegando: su usuario PPPoE, la IP, la MAC, hace cuánto se conectó y la velocidad de su cola. Funciona con las tres marcas.',
          ),
          p(
            'Olterra busca el usuario PPPoE por el nombre del cliente. Si no lo encuentra, pulsa **Poner usuario PPPoE**, escríbelo como está en el MikroTik y **Guardar**. Vacío vuelve a buscarlo por el nombre.',
          ),
          warn(
            'Si sale **PPPoE activo con la ONU caída**, el cliente navega por otro equipo: puede que le cambiaran la ONU y esta quedó registrada apagada, o que esté conectado por otra OLT.',
          ),
        ],
      },
      {
        id: 'wifi',
        title: 'Cambiar el PPPoE o el Wi‑Fi (VSOL)',
        blocks: [
          p(
            'En las OLT VSOL, con la ONU en línea, **Internet y Wi‑Fi** muestra lo que reporta la ONU (las claves nunca se muestran) y deja cambiarlo:',
          ),
          steps(
            'Pulsa **Cambiar usuario o clave** (PPPoE) o **Cambiar nombre o clave** (Wi‑Fi).',
            'PPPoE: escribe el **Usuario PPPoE** y la **Clave PPPoE** igual que en el MikroTik y pulsa **Cambiar PPPoE**. La ONU se reconecta con la nueva.',
            'Wi‑Fi: escribe el **Nombre de la red** sin espacios ni tildes (usa _ o -) y una **Clave nueva** de 8 a 63 caracteres. Díctasela al cliente antes de pulsar **Cambiar Wi‑Fi**.',
          ),
          p('No siempre se puede desde la OLT. Olterra te lo dice en la misma pestaña:'),
          list(
            'Algunas ONU (por ejemplo la V422) no aceptan que la OLT las configure: su PPPoE y su Wi‑Fi se cambian en la propia ONU (su página web).',
            'Si el PPPoE se configuró en la ONU y no desde la OLT, también se cambia en la ONU.',
            'En HSGQ y BCD, por ahora, el Wi‑Fi y el PPPoE se cambian en la propia ONU.',
          ),
        ],
      },
      {
        id: 'acciones',
        title: 'Renombrar, reiniciar o eliminar',
        blocks: [
          list(
            '**Renombrar**: cambia el nombre del cliente en Olterra. Marca **Cambiarlo también en la OLT** para que la OLT lo guarde igual (sin espacios ni tildes). Vacío quita el nombre de Olterra y vuelve a mostrar el de la OLT.',
            '**Reiniciar**: la ONU se queda sin servicio uno o dos minutos y vuelve sola.',
            '**Eliminar**: la desautoriza de la OLT y el cliente pierde el servicio. Para que vuelva hay que autorizarla otra vez en **Autorizar ONU**.',
          ),
          p('En **⋮** (más acciones) hay opciones según la marca:'),
          list(
            '**Cambiar perfiles** (HSGQ): cambia el perfil de línea y el de servicio de la ONU.',
            '**Copiar como plan** (VSOL): crea un plan a partir de este cliente, que ya navega.',
            'En la BCD los perfiles no se cambian: se elimina la ONU y se autoriza con los nuevos.',
          ),
          warn(
            'Antes de eliminar una ONU VSOL con el PPPoE configurado desde la OLT, ten a mano la clave PPPoE del cliente: la OLT no la muestra y la vas a necesitar en el alta.',
          ),
        ],
      },
    ],
  },
  {
    id: 'autorizar',
    title: 'Autorizar ONU',
    summary: 'Dar de alta una ONU nueva: conectarla, ponerle el nombre del cliente y su plan.',
    open: { name: 'provision', label: 'Abrir Autorizar ONU' },
    topics: [
      {
        id: 'antes',
        title: 'Antes de empezar',
        blocks: [
          list(
            'Conecta la ONU a la fibra y a la corriente y espera un minuto.',
            'En VSOL necesitas un plan (ver **Planes**). Si no hay ninguno, la pantalla te lo pide primero.',
            'Ten a mano el nombre del cliente y, si su plan lleva PPPoE, su usuario y clave PPPoE (los mismos del MikroTik).',
          ),
        ],
      },
      {
        id: 'buscar',
        title: 'Encontrar la ONU nueva',
        blocks: [
          steps(
            'Abre **Autorizar ONU**. Si tienes varias OLT, elige la OLT donde conectaste la ONU.',
            'Olterra busca sola en todos los PON. En **ONU nuevas** aparece cada ONU esperando, con su serial y su PON.',
            'Si no aparece, espera un minuto y pulsa **Actualizar**.',
          ),
          tip(
            'Algunas OLT autorizan solas las ONU nuevas (autoauth). Esas no aparecen aquí: entran directo a **Clientes**.',
          ),
        ],
      },
      {
        id: 'vsol',
        title: 'Alta en una OLT VSOL',
        blocks: [
          steps(
            'En la ONU nueva, pulsa **Autorizar**.',
            'Escribe el **Nombre del cliente**. Debajo ves cómo quedará en la OLT (sin tildes ni espacios: Olterra lo arregla).',
            'Elige el **Plan**.',
            'Si el plan lleva PPPoE, escribe el **Usuario PPPoE** y la **Clave PPPoE**. Si lleva Wi‑Fi, el **Nombre del WiFi** y la **Clave del WiFi** (opcionales).',
            'Pulsa **Autorizar y configurar** y mira los pasos: cada uno se marca con ✓ al terminar.',
          ),
        ],
      },
      {
        id: 'perfiles',
        title: 'Alta en una OLT HSGQ o BCD',
        blocks: [
          steps(
            'En la ONU nueva, pulsa **Autorizar**.',
            'Escribe el **Nombre del cliente**.',
            '**Posición en el PON**: ya viene la primera libre.',
            '**Perfil de línea** y **Perfil de servicio**: son los perfiles de la OLT, de donde salen la VLAN y la velocidad. Vienen puestos con los de la última alta en esa OLT.',
            'Pulsa **Autorizar**. El Wi‑Fi y el PPPoE se configuran en la ONU.',
          ),
          tip(
            'Si tu OLT siempre usa los mismos perfiles (por ejemplo 10 y 11), fíjalos una vez en **OLT → Editar → Perfiles para las altas** y no tendrás que escribirlos en cada alta.',
          ),
        ],
      },
      {
        id: 'pasos',
        title: 'Los pasos del alta (VSOL)',
        blocks: [
          table(
            ['Paso', 'Qué hace'],
            [
              ['Buscar una posición libre en el PON', 'Elige dónde queda la ONU'],
              [
                'Autorizar la ONU y configurar el servicio',
                'La autoriza con su serial y le pone la VLAN y la velocidad del plan',
              ],
              ['Esperar a que la ONU se conecte', 'Espera a que la ONU arranque con su servicio'],
              [
                'Configurar internet (PPPoE) y WiFi',
                'Le pone el PPPoE y el Wi‑Fi, si el plan los lleva',
              ],
              ['Comprobar la señal', 'Lee la señal para confirmar que todo quedó bien'],
            ],
          ),
          p(
            'Al final dice en qué PON y posición quedó la ONU y con qué señal. El resultado queda en **Últimas altas**.',
          ),
          p(
            'Si un paso sale **omitido**, Olterra te dice por qué. Pasa, por ejemplo, con ONU que no aceptan el PPPoE desde la OLT: el alta termina bien, la ONU queda autorizada y con servicio, y el PPPoE y el Wi‑Fi se configuran en la propia ONU.',
          ),
        ],
      },
      {
        id: 'falla',
        title: 'Si el alta no terminó',
        blocks: [
          list(
            'Si la ONU quedó autorizada pero faltó internet y Wi‑Fi, la tarjeta lo dice y ofrece **Configurar internet**: vuelve a escribir la clave PPPoE y continúa sin autorizar de nuevo.',
            'Si la OLT no respondió, revisa que el túnel esté arriba (**Túnel**) y pulsa **Intentar de nuevo**.',
            'El mensaje en rojo dice qué falló en palabras y, al final, lo que respondió la OLT.',
          ),
        ],
      },
      {
        id: 'repetida',
        title: 'La ONU ya está registrada en otra posición (serial o "MAC" repetida)',
        blocks: [
          p(
            'La OLT no deja registrar el mismo serial dos veces. Pasa cuando una ONU se cambia de PON o de caja, o cuando se reutiliza una ONU que quedó registrada en otro lado: pide paso, pero la OLT no la deja autorizar.',
          ),
          p(
            'Olterra lo avisa en la tarjeta de la ONU nueva, antes de autorizar: **Esta ONU ya está registrada en esta OLT**, con el PON, la posición y el nombre del registro viejo.',
          ),
          steps(
            'Si el registro viejo no tiene servicio (caído), pulsa **Mover aquí**.',
            'Llena el alta como siempre y pulsa **Mover aquí y autorizar** (en VSOL, **Mover aquí, autorizar y configurar**).',
            'Olterra quita el registro viejo y autoriza la ONU en su nuevo lugar, en un solo paso.',
          ),
          warn(
            'Si el registro viejo está **en línea**, Olterra no lo toca: puede ser otra ONU con el serial repetido y se le cortaría el servicio a un cliente que navega. Revísala en el sitio con **Ver ese registro**.',
          ),
          tip(
            'Si quitaste el registro viejo por fuera de Olterra y el aviso sigue, pulsa **Actualizar**: el monitoreo se pone al día en un minuto.',
          ),
        ],
      },
      {
        id: 'clientes-olt',
        title: 'Clientes de esta OLT',
        blocks: [
          p(
            'Debajo de las ONU nuevas está la lista de clientes de la OLT, con su posición y si están en línea. Tocar uno abre su ficha.',
          ),
        ],
      },
    ],
  },
  {
    id: 'alarmas',
    title: 'Alarmas',
    summary: 'Lo que se dañó, desde cuándo y dónde. Se abren y se cierran solas.',
    open: { name: 'alarms', label: 'Abrir Alarmas' },
    topics: [
      {
        id: 'tipos',
        title: 'Tipos de alarma',
        blocks: [
          table(
            ['Alarma', 'Cuándo se abre', 'Gravedad'],
            [
              ['OLT sin respuesta', 'Olterra no logra entrar a la OLT', 'Crítica'],
              [
                'Caída de PON',
                'Se caen 3 o más clientes de un PON y son al menos el 70 % de ese PON. Dice la causa probable: corte de fibra o de energía',
                'Crítica',
              ],
              [
                'ONU caída',
                'Un cliente pierde el servicio',
                'Crítica si es sin luz (fibra); aviso en los demás casos',
              ],
              ['Señal baja', 'La señal baja de −25 dBm', 'Aviso; crítica por debajo de −27 dBm'],
              ['Señal alta', 'La señal pasa de −8 dBm (satura la ONU)', 'Aviso'],
            ],
          ),
        ],
      },
      {
        id: 'usar',
        title: 'Cómo usar la pantalla',
        blocks: [
          list(
            '**Abiertas** muestra lo que sigue dañado, con las críticas primero. **Historial** muestra también las que ya se cerraron y cuánto duraron.',
            'Filtra por OLT con la lista de arriba.',
            'Toca una alarma para ir a la ficha del cliente o a los clientes de su OLT o PON.',
          ),
          p(
            'No hay que cerrar nada a mano: Olterra cierra la alarma sola cuando el problema se arregla. La pantalla se refresca cada minuto.',
          ),
        ],
      },
    ],
  },
  {
    id: 'mapa',
    title: 'Mapa FTTH',
    summary: 'Cajas, cables y postes de tu red, con el estado de cada cliente.',
    open: { name: 'map', label: 'Abrir el mapa' },
    topics: [
      {
        id: 'modos',
        title: 'Los modos del mapa',
        blocks: [
          p('Arriba del mapa eliges qué hacer:'),
          table(
            ['Modo', 'Para qué'],
            [
              ['Ver', 'Tocar una caja, un cable, un poste o la OLT abre su detalle'],
              ['Caja', 'Agregar una caja NAP, un empalme (CEO) o un ODF'],
              ['Cable', 'Dibujar el recorrido de un cable'],
              ['Poste', 'Marcar postes'],
              ['Ubicar OLT', 'Poner la OLT donde está'],
              ['Factibilidad', 'Saber si hay cajas con puertos libres cerca de un prospecto'],
            ],
          ),
          p(
            'Con el rol Solo lectura solo están **Ver** y **Factibilidad**. El buscador del mapa encuentra un cliente o un serial.',
          ),
        ],
      },
      {
        id: 'montar',
        title: 'Montar tu red en el mapa',
        blocks: [
          steps(
            '**Ubicar OLT**: elige la OLT y toca el mapa donde está.',
            '**Caja**: toca el mapa donde está la caja. Ponle nombre, tipo, puertos, splitter y de qué OLT y PON sale. Pulsa **Guardar caja**.',
            '**Cable**: toca cada punto del recorrido. **Deshacer punto** quita el último; doble toque o **Terminar** lo cierra. Ponle nombre y número de hilos y pulsa **Guardar cable**.',
            '**Poste**: toca el mapa donde está cada poste.',
          ),
        ],
      },
      {
        id: 'puertos',
        title: 'Poner cada cliente en su puerto',
        blocks: [
          steps(
            'En modo **Ver**, toca la caja. Aparecen sus puertos, cada uno con su cliente, su estado y su señal, o **Libre**.',
            'En un puerto libre, pulsa **Asignar**, elige la OLT del cliente y búscalo por nombre o serial.',
            'Para quitarlo, usa el botón de liberar el puerto.',
          ),
        ],
      },
      {
        id: 'leyenda',
        title: 'Colores de las cajas',
        blocks: [
          table(
            ['Color', 'Qué significa'],
            [
              ['Rojo', 'Con clientes caídos'],
              ['Naranja', 'Sin puertos libres'],
              ['Verde', 'Con puertos libres'],
              ['Gris', 'Empalme u ODF'],
            ],
          ),
        ],
      },
      {
        id: 'factibilidad',
        title: 'Factibilidad para un cliente nuevo',
        blocks: [
          steps(
            'Elige **Factibilidad** y el **Radio de búsqueda** (150 m, 300 m, 500 m o 1 km).',
            'Toca en el mapa la casa del prospecto.',
            'Olterra dice **Hay cobertura** con las cajas cercanas, su distancia y sus puertos libres, o **Sin cobertura**.',
          ),
        ],
      },
    ],
  },
  {
    id: 'olt',
    title: 'OLT',
    summary: 'Agregar, consultar, editar y respaldar tus OLT.',
    open: { name: 'olts', label: 'Abrir OLT' },
    topics: [
      {
        id: 'lista',
        title: 'La lista de OLT',
        blocks: [
          p(
            'Cada OLT muestra su modelo, su IP en tu red, por qué MikroTik llega Olterra y su estado:',
          ),
          table(
            ['Estado', 'Qué significa'],
            [
              ['Responde', 'Olterra entró a la OLT en la última consulta'],
              ['Sin respuesta', 'No pudo entrar: revisa el túnel, la IP y las credenciales'],
              ['Sin consultar', 'Todavía no se ha intentado'],
            ],
          ),
          p(
            'En cada fila: **Consultar** (leer datos), **Aprovisionar** (autorizar ONU) y **Editar**.',
          ),
        ],
      },
      {
        id: 'agregar',
        title: 'Agregar una OLT',
        blocks: [
          p('Antes, conecta el MikroTik de esa red en **Túnel** (se hace una sola vez).'),
          steps(
            'En **OLT**, pulsa **Agregar OLT**.',
            '**Nombre**: como la llamas tú (por ejemplo OLT-CENTRO).',
            '**Marca** (VSOL, HSGQ o BCD), **Modelo** y **Firmware**: como salen en la web de la OLT.',
            '**Cómo llega Olterra**: elige el MikroTik de la red donde está la OLT.',
            '**IP de la OLT en tu red**: la IP con la que abres su web desde tu red.',
            '**Acceso a la CLI**: SSH. Telnet solo si la OLT no deja entrar por SSH.',
            '**Credenciales**: el usuario y la clave de la CLI y la **Clave de enable**. En una VSOL nueva puedes dejar usuario y clave vacíos y Olterra usa los de fábrica.',
            'Opcional: la **Ubicación** (latitud y longitud) para el mapa.',
            'Pulsa **Guardar OLT** y luego haz una consulta de prueba para confirmar que Olterra llega.',
          ),
          warn(
            'Las credenciales se guardan cifradas y nunca se vuelven a mostrar. Usa un usuario propio para Olterra, no el de fábrica: la clave de fábrica está en el manual público.',
          ),
        ],
      },
      {
        id: 'consultar',
        title: 'Consultar una OLT',
        blocks: [
          p(
            'En el detalle de la OLT, **Consultar la OLT** lee datos sin cambiar nada (solo lectura).',
          ),
          steps(
            'Toca un atajo o marca los comandos que quieres leer.',
            'Si el comando lo pide, escribe los PON (por ejemplo 1, 2, 4-6) o las ONU como PON:ONU (por ejemplo 1:5 o 2:1-4).',
            'Pulsa **Consultar** y espera el **Resultado**. Las consultas anteriores quedan en **Consultas recientes**.',
          ),
        ],
      },
      {
        id: 'editar',
        title: 'Editar una OLT',
        blocks: [
          p(
            '**Editar** corrige lo que Olterra tiene guardado: marca, modelo, firmware, IP, acceso a la CLI, puertos y credenciales. Solo se guarda lo que cambies; las claves vacías no cambian.',
          ),
          p(
            'En HSGQ y BCD, **Perfiles para las altas** fija el perfil de línea y el de servicio que **Autorizar ONU** propone. Cada alta deja los suyos para la próxima.',
          ),
          warn(
            '**Editar** no toca la OLT: si cambias aquí la clave, solo cambia lo que Olterra usa para entrar. Para cambiar la clave en la propia OLT está **Cambiar clave**.',
          ),
        ],
      },
      {
        id: 'clave',
        title: 'Cambiar la clave en la OLT (VSOL)',
        blocks: [
          steps(
            'En el detalle de la OLT, pulsa **Cambiar clave**.',
            'Escribe la **Clave de acceso nueva**, la **Clave de enable nueva** o las dos, cada una repetida. Deja vacía la que no quieras cambiar.',
            'Pulsa **Cambiar en la OLT** y mira los pasos.',
          ),
          p(
            'Olterra pone la clave nueva, entra con ella en otra sesión para comprobarla y solo entonces la guarda en la OLT y en Olterra. Si algo falla, no guarda nada y te dice si la anterior sigue sirviendo.',
          ),
          warn(
            'Si otras personas entran a la OLT con ese mismo usuario, van a necesitar la clave nueva.',
          ),
        ],
      },
      {
        id: 'respaldos',
        title: 'Respaldos de la configuración',
        blocks: [
          p(
            'Olterra guarda la configuración de cada OLT todos los días. En **Respaldos** ves la lista y, en cada uno, si hubo cambios (+líneas agregadas −quitadas) o **Sin cambios**.',
          ),
          list(
            '**Respaldar ahora** guarda uno en el momento (útil antes de tocar la OLT).',
            '**Cambios** muestra en colores qué cambió respecto al anterior.',
            '**Completa** muestra toda la configuración y **Descargar** la baja como archivo .txt.',
          ),
          p('Las claves salen tapadas en los respaldos.'),
        ],
      },
      {
        id: 'eliminar',
        title: 'Eliminar una OLT',
        blocks: [
          p(
            '**Eliminar** borra la OLT de Olterra con su credencial y su historial de consultas. No toca la OLT ni sus clientes. Pide confirmación.',
          ),
        ],
      },
    ],
  },
  {
    id: 'tunel',
    title: 'Túnel',
    summary: 'Cómo llega Olterra a tus OLT sin abrir puertos: a través de tu MikroTik.',
    open: { name: 'tunnel', label: 'Abrir Túnel' },
    topics: [
      {
        id: 'que-es',
        title: 'Qué es',
        blocks: [
          p(
            'Olterra llega a tus OLT por un túnel que sale de tu MikroTik: WireGuard en RouterOS 7, SSTP en RouterOS 6. Corres un script una sola vez y el MikroTik queda como puerta: toda OLT que agregues detrás de él funciona sola, sin volver a tocarlo.',
          ),
        ],
      },
      {
        id: 'agregar',
        title: 'Conectar un MikroTik',
        blocks: [
          steps(
            'Pulsa **Agregar MikroTik**.',
            'Escribe un **Nombre** (por ejemplo BNG-CENTRO) y elige la versión de **RouterOS** del router.',
            'Pulsa **Generar script** y descárgalo de inmediato: se muestra una sola vez.',
            'Sube el archivo al MikroTik (en **Files**).',
            'En la terminal del MikroTik escribe /import seguido del nombre del archivo, por ejemplo /import olterra-BNG-CENTRO.rsc. No lo pegues en la consola: se puede dañar.',
            'Comprueba: en RouterOS 7, en /interface wireguard peers el last-handshake debe ser reciente; en RouterOS 6, en /interface sstp-client debe quedar conectado (R).',
            'Pulsa **Ya lo guardé**.',
          ),
          tip('Puedes correr el script otra vez sin miedo: no duplica nada.'),
          warn(
            'El script trae la llave del router y Olterra no la guarda. Si lo pierdes, rota el router y corre el script nuevo.',
          ),
        ],
      },
      {
        id: 'rotar',
        title: 'Rotar o cambiar de versión',
        blocks: [
          p(
            '**Rotar o cambiar** genera credenciales nuevas y un script nuevo; también sirve si actualizaste el router de RouterOS 6 a 7. Mientras no corras el script nuevo, el túnel con la credencial anterior deja de funcionar.',
          ),
          p(
            'Si un MikroTik dice **Rótalo una vez**, tiene el script viejo (una regla por OLT): rótalo e impórtalo una última vez y desde ahí toda OLT nueva funciona sola.',
          ),
        ],
      },
    ],
  },
  {
    id: 'planes',
    title: 'Planes',
    summary: 'Cómo se configura cada plan de servicio en la ONU, para no repetirlo en cada alta.',
    open: { name: 'templates', label: 'Abrir Planes' },
    topics: [
      {
        id: 'que-es',
        title: 'Qué es un plan',
        blocks: [
          p(
            'Un plan guarda lo que es igual para todos los clientes de ese servicio: VLAN, perfiles de velocidad, si la ONU marca el PPPoE (modo router) o queda en bridge, si lleva Wi‑Fi y su gestión remota. Lo de cada cliente (nombre, usuario y claves) se pide en cada alta.',
          ),
          p('Los planes se usan al autorizar ONU en las OLT VSOL.'),
        ],
      },
      {
        id: 'copiar',
        title: 'La forma rápida: copiarlo de un cliente que ya navega',
        blocks: [
          steps(
            'Abre la ficha de un cliente VSOL que ya navega con ese plan.',
            'Pulsa **⋮** y luego **Copiar como plan**. (O en **Nuevo plan**, en **Copiar de una ONU que ya funciona**, elige la OLT, el PON y la ONU y pulsa **Leer configuración**.)',
            'Olterra lee su configuración (solo lectura) y llena el formulario. No copia nombres, usuarios ni claves del cliente.',
            'Ponle un **Nombre** (por ejemplo Hogar 100M VLAN 111), revisa los campos y pulsa **Guardar plan**.',
          ),
        ],
      },
      {
        id: 'mano',
        title: 'Llenarlo a mano',
        blocks: [
          table(
            ['Campo', 'Qué es'],
            [
              ['VLAN', 'La del servicio, el service-port y la WAN'],
              ['Perfil DBA', 'El ancho de banda de subida'],
              ['Perfil de bajada', 'El límite de bajada (opcional)'],
              [
                'La ONU marca PPPoE',
                'En cada alta se piden el usuario y la clave PPPoE. Sin marcarla, la ONU queda en bridge y el PPPoE lo marca el router del cliente',
              ],
              ['Configurar WiFi', 'En cada alta se pueden poner el nombre y la clave del Wi‑Fi'],
            ],
          ),
          p(
            '**JSON** es para casos con varias VLAN o servicios; normalmente basta con **Formulario**.',
          ),
        ],
      },
      {
        id: 'remota',
        title: 'Gestión remota de la ONU',
        blocks: [
          p(
            'Sirve para entrar a la ONU del cliente desde internet. Desde la casa del cliente todo sigue abierto; desde internet solo lo que marques: el nivel del firewall, si responde ping y por qué servicios se entra.',
          ),
          warn(
            'Si abres la web de la ONU a internet, pon un usuario y una contraseña de administración propios en el plan. Con la de fábrica, cualquiera que la adivine entra.',
          ),
          p('Las contraseñas del plan se guardan cifradas y no se vuelven a mostrar ("Guardada").'),
        ],
      },
    ],
  },
  {
    id: 'usuarios',
    title: 'Usuarios',
    summary: 'Las personas de tu ISP que entran a Olterra. Solo para administradores.',
    open: { name: 'users', label: 'Abrir Usuarios' },
    scope: 'users:read',
    topics: [
      {
        id: 'agregar',
        title: 'Agregar un usuario',
        blocks: [
          steps(
            'Pulsa **Agregar usuario**.',
            'Escribe el **Usuario** (para entrar, por ejemplo juan.perez), el **Nombre** y elige el **Rol**.',
            'Pulsa **Crear**. Olterra muestra una **Contraseña inicial** una sola vez.',
            'Entrégasela a la persona y pulsa **Ya la entregué**. La tendrá que cambiar al entrar.',
          ),
        ],
      },
      {
        id: 'administrar',
        title: 'Cambiar rol, restablecer o deshabilitar',
        blocks: [
          list(
            'El rol se cambia en la lista, en la columna **Rol**.',
            '**Restablecer contraseña** genera una contraseña inicial nueva y cierra sus sesiones. Sirve si la olvidó o si se bloqueó.',
            '**Deshabilitar** le quita el acceso y cierra sus sesiones; **Habilitar** se lo devuelve.',
          ),
          p(
            'Un administrador no puede quitarse a sí mismo el rol ni deshabilitarse, y el ISP siempre queda con al menos un administrador activo.',
          ),
          p(
            '**Tu ISP** cambia el nombre que ven tus usuarios. El identificador interno no cambia.',
          ),
        ],
      },
    ],
  },
  {
    id: 'conciliacion',
    title: 'Conciliación',
    summary: 'Cruza la OLT, el MikroTik y el CRM para encontrar lo que no cuadra.',
    open: { name: 'recons', label: 'Abrir Conciliación' },
    topics: [
      {
        id: 'que-es',
        title: 'Qué encuentra',
        blocks: [
          p(
            'ONU sin cliente, seriales cruzados, clientes cortados que siguen navegando, usuarios PPPoE mal escritos y otros descuadres entre lo que hay en la OLT, en el MikroTik y en tu CRM.',
          ),
          tip('**Probar con la demo** muestra un ejemplo con datos inventados, sin subir nada.'),
        ],
      },
      {
        id: 'nueva',
        title: 'Hacer una conciliación',
        blocks: [
          steps(
            'Pulsa **Nueva conciliación**.',
            'Sube lo que tengas. Cada fuente que agregues destapa más descuadres.',
            'Pulsa **Conciliar**.',
          ),
          table(
            ['Archivo', 'De dónde sale'],
            [
              ['ONUs', 'CSV con el serial (y, si los tienes, olt, pon, onu, estado, pppoe y macs)'],
              [
                'Secretos PPPoE',
                'CSV o el texto de /ppp secret export del MikroTik. Las claves se descartan al leer',
              ],
              ['Sesiones activas', 'CSV o el texto de /ppp active print terse del MikroTik'],
              ['Clientes del CRM', 'CSV de ISPWatch, WispHub, Mikrowisp o Excel'],
            ],
          ),
          p('De cada archivo solo se guarda el nombre y cuántos registros traía.'),
        ],
      },
      {
        id: 'resultado',
        title: 'Leer el resultado',
        blocks: [
          list(
            'Los hallazgos van por gravedad: **Errores**, **Advertencias** y **Por documentar**. Toca cada una para mostrarla u ocultarla.',
            'Cada hallazgo explica qué pasa y **Qué hacer**.',
            'Busca un cliente, un serial o un usuario PPPoE en el buscador.',
            '**Exportar CSV** baja los hallazgos para trabajarlos en Excel.',
          ),
        ],
      },
    ],
  },
  {
    id: 'bitacora',
    title: 'Bitácora',
    summary: 'Quién hizo qué, cuándo y desde dónde. Solo para administradores.',
    open: { name: 'audit', label: 'Abrir Bitácora' },
    scope: 'audit:read',
    topics: [
      {
        id: 'usar',
        title: 'Cómo usarla',
        blocks: [
          p(
            'Cada cambio queda anotado: la fecha, quién lo hizo (o **Olterra (automático)**), desde qué IP y qué cambió (antes → después).',
          ),
          list(
            'Filtra por **OLT** y por **Tipo** de acción.',
            '**Ver más** trae los registros anteriores.',
            'Desde el detalle de una OLT, **Bitácora** abre solo lo de esa OLT.',
          ),
          p('Nunca guarda claves: de las credenciales solo anota cuáles cambiaron.'),
        ],
      },
    ],
  },
  {
    id: 'marcas',
    title: 'Qué hace Olterra con cada marca',
    summary: 'No todas las OLT dejan hacer lo mismo. Esto es lo que funciona hoy.',
    topics: [
      {
        id: 'tabla',
        title: 'VSOL, HSGQ y BCD',
        blocks: [
          table(
            ['Función', 'VSOL', 'HSGQ', 'BCD'],
            [
              ['Estado, señal y alarmas', 'Sí', 'Sí', 'Sí'],
              ['Consumo por cliente', 'De la OLT', 'De la OLT', 'Del MikroTik (PPPoE)'],
              ['Sesión PPPoE en el MikroTik', 'Sí', 'Sí', 'Sí'],
              ['Autorizar ONU', 'Con un plan', 'Con perfiles', 'Con perfiles'],
              ['Renombrar, reiniciar y eliminar', 'Sí', 'Sí', 'Sí'],
              [
                'Cambiar Wi‑Fi y PPPoE desde la OLT',
                'Sí, si la ONU lo acepta',
                'En la ONU',
                'En la ONU',
              ],
              ['Cambiar perfiles de una ONU', '—', 'Sí', 'Eliminar y autorizar de nuevo'],
              ['Copiar como plan', 'Sí', '—', '—'],
              ['Respaldos de la configuración', 'Sí', 'Sí', 'Sí'],
              ['Cambiar la clave en la OLT', 'Sí', 'En la OLT', 'En la OLT'],
            ],
          ),
        ],
      },
    ],
  },
  {
    id: 'problemas',
    title: 'Problemas frecuentes',
    summary: 'Qué hacer cuando algo no sale como esperabas.',
    topics: [
      {
        id: 'onu-no-aparece',
        title: 'La ONU nueva no aparece en Autorizar ONU',
        blocks: [
          list(
            'Espera un minuto después de conectarla y pulsa **Actualizar**.',
            'Revisa que le llegue luz: con la fibra conectada, la luz PON de la ONU debe quedar fija.',
            'Si la OLT autoriza sola las ONU nuevas, búscala directamente en **Clientes**.',
            'Si dice que no pudo leer un PON, la OLT tardó en responder: vuelve a intentar.',
          ),
        ],
      },
      {
        id: 'sin-respuesta',
        title: 'Una OLT dice Sin respuesta',
        blocks: [
          steps(
            'Revisa en **Túnel** que su MikroTik esté conectado.',
            'Comprueba que la OLT esté encendida y que su IP en tu red sea la correcta (**Editar**).',
            'Si cambiaron la clave de la OLT por fuera de Olterra, corrígela en **Editar**.',
            'Haz una consulta de prueba desde el detalle de la OLT.',
          ),
        ],
      },
      {
        id: 'cliente-sin-internet',
        title: 'Un cliente dice que no tiene internet',
        blocks: [
          steps(
            'Búscalo en el buscador del menú y abre su ficha.',
            'Mira el estado: si sale **Sin luz (fibra)** es un problema de fibra; si sale **Apagada (sin energía)**, que revise la corriente.',
            'Si está en línea, mira la señal: por debajo de −27 dBm hay que ir a revisar.',
            'En **Internet y Wi‑Fi**, mira si tiene sesión en el MikroTik. Si no la tiene, revisa su usuario y clave PPPoE.',
            'Si todo está bien, prueba **Reiniciar**.',
          ),
        ],
      },
      {
        id: 'lento',
        title: 'Un cliente dice que el internet está lento',
        blocks: [
          steps(
            'En su ficha, abre **Consumo → Velocidad** y elige **24 horas**.',
            'Si la gráfica toca la raya del plan, está usando todo lo que paga.',
            'Si no llega y la señal es buena, el problema suele estar en su Wi‑Fi o en sus equipos.',
          ),
        ],
      },
      {
        id: 'muchos-caidos',
        title: 'Se cayeron muchos clientes a la vez',
        blocks: [
          p(
            'Mira **Alarmas**: si hay una **Caída de PON**, dice la causa probable. Si la mayoría salen **Sin luz (fibra)**, busca un corte de fibra o un splitter dañado; si salen **Apagada (sin energía)**, es un corte de energía en la zona.',
          ),
        ],
      },
      {
        id: 'sesion',
        title: 'Me sacó de Olterra',
        blocks: [
          list(
            'La sesión dura 12 horas, o 30 días si marcaste **Mantener la sesión en este equipo**. Vuelve a entrar.',
            'Si el administrador restableció tu contraseña o te deshabilitó, se cierran tus sesiones.',
            'Si dice que la cuenta está bloqueada, espera 15 minutos o pide que te restablezcan la contraseña.',
          ),
        ],
      },
    ],
  },
  {
    id: 'glosario',
    title: 'Glosario',
    summary: 'Las palabras técnicas que usa Olterra.',
    topics: [
      {
        id: 'palabras',
        title: 'Palabras',
        blocks: [
          table(
            ['Palabra', 'Qué es'],
            [
              ['OLT', 'El equipo de la central que da servicio por fibra a muchos clientes'],
              ['ONU', 'El equipo de fibra que está en la casa del cliente'],
              ['PON', 'Cada puerto de la OLT; de él salen los clientes por medio de splitters'],
              ['Posición', 'El número de la ONU dentro de su PON. 1/12 es la ONU 12 del PON 1'],
              [
                'Serial',
                'El código único de la ONU (por ejemplo GPON00A1B2C3), viene en su etiqueta',
              ],
              ['Señal (dBm)', 'La luz que le llega a la ONU. Más cerca de cero es más luz'],
              ['PPPoE', 'El usuario y la clave con que el cliente se conecta al MikroTik'],
              ['VLAN', 'La red virtual por la que viaja el servicio del cliente'],
              [
                'Perfil de línea y de servicio',
                'Configuraciones guardadas en la OLT (HSGQ, BCD) que dan la VLAN y la velocidad',
              ],
              ['Plan', 'En Olterra, cómo se configura un servicio en la ONU (VSOL)'],
              [
                'Bridge y router',
                'En bridge la ONU solo pasa la señal; en router marca el PPPoE y da el Wi‑Fi',
              ],
              ['Caja NAP', 'La caja en el poste de donde sale la acometida a cada cliente'],
              ['Splitter', 'Divide la fibra de un PON entre varios clientes'],
              ['Túnel', 'La conexión segura entre Olterra y tu MikroTik'],
              [
                'Enable',
                'El modo de la OLT que permite cambiar la configuración; tiene su propia clave',
              ],
            ],
          ),
        ],
      },
    ],
  },
]

/** Atajos a lo que más se busca: el id del tema es `capítulo-tema`. */
export const FREQUENT: { label: string; target: string }[] = [
  { label: 'Autorizar una ONU nueva', target: 'autorizar-buscar' },
  { label: 'La OLT no deja autorizar (serial repetido)', target: 'autorizar-repetida' },
  { label: 'Un cliente no tiene internet', target: 'problemas-cliente-sin-internet' },
  { label: 'Cambiar el Wi‑Fi o el PPPoE', target: 'ficha-wifi' },
  { label: '¿El cliente llega a su plan?', target: 'ficha-consumo' },
  { label: 'Qué significa cada estado', target: 'clientes-estados' },
  { label: 'La señal (dBm)', target: 'clientes-senal' },
  { label: 'Agregar una OLT', target: 'olt-agregar' },
  { label: 'Conectar un MikroTik', target: 'tunel-agregar' },
]

/** El id del elemento de un tema en la página del manual. */
export function topicAnchor(chapter: ManualChapter, topic: ManualTopic): string {
  return `${chapter.id}-${topic.id}`
}

/** Texto con **negritas** partido en trozos, para pintarlo sin v-html. */
export function inline(text: string): { text: string; strong: boolean }[] {
  return text
    .split('**')
    .map((piece, index) => ({ text: piece, strong: index % 2 === 1 }))
    .filter((piece) => piece.text)
}

function plain(text: string): string {
  return (
    text
      .replaceAll('**', '')
      // Sin tildes: "senal" encuentra "señal".
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      // Wi‑Fi (con un guion que no corta la línea), wi-fi y wifi son lo mismo.
      .replace(/[-‐-―]/g, '')
      .toLowerCase()
  )
}

function blockText(block: ManualBlock): string {
  switch (block.kind) {
    case 'steps':
    case 'list':
      return block.items.join(' ')
    case 'table':
      return [...block.head, ...block.rows.flat()].join(' ')
    default:
      return block.text
  }
}

/**
 * Los capítulos y temas que tienen todas las palabras buscadas (sin tildes ni mayúsculas). Si
 * el título o el resumen de un capítulo coinciden, va completo.
 */
export function searchManual(query: string, chapters: ManualChapter[] = MANUAL): ManualChapter[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (!words.length) return chapters
  const matches = (text: string): boolean => {
    const haystack = plain(text)
    return words.every((word) => haystack.includes(word))
  }
  const found: ManualChapter[] = []
  for (const chapter of chapters) {
    if (matches(`${chapter.title} ${chapter.summary}`)) {
      found.push(chapter)
      continue
    }
    const topics = chapter.topics.filter((topic) =>
      matches(`${chapter.title} ${topic.title} ${topic.blocks.map(blockText).join(' ')}`),
    )
    if (topics.length) found.push({ ...chapter, topics })
  }
  return found
}
