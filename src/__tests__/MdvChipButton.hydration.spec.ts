import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import MdvChipButton from '../components/MdvChipButton.vue'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('MdvChipButton hydration', () => {
  it('preserves native buttons, links, and focus during hydration', async () => {
    const Example = defineComponent({
      render: () =>
        h('div', [
          h(MdvChipButton, { label: '找回密码', size: 'compact' }),
          h(MdvChipButton, { label: '查看帮助', href: '/help' }),
        ]),
    })
    const container = document.createElement('div')
    container.innerHTML = await renderToString(createSSRApp(Example))
    document.body.append(container)
    const button = container.querySelector('button') as HTMLButtonElement
    const link = container.querySelector('a') as HTMLAnchorElement
    button.focus()
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const app = createSSRApp(Example)

    try {
      app.mount(container)
      await nextTick()
      expect([...container.querySelectorAll('button, a')]).toEqual([button, link])
      expect(document.activeElement).toBe(button)
      expect(warning).not.toHaveBeenCalled()
      expect(error).not.toHaveBeenCalled()
    } finally {
      app.unmount()
      container.remove()
    }
  })
})
