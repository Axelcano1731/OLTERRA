import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import Logo from './Logo.vue'

describe('logo', () => {
  it('cada logo usa su propio degradado', () => {
    // El encabezado del celular y la barra lateral pintan el logo a la vez; si compartieran el
    // id del degradado, el de la barra tomaría el del encabezado oculto y saldría sin color.
    const Two = defineComponent({ render: () => h('div', [h(Logo), h(Logo)]) })
    const wrapper = mount(Two)
    const ids = wrapper.findAll('linearGradient').map((node) => node.attributes('id'))
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    const fills = wrapper.findAll('rect').map((node) => node.attributes('fill'))
    expect(fills).toEqual(ids.map((id) => `url(#${id})`))
  })

  it('compacto conserva el nombre para lectores de pantalla', () => {
    const wrapper = mount(Logo, { props: { compact: true } })
    expect(wrapper.find('.sr-only').text()).toBe('Olterra')
    expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true')
  })
})
