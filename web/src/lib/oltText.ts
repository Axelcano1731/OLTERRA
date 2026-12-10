/**
 * Cómo quedará un nombre en la OLT, igual que `clean_label` en
 * src/olterra/drivers/vsol_gpon/provisioning.py: sin tildes, espacios como "_" y solo letras,
 * números, punto, guion y guion bajo (la CLI de la OLT no acepta espacios).
 */
/** Lo que la OLT escribe cuando no sabe el modelo de la ONU ("NULL" en la V1600G0-B). */
const NO_MODEL = new Set(['null', 'n/a', 'na', 'none', 'unknown', '-', '--', '0'])

/** El modelo de la ONU (VSOLV422) si es uno de verdad; null si la OLT no lo sabe. */
export function realModel(model: string | null | undefined): string | null {
  const value = model?.trim() ?? ''
  return value && !NO_MODEL.has(value.toLowerCase()) ? value : null
}

export function oltLabel(text: string, limit: number): string {
  const ascii = text.normalize('NFKD').replace(/[^\x20-\x7e]/g, '')
  return ascii
    .trim()
    .replace(/[^A-Za-z0-9_.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/_{2,}/g, '_')
    .slice(0, limit)
    .replace(/_+$/, '')
}

/**
 * El serial en una forma comparable, como `normalize_gpon_serial` en olterra/identifiers.py:
 * sin separadores, en mayúsculas y con la forma hexadecimal (47504F4E00A1B2C3) pasada a
 * GPON00A1B2C3.
 */
export function serialKey(value: string): string {
  const text = value
    .trim()
    .replace(/^0x/i, '')
    .replace(/[^0-9A-Za-z]/g, '')
    .toUpperCase()
  if (/^[0-9A-F]{16}$/.test(text)) {
    const bytes = (text.slice(0, 8).match(/../g) ?? []).map((pair) => parseInt(pair, 16))
    const vendor = String.fromCharCode(...bytes)
    if (/^[A-Z0-9]{4}$/.test(vendor)) return vendor + text.slice(8)
  }
  return text
}

const ALREADY =
  /already|\bexists?\b|duplicat|repeat|conflict|in use|has been (?:used|registered|added)/i
const NOT_THERE = /\b(?:not|no)\s+(?:\w+\s+)?exists?\b|doesn'?t exist/i
const SERIAL = /\b(?:sn|serial|mac|loid)\b/i
const POSITION = /\b(?:ont|onu)[\s_-]?(?:id\b|\d)|\bposition\b|\bindex\b/i

/**
 * Lo que quiere decir un error de la OLT que se repite en las altas, en palabras del técnico;
 * null si no es uno conocido. Las OLT responden en inglés y con su jerga ("la MAC repetida":
 * el mismo serial ya registrado, 2026-12-10).
 */
export function explainOltError(raw: string): string | null {
  // "(en onu.authorize)" es de Olterra, no de la OLT.
  const text = raw.replace(/\(en [\w.]+\)\s*$/, '')
  if (NOT_THERE.test(text)) {
    if (/profile/i.test(text)) {
      return 'Ese perfil no existe en la OLT: revisa los números del perfil de línea y del de servicio.'
    }
    if (/\b(?:onu|ont)\b/i.test(text)) {
      return 'La OLT dice que esa ONU no existe: ya la quitaron o cambió de posición. Pulsa Actualizar y vuelve a intentar.'
    }
    return null
  }
  if (!ALREADY.test(text)) return null
  if (SERIAL.test(text)) {
    return 'La OLT ya tiene esta ONU registrada en otra posición y no deja el mismo serial dos veces. Pulsa Actualizar: Olterra la busca y ofrece «Mover aquí».'
  }
  if (POSITION.test(text)) {
    return 'Esa posición del PON ya está ocupada por otra ONU. Usa la primera libre y vuelve a intentar.'
  }
  return 'La OLT dice que eso ya existe: el serial ya está registrado o la posición está ocupada. Pulsa Actualizar y revisa.'
}

/** El error de la OLT para mostrar: en palabras si se conoce, con lo que dijo la OLT al final. */
export function oltErrorText(raw: string): string {
  const explained = explainOltError(raw)
  return explained ? `${explained} (La OLT respondió: «${raw}»)` : raw
}
