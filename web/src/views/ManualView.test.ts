import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import { MANUAL } from '@/lib/manual'
import { router } from '@/router'

import ManualView from './ManualView.vue'

describe('pantalla del manual', () => {
  it('pinta todos los capítulos y el buscador filtra', async () => {
    const wrapper = mount(ManualView, { global: { plugins: [router] } })
    expect(wrapper.findAll('section[id]')).toHaveLength(MANUAL.length)
    expect(wrapper.text()).toContain('Lo que más se busca')
    // Las negritas salen como <strong>, no como asteriscos.
    expect(wrapper.text()).not.toContain('**')
    expect(wrapper.find('strong').exists()).toBe(true)

    const search = wrapper.find('input[type="search"]')
    await search.setValue('cambiar wifi')
    expect(wrapper.text()).toContain('Cambiar el PPPoE o el Wi‑Fi (VSOL)')
    expect(wrapper.text()).not.toContain('Lo que más se busca')
    expect(wrapper.findAll('section[id]').length).toBeLessThan(MANUAL.length)

    await search.setValue('zzzz')
    expect(wrapper.text()).toContain('No encontramos eso en el manual')
  })
})
