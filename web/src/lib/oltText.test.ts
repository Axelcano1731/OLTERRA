import { describe, expect, it } from 'vitest'

import { explainOltError, oltErrorText, oltLabel, realModel, serialKey } from './oltText'

describe('oltLabel (igual que clean_label del servidor)', () => {
  it('quita tildes y cambia espacios por guion bajo', () => {
    expect(oltLabel('José Pérez  Ñuñez', 64)).toBe('Jose_Perez_Nunez')
    expect(oltLabel('  Casa de Ana #2 ', 32)).toBe('Casa_de_Ana_2')
  })

  it('respeta el largo máximo sin dejar "_" al final', () => {
    expect(oltLabel('x'.repeat(80), 64)).toBe('x'.repeat(64))
    expect(oltLabel('abc def', 4)).toBe('abc')
  })

  it('sin letras ni números queda vacío', () => {
    expect(oltLabel('¿?¡!', 10)).toBe('')
  })
})

describe('realModel', () => {
  it('"NULL" del autofind no es un modelo', () => {
    expect(realModel('NULL')).toBeNull()
    expect(realModel(' n/a ')).toBeNull()
    expect(realModel(null)).toBeNull()
    expect(realModel('VSOLV824')).toBe('VSOLV824')
  })
})

describe('serial repetido ("la MAC repetida", 2026-12-10)', () => {
  it('compara el serial como el servidor, también en hexadecimal', () => {
    expect(serialKey('gpon00a1b2c3')).toBe('GPON00A1B2C3')
    expect(serialKey('VSOL:0008D09C')).toBe('VSOL0008D09C')
    expect(serialKey('47504F4E00A1B2C3')).toBe('GPON00A1B2C3')
    expect(serialKey('0x47504F4E00A1B2C3')).toBe('GPON00A1B2C3')
  })

  it('explica en palabras los errores de alta de la OLT', () => {
    const serial = explainOltError('Error: the sn VSOL00BEEF01 is already exist (en onu.authorize)')
    expect(serial).toContain('no deja el mismo serial dos veces')
    expect(explainOltError('Error: The ONT SN already exists.')).toContain('Mover aquí')
    expect(explainOltError('Error: onu 4 is already exist')).toContain(
      'posición del PON ya está ocupada',
    )
    expect(explainOltError('Error: The ONT ID already exists.')).toContain('ocupada')
    expect(explainOltError('Error: onu is not exist')).toContain('no existe')
    expect(explainOltError('Error: The line profile 10 does not exist.')).toContain('perfil')
    expect(explainOltError('Error: vlan 300 does not exist.')).toBeNull()
    expect(explainOltError('% Unknown command.')).toBeNull()
    expect(explainOltError('La OLT rechazó la clave de enable')).toBeNull()
  })

  it('deja al final lo que dijo la OLT, y lo desconocido tal cual', () => {
    expect(oltErrorText('Error: The ONT SN already exists.')).toMatch(
      /Mover aquí.*\(La OLT respondió: «Error: The ONT SN already exists\.»\)$/,
    )
    expect(oltErrorText('% Unknown command.')).toBe('% Unknown command.')
  })
})
