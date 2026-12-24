import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { MdvAvatar } from '../index'

describe('MdvAvatar', () => {
  it('renders a decorative image with the default size and shape', () => {
    const avatar = mount(MdvAvatar, {
      props: { src: '/member.png' },
      attrs: { id: 'member', class: 'member-avatar', loading: 'lazy', decoding: 'async' },
    })

    expect(avatar.element).toBeInstanceOf(HTMLImageElement)
    expect(avatar.attributes('src')).toBe('/member.png')
    expect(avatar.attributes('alt')).toBe('')
    expect(avatar.attributes('id')).toBe('member')
    expect(avatar.attributes('loading')).toBe('lazy')
    expect(avatar.attributes('decoding')).toBe('async')
    expect(avatar.classes()).toEqual(expect.arrayContaining(['mdv-avatar--round', 'member-avatar']))
    expect(avatar.element.style.getPropertyValue('--mdv-avatar-size')).toBe('40px')
  })

  it('applies shape presets and CSS or numeric dimensions', async () => {
    const avatar = mount(MdvAvatar, {
      props: { src: '/member.png', shape: 'rounded', size: 's', radius: 8 },
    })
    const { style } = avatar.element

    expect(avatar.classes()).toContain('mdv-avatar--rounded')
    expect(style.getPropertyValue('--mdv-avatar-size')).toBe('32px')
    expect(style.getPropertyValue('--mdv-avatar-radius')).toBe('8px')

    await avatar.setProps({ shape: 'square', size: 'l', radius: undefined })
    expect(avatar.classes()).toContain('mdv-avatar--square')
    expect(style.getPropertyValue('--mdv-avatar-size')).toBe('56px')
    expect(style.getPropertyValue('--mdv-avatar-radius')).toBe('')

    await avatar.setProps({ size: 28, radius: '25% 10%' })
    expect(style.getPropertyValue('--mdv-avatar-size')).toBe('28px')
    expect(style.getPropertyValue('--mdv-avatar-radius')).toBe('25% 10%')

    await avatar.setProps({ size: '2.5rem' })
    expect(style.getPropertyValue('--mdv-avatar-size')).toBe('2.5rem')
  })

  it('forwards image events and updates the source and alternative text on the same image', async () => {
    const onError = vi.fn<(event: Event) => void>()
    const onLoad = vi.fn<(event: Event) => void>()
    const avatar = mount(MdvAvatar, {
      props: { src: '/first.png', alt: '林晓' },
      attrs: { onError, onLoad },
    })
    const image = avatar.element

    expect(avatar.attributes('alt')).toBe('林晓')
    const errorEvent = new Event('error')
    image.dispatchEvent(errorEvent)
    expect(onError).toHaveBeenCalledExactlyOnceWith(errorEvent)
    expect(avatar.attributes('src')).toBe('/first.png')

    await avatar.setProps({ src: '/second.png', alt: '周子安' })
    expect(avatar.element).toBe(image)
    expect(avatar.attributes('src')).toBe('/second.png')
    expect(avatar.attributes('alt')).toBe('周子安')
    const loadEvent = new Event('load')
    image.dispatchEvent(loadEvent)
    expect(onLoad).toHaveBeenCalledExactlyOnceWith(loadEvent)
  })
})
