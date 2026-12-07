import { describe, expect, it } from 'vitest'

import router from '../router.ts?raw'

import { FREQUENT, MANUAL, inline, searchManual, topicAnchor, type ManualBlock } from './manual'
import { HELP, chapterForRoute } from './manualHelp'

function texts(block: ManualBlock): string[] {
  if (block.kind === 'steps' || block.kind === 'list') return block.items
  if (block.kind === 'table') return [...block.head, ...block.rows.flat()]
  return [block.text]
}

describe('manual', () => {
  it('cada pantalla de la aplicación tiene su capítulo', () => {
    // Las rutas salen de router.ts: una pantalla nueva sin ayuda hace fallar esta prueba.
    const names = [...router.matchAll(/name: '([a-z-]+)'/g)].map((match) => match[1] ?? '')
    const without = new Set(['connect', 'not-found', 'manual'])
    const missing = names.filter((name) => !without.has(name) && !chapterForRoute(name))
    expect(names.length).toBeGreaterThan(20)
    expect(missing).toEqual([])
  })

  it('los id sirven de ancla y no se repiten', () => {
    const anchors = MANUAL.flatMap((chapter) => [
      chapter.id,
      ...chapter.topics.map((topic) => topicAnchor(chapter, topic)),
    ])
    expect(new Set(anchors).size).toBe(anchors.length)
    for (const chapter of MANUAL) {
      // El índice saca el capítulo de un ancla por lo que va antes del primer guion.
      expect(chapter.id).toMatch(/^[a-z]+$/)
      for (const topic of chapter.topics) expect(topic.id).toMatch(/^[a-z][a-z-]*$/)
    }
  })

  it('el botón Ayuda lleva a capítulos que existen, con el mismo título', () => {
    for (const entry of HELP) {
      expect(MANUAL.find((chapter) => chapter.id === entry.id)?.title, entry.id).toBe(entry.title)
    }
  })

  it('una pantalla tiene un solo capítulo', () => {
    const routes = HELP.flatMap((entry) => entry.routes)
    expect(new Set(routes).size).toBe(routes.length)
    expect(chapterForRoute('onu')?.id).toBe('ficha')
    expect(chapterForRoute('olt-provision')?.id).toBe('autorizar')
    expect(chapterForRoute('manual')).toBeUndefined()
  })

  it('los atajos llevan a temas que existen', () => {
    const anchors = new Set(
      MANUAL.flatMap((chapter) => chapter.topics.map((topic) => topicAnchor(chapter, topic))),
    )
    for (const item of FREQUENT) expect(anchors, item.target).toContain(item.target)
  })

  it('las negritas están cerradas y las tablas completas', () => {
    for (const chapter of MANUAL) {
      for (const topic of chapter.topics) {
        for (const block of topic.blocks) {
          for (const text of texts(block)) {
            expect(text.split('**').length % 2, `${chapter.id}/${topic.id}: ${text}`).toBe(1)
          }
          if (block.kind === 'table') {
            for (const row of block.rows) expect(row).toHaveLength(block.head.length)
          }
        }
      }
    }
  })

  it('parte las negritas sin v-html', () => {
    expect(inline('Pulsa **Autorizar** y espera.')).toEqual([
      { text: 'Pulsa ', strong: false },
      { text: 'Autorizar', strong: true },
      { text: ' y espera.', strong: false },
    ])
    expect(inline('**Inicio**')).toEqual([{ text: 'Inicio', strong: true }])
  })

  it('busca sin tildes ni mayúsculas y deja solo los temas que coinciden', () => {
    expect(searchManual('')).toBe(MANUAL)
    const signal = searchManual('SENAL baja')
    expect(signal.length).toBeGreaterThan(0)
    for (const chapter of signal) expect(chapter.topics.length).toBeGreaterThan(0)

    const wifi = searchManual('cambiar wifi').find((chapter) => chapter.id === 'ficha')
    expect(wifi?.topics.map((topic) => topic.id)).toContain('wifi')
    expect(wifi?.topics.length).toBeLessThan(MANUAL.find((c) => c.id === 'ficha')!.topics.length)

    // Si coincide el título del capítulo, va completo.
    const glossary = searchManual('glosario')
    expect(glossary.map((chapter) => chapter.id)).toEqual(['glosario'])
    expect(glossary[0]?.topics).toEqual(MANUAL.find((c) => c.id === 'glosario')?.topics)

    expect(searchManual('zzzz-nada')).toEqual([])
  })
})
