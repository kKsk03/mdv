import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h } from 'vue'
import MdvChipButton from '../components/MdvChipButton.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
})

describe('MdvChipButton', () => {
  it('supports the round shape and tonal appearance with the existing local color roles', () => {
    const wrapper = mount(MdvChipButton, {
      props: { label: '主要操作', shape: 'round', appearance: 'tonal', color: 'primary' },
    })

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['mdv-chip-button--round', 'mdv-chip-button--tonal']),
    )
    expect((wrapper.element as HTMLElement).style.getPropertyValue('--mdv-chip-button-color')).toBe(
      'var(--mdv-sys-color-primary)',
    )
    expect(wrapper.element.style.getPropertyValue('--mdv-chip-button-container-color')).toBe(
      'var(--mdv-sys-color-primary-container)',
    )
    expect(wrapper.element.style.getPropertyValue('--mdv-chip-button-on-container-color')).toBe(
      'var(--mdv-sys-color-on-primary-container)',
    )
  })

  it('renders a standard non-submitting button and forwards native attributes', () => {
    const wrapper = mount(MdvChipButton, {
      props: { label: '找回密码' },
      attrs: {
        id: 'password-help',
        'aria-describedby': 'password-help-description',
        'data-action': 'recover-password',
      },
    })

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.classes()).toContain('mdv-chip-button--standard')
    expect(wrapper.attributes()).toMatchObject({
      id: 'password-help',
      type: 'button',
      'aria-describedby': 'password-help-description',
      'data-action': 'recover-password',
    })
    expect(wrapper.text()).toBe('找回密码')
  })

  it('uses the default slot once and hides the decorative leading slot from assistive technology', () => {
    const label = vi.fn<() => ReturnType<typeof h>[]>(() => [h('strong', '自定义标签')])
    const wrapper = mount(MdvChipButton, {
      props: { label: '备用文字' },
      slots: { default: label, leading: () => h('span', '图标') },
    })

    expect(label).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('strong')).toHaveLength(1)
    expect(wrapper.get('.mdv-chip-button__leading').attributes()).toMatchObject({
      'aria-hidden': 'true',
      inert: '',
    })
  })

  it('renders a native link when href is supplied, including an empty href', () => {
    const wrapper = mount(MdvChipButton, {
      props: { label: '查看帮助', href: '' },
      attrs: { target: '_blank', rel: 'noopener noreferrer' },
    })

    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.element.hasAttribute('href')).toBe(true)
    expect(wrapper.attributes()).toMatchObject({
      target: '_blank',
      rel: 'noopener noreferrer',
    })
    expect(wrapper.attributes('type')).toBeUndefined()
  })

  it('blocks activation listeners for disabled buttons and links', async () => {
    const buttonClick = vi.fn<(event: MouseEvent) => void>()
    const button = mount(MdvChipButton, {
      props: { label: '不可用', disabled: true },
      attrs: { onClick: buttonClick },
    })
    await button.trigger('click')
    expect((button.element as HTMLButtonElement).disabled).toBe(true)
    expect(buttonClick).not.toHaveBeenCalled()

    const linkClick = vi.fn<(event: MouseEvent) => void>()
    const link = mount(MdvChipButton, {
      props: { label: '暂不可用', href: '/help', disabled: true },
      attrs: { onClick: linkClick },
    })
    await link.trigger('click')
    expect(link.attributes()).toMatchObject({
      role: 'link',
      'aria-disabled': 'true',
      tabindex: '-1',
    })
    expect(link.attributes('href')).toBeUndefined()
    expect(linkClick).not.toHaveBeenCalled()
  })

  it('respects native disabled fieldsets when showing interaction feedback', async () => {
    const wrapper = mount({
      components: { MdvChipButton },
      template: '<fieldset disabled><MdvChipButton label="字段集禁用" /></fieldset>',
    })
    const button = wrapper.get('button')

    expect((button.element as HTMLButtonElement).matches(':disabled')).toBe(true)
    button.element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }))
    expect(button.find('.mdv-chip-button__ripple').exists()).toBe(false)
  })

  it('applies the compact size and local color', () => {
    const wrapper = mount(MdvChipButton, {
      props: { label: '紧凑操作', size: 'compact', color: 'tertiary' },
    })

    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['mdv-chip-button--compact', 'mdv-chip-button--colored']),
    )
    expect((wrapper.element as HTMLElement).style.getPropertyValue('--mdv-chip-button-color')).toBe(
      'var(--mdv-sys-color-tertiary)',
    )
  })

  it('shows the border by default and reacts to the border prop', async () => {
    const wrapper = mount(MdvChipButton, { props: { color: 'tertiary' } })

    expect(wrapper.classes()).not.toContain('mdv-chip-button--borderless')

    await wrapper.setProps({ border: false })
    expect(wrapper.classes()).toContain('mdv-chip-button--borderless')
    expect(wrapper.attributes('border')).toBeUndefined()

    await wrapper.setProps({ disabled: true })
    expect(wrapper.classes()).toContain('mdv-chip-button--borderless')

    await wrapper.setProps({ border: true })
    expect(wrapper.classes()).not.toContain('mdv-chip-button--borderless')
  })

  it('accepts CSS lengths and numeric pixel values for custom dimensions', async () => {
    const wrapper = mount(MdvChipButton, {
      props: {
        size: '24px',
        labelSize: '12px',
        paddingInline: '8px',
      },
    })
    const element = wrapper.element as HTMLElement

    expect(wrapper.classes()).toContain('mdv-chip-button--custom-size')
    expect(element.style.getPropertyValue('--mdv-chip-button-surface-size')).toBe('24px')
    expect(element.style.getPropertyValue('--mdv-chip-button-font-size')).toBe('12px')
    expect(element.style.getPropertyValue('--mdv-chip-button-inline-space')).toBe('8px')

    await wrapper.setProps({ size: 24, labelSize: 12, paddingInline: 8 })

    expect(element.style.getPropertyValue('--mdv-chip-button-surface-size')).toBe('24px')
    expect(element.style.getPropertyValue('--mdv-chip-button-font-size')).toBe('12px')
    expect(element.style.getPropertyValue('--mdv-chip-button-inline-space')).toBe('8px')
  })

  it('exposes focus and blur on the interactive element', () => {
    const wrapper = mount(MdvChipButton, { props: { label: '聚焦操作' } })
    const focus = vi.spyOn(wrapper.element, 'focus')
    const blur = vi.spyOn(wrapper.element, 'blur')

    wrapper.vm.focus()
    wrapper.vm.blur()

    expect(focus).toHaveBeenCalledOnce()
    expect(blur).toHaveBeenCalledOnce()
  })
})
