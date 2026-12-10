// @vitest-environment node

import { describe, expect, it } from 'vitest'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import MdvChipButton from '../components/MdvChipButton.vue'

describe('MdvChipButton SSR', () => {
  it('renders deterministic buttons, links, and local colors without browser globals', async () => {
    const Example = defineComponent({
      setup: () => () =>
        h('div', [
          h(MdvChipButton, { label: '找回密码', size: 'compact', color: '#006c4c' }),
          h(MdvChipButton, { label: '查看帮助', href: '/help', target: '_blank' }),
          h(MdvChipButton, { label: '禁用操作', disabled: true }),
        ]),
    })
    const render = () => renderToString(createSSRApp(Example))
    const html = await render()

    expect(typeof document).toBe('undefined')
    expect(typeof window).toBe('undefined')
    expect(html).toBe(await render())
    expect(html).toContain('<button')
    expect(html).toContain(
      'class="mdv-chip-button mdv-chip-button--compact mdv-chip-button--colored"',
    )
    expect(html).toContain('light-dark(')
    expect(html).toContain('href="/help"')
    expect(html).toContain('target="_blank"')
    expect(html).toMatch(/<button\b[^>]*\sdisabled(?:="")?(?=\s|>)/)
  })
})
