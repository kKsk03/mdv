import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import MdvAvatarButton from '../components/MdvAvatarButton.vue'

enableAutoUnmount(afterEach)
afterEach(() => vi.restoreAllMocks())

describe('MdvAvatarButton', () => {
  it('renders a native button with a decorative avatar and forwards native attributes', () => {
    const wrapper = mount(MdvAvatarButton, {
      props: { src: '/member.png' },
      attrs: {
        'aria-label': '打开林晓的账户菜单',
        'aria-haspopup': 'menu',
        'aria-expanded': 'false',
        id: 'account-button',
        class: 'custom-avatar-button',
        title: '账户菜单',
      },
    })
    const button = wrapper.get('button')
    const image = wrapper.get('img')

    expect(button.attributes()).toMatchObject({
      type: 'button',
      id: 'account-button',
      'aria-label': '打开林晓的账户菜单',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      title: '账户菜单',
    })
    expect(button.classes()).toEqual(
      expect.arrayContaining([
        'mdv-avatar-button',
        'mdv-avatar-button--round',
        'custom-avatar-button',
      ]),
    )
    expect(image.attributes()).toMatchObject({ src: '/member.png', alt: '' })
    expect(button.element.style.getPropertyValue('--mdv-avatar-size')).toBe('40px')
  })

  it('supports avatar shape, size, radius, border width, and native button type', async () => {
    const wrapper = mount(MdvAvatarButton, {
      props: {
        src: '/member.png',
        shape: 'rounded',
        size: 's',
        radius: 10,
        borderWidth: 2,
        type: 'submit',
      },
    })
    const button = wrapper.get('button')

    expect(button.attributes('type')).toBe('submit')
    expect(button.classes()).toContain('mdv-avatar-button--rounded')
    expect(button.element.style.getPropertyValue('--mdv-avatar-size')).toBe('32px')
    expect(button.element.style.getPropertyValue('--mdv-avatar-radius')).toBe('10px')
    expect(button.element.style.getPropertyValue('--mdv-avatar-button-border-width')).toBe('2px')

    await wrapper.setProps({
      shape: 'square',
      size: 56,
      radius: undefined,
      borderWidth: '1.5px',
      type: 'reset',
    })
    expect(button.attributes('type')).toBe('reset')
    expect(button.classes()).toContain('mdv-avatar-button--square')
    expect(button.element.style.getPropertyValue('--mdv-avatar-size')).toBe('56px')
    expect(button.element.style.getPropertyValue('--mdv-avatar-radius')).toBe('')
    expect(button.element.style.getPropertyValue('--mdv-avatar-button-border-width')).toBe('1.5px')
    expect(wrapper.get('img').element.style.getPropertyValue('--mdv-avatar-size')).toBe('56px')
  })

  it('keeps native click and keyboard behavior and blocks disabled activation', async () => {
    const onClick = vi.fn<(event: MouseEvent) => void>()
    const wrapper = mount(MdvAvatarButton, {
      props: { src: '/member.png', disabled: true },
      attrs: { 'aria-label': '账户', onClick },
    })
    const button = wrapper.get('button')

    expect(button.element.disabled).toBe(true)
    await button.trigger('click')
    expect(onClick).not.toHaveBeenCalled()

    await wrapper.setProps({ disabled: false })
    await button.trigger('click')
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('shows a ripple for primary pointer interaction and suppresses it for reduced motion', async () => {
    const wrapper = mount(MdvAvatarButton, { props: { src: '/member.png' } })
    const button = wrapper.get('button')
    const surface = wrapper.get('.mdv-avatar-button__surface')
    vi.spyOn(surface.element, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 40, 40))

    const pointerDown = new MouseEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 24,
      clientY: 24,
    })
    Object.defineProperty(pointerDown, 'isPrimary', { value: true })
    button.element.dispatchEvent(pointerDown)
    await Promise.resolve()
    expect(wrapper.find('.mdv-avatar-button__ripple').exists()).toBe(true)
    expect(wrapper.get('.mdv-avatar-button__ripple-wave').attributes('style')).toContain('width:')
    await button.trigger('pointerup')
    expect(wrapper.get('.mdv-avatar-button__ripple').classes()).toContain(
      'mdv-avatar-button__ripple--released',
    )

    await wrapper.get('.mdv-avatar-button__ripple').trigger('animationend', {
      animationName: 'mdv-button-ripple-fade',
    })
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduced-motion') }))
    try {
      const reducedPointerDown = new MouseEvent('pointerdown', {
        bubbles: true,
        button: 0,
        clientX: 24,
        clientY: 24,
      })
      Object.defineProperty(reducedPointerDown, 'isPrimary', { value: true })
      button.element.dispatchEvent(reducedPointerDown)
      await Promise.resolve()
      expect(wrapper.find('.mdv-avatar-button__ripple').exists()).toBe(false)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
