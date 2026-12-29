import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h, nextTick, type VNode } from 'vue'
import { MdvListItem, MdvVirtualList } from '../index'

type Row = { id: number; label: string }
type ItemSlot = { item: Row; index: number }

const VirtualList = MdvVirtualList<Row>
const rowHeight = 56
const createRows = (count: number): Row[] =>
  Array.from({ length: count }, (_, index) => ({ id: index + 1, label: `条目 ${index + 1}` }))

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function mockViewport(height: number) {
  let resize: ResizeObserverCallback | undefined
  const clientHeight = Object.getOwnPropertyDescriptor(Element.prototype, 'clientHeight')!.get!
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
    return this.hasAttribute('data-viewport') ? height : clientHeight.call(this)
  })
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        resize = callback
      }
      observe() {}
      disconnect() {
        resize = undefined
      }
    },
  )
  return {
    async scrollTo(element: HTMLElement, top: number) {
      element.scrollTop = top
      element.dispatchEvent(new Event('scroll'))
      await nextTick()
    },
    async resizeTo(nextHeight: number) {
      height = nextHeight
      resize?.([], {} as ResizeObserver)
      await nextTick()
    },
  }
}

describe('MdvVirtualList', () => {
  it('renders only a window of ten thousand rows and identifies the last row after a large scroll', async () => {
    const viewport = mockViewport(600)
    const items = createRows(10_000)
    const renderItem = vi.fn<(slot: ItemSlot) => VNode>(({ item, index }) =>
      h('li', `${index + 1}. ${item.label}`),
    )
    const wrapper = mount(VirtualList, {
      props: { items, itemKey: 'id', itemHeight: rowHeight },
      attrs: { 'data-viewport': '', style: { height: '600px' } },
      slots: { item: renderItem },
    })
    await nextTick()

    const list = wrapper.get('ul[role="list"]')
    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(list.findAll('li').length).toBeLessThanOrEqual(22)
    expect(renderItem.mock.calls.length).toBeLessThan(100)
    expect(list.get('li[aria-posinset="1"]').attributes('aria-setsize')).toBe('10000')
    expect(list.find('li[aria-posinset="11"]').exists()).toBe(true)
    expect(list.find('li[aria-posinset="10000"]').exists()).toBe(false)

    renderItem.mockClear()
    await viewport.scrollTo(wrapper.element as HTMLElement, items.length * rowHeight - 600)

    expect(list.find('li[aria-posinset="1"]').exists()).toBe(false)
    expect(list.findAll('li').length).toBeLessThanOrEqual(22)
    expect(renderItem.mock.calls.length).toBeLessThan(100)
    const last = list.get('li[aria-posinset="10000"]')
    expect(last.text()).toBe('10000. 条目 10000')
    expect(last.attributes('aria-setsize')).toBe('10000')
    expect(wrapper.emitted('load-more')).toBeUndefined()
  })

  it('keeps a keyed List Item focused through a reorder and when it leaves the render window', async () => {
    const viewport = mockViewport(112)
    const items = createRows(1_000)
    const wrapper = mount(VirtualList, {
      attachTo: document.body,
      props: { items, itemKey: (item: Row) => item.id, itemHeight: rowHeight },
      attrs: { 'data-viewport': '' },
      slots: {
        item: ({ item }: ItemSlot) =>
          h(MdvListItem, { headline: item.label, href: `/items/${item.id}` }),
      },
    })
    await nextTick()

    const element = wrapper.element as HTMLElement
    const anchor = wrapper.get<HTMLAnchorElement>('a[href="/items/1"]').element
    anchor.focus()
    await wrapper.setProps({ items: [items[1]!, items[0]!, ...items.slice(2)] })
    expect(document.activeElement).toBe(anchor)
    expect(anchor.closest('li')?.getAttribute('aria-posinset')).toBe('2')
    expect(anchor.closest('li')?.getAttribute('aria-setsize')).toBe('1000')
    expect(anchor.hasAttribute('aria-posinset')).toBe(false)

    await viewport.scrollTo(element, rowHeight * 500)
    expect(wrapper.find('li[aria-posinset="501"]').exists()).toBe(true)
    expect(document.activeElement).toBe(anchor)
    expect(wrapper.get('a[href="/items/1"]').element).toBe(anchor)

    element.focus()
    await nextTick()
    expect(wrapper.find('a[href="/items/1"]').exists()).toBe(false)
  })

  it('requests each approaching data tail once and preserves the offset when rows are appended', async () => {
    const viewport = mockViewport(112)
    const wrapper = mount(VirtualList, {
      props: {
        items: createRows(10),
        itemKey: 'id',
        itemHeight: rowHeight,
        hasMore: true,
        loadMoreThreshold: 60,
      },
      attrs: { 'data-viewport': '' },
      slots: {
        item: ({ item }: ItemSlot) => h('li', item.label),
        footer: () => h('button', { type: 'button' }, '重试'),
      },
    })
    await nextTick()
    const element = wrapper.element as HTMLElement

    await viewport.scrollTo(element, 387)
    expect(wrapper.emitted('load-more')).toBeUndefined()
    await viewport.scrollTo(element, 388)
    expect(wrapper.emitted('load-more')).toHaveLength(1)
    await wrapper.setProps({ loading: true })
    await viewport.scrollTo(element, 448)
    await wrapper.setProps({ loading: false })
    await nextTick()
    expect(wrapper.emitted('load-more')).toHaveLength(1)
    expect(wrapper.get('button').text()).toBe('重试')

    await wrapper.setProps({ items: createRows(11) })
    expect(element.scrollTop).toBe(448)
    expect(wrapper.get('li[aria-posinset="11"]').attributes('aria-setsize')).toBe('-1')
    expect(wrapper.emitted('load-more')).toHaveLength(2)

    await wrapper.setProps({ items: createRows(12), hasMore: false })
    await viewport.scrollTo(element, 560)
    expect(wrapper.get('li[aria-posinset="12"]').attributes('aria-setsize')).toBe('12')
    expect(wrapper.emitted('load-more')).toHaveLength(2)
  })

  it('leaves the first request to the caller and asks for more when short pages fit the view', async () => {
    const viewport = mockViewport(56)
    const wrapper = mount(VirtualList, {
      props: {
        items: [],
        itemKey: 'id',
        itemHeight: rowHeight,
        hasMore: true,
        loadMoreThreshold: 0,
      },
      attrs: { 'data-viewport': '' },
      slots: {
        item: ({ item }: ItemSlot) => h('li', item.label),
        empty: () => h('p', '暂无数据'),
      },
    })
    await nextTick()
    expect(wrapper.text()).toContain('暂无数据')
    expect(wrapper.emitted('load-more')).toBeUndefined()

    await wrapper.setProps({ items: createRows(2), loading: true })
    await viewport.resizeTo(168)
    expect(wrapper.text()).not.toContain('暂无数据')
    expect(wrapper.emitted('load-more')).toBeUndefined()

    await wrapper.setProps({ loading: false })
    expect(wrapper.emitted('load-more')).toHaveLength(1)
    await wrapper.setProps({ items: createRows(3) })
    expect(wrapper.emitted('load-more')).toHaveLength(2)
  })

  it('lays out grouped rows using their full positions and loads at the measured content tail', async () => {
    const viewport = mockViewport(112)
    const style = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudoElement) => {
      const result = style(element, pseudoElement)
      if (element.classList.contains('mdv-list--segmented')) {
        result.paddingBlockStart = '8px'
        result.paddingBlockEnd = '8px'
        result.rowGap = '2px'
      }
      return result
    })
    const entries = createRows(30)
    const pinned = { key: 'pinned', label: '置顶', items: entries.slice(0, 5) }
    const all = { key: 'all', label: '全部', items: entries }
    const wrapper = mount(VirtualList, {
      props: {
        groups: [{ key: 'empty', label: '空组', items: [] }, pinned, all],
        itemKey: 'id',
        itemHeight: rowHeight,
        variant: 'expressive',
        layout: 'segmented',
        hasMore: true,
        loadMoreThreshold: 0,
      },
      attrs: {
        class: 'announcement-viewport',
        style: { maxHeight: '112px' },
        'aria-label': '公告',
        'data-viewport': '',
      },
      slots: {
        item: ({ item, index }: ItemSlot) => h(MdvListItem, { headline: `${index} ${item.label}` }),
        footer: () => h('button', { type: 'button' }, '重试'),
      },
    })
    await nextTick()

    const element = wrapper.element as HTMLElement
    const list = wrapper.get<HTMLUListElement>('ul')
    const header = wrapper.get<HTMLElement>('.mdv-list-subheader')
    expect(wrapper.classes()).toContain('announcement-viewport')
    expect(wrapper.attributes('aria-label')).toBe('公告')
    expect(element.style.maxHeight).toBe('112px')
    expect(list.classes()).toEqual(
      expect.arrayContaining(['mdv-list--expressive', 'mdv-list--segmented']),
    )
    expect(list.element.style.blockSize).toBe('2144px')
    expect(header.text()).toBe('置顶')
    expect(header.element.style.insetBlockStart).toBe('8px')
    expect(header.element.style.blockSize).toBe('48px')
    expect(header.attributes('aria-posinset')).toBeUndefined()
    expect(header.attributes('aria-setsize')).toBeUndefined()
    const first = list.get<HTMLElement>('li[aria-posinset="1"]')
    expect(first.element.style.insetBlockStart).toBe('58px')
    expect(first.classes()).toContain('mdv-list-item--first')

    await viewport.scrollTo(element, 2031)
    expect(wrapper.emitted('load-more')).toBeUndefined()
    expect(list.find('.mdv-list-subheader').exists()).toBe(false)
    const middle = list.findAll('.mdv-list-item')[0]!
    expect(middle.classes()).not.toContain('mdv-list-item--first')
    expect(middle.classes()).not.toContain('mdv-list-item--last')
    const last = list.get<HTMLElement>('li[aria-posinset="35"]')
    expect(last.text()).toBe('34 条目 30')
    expect(last.element.style.insetBlockStart).toBe('2080px')
    expect(last.classes()).toContain('mdv-list-item--last')
    expect(last.attributes('aria-setsize')).toBe('-1')
    await viewport.scrollTo(element, 2032)
    expect(wrapper.emitted('load-more')).toHaveLength(1)

    await wrapper.setProps({ loading: true })
    await wrapper.setProps({ loading: false })
    expect(wrapper.get('button').text()).toBe('重试')
    await wrapper.setProps({ groupHeaderHeight: 32 })
    expect(list.element.style.blockSize).toBe('2112px')
    expect(wrapper.emitted('load-more')).toHaveLength(1)

    await wrapper.setProps({ groups: [pinned, { ...all, items: createRows(31) }] })
    expect(list.element.style.blockSize).toBe('2170px')
    expect(element.scrollTop).toBe(2032)
    await viewport.scrollTo(element, 2058)
    expect(wrapper.emitted('load-more')).toHaveLength(2)
    await wrapper.setProps({ hasMore: false })
    expect(list.get('li[aria-posinset="36"]').attributes('aria-setsize')).toBe('36')
  })

  it('keeps the focused copy with its group when duplicate items are reordered or scrolled away', async () => {
    const viewport = mockViewport(112)
    const items = createRows(30)
    const pinned = { key: 'pinned', label: '置顶', items: items.slice(0, 1) }
    const all = { key: 'all', label: '全部', items }
    const wrapper = mount(VirtualList, {
      attachTo: document.body,
      props: { groups: [pinned, all], itemKey: 'id', itemHeight: rowHeight },
      attrs: { 'data-viewport': '' },
      slots: {
        item: ({ item }: ItemSlot) =>
          h(MdvListItem, { headline: item.label, href: `/items/${item.id}` }),
      },
    })
    const element = wrapper.element as HTMLElement
    const [pinnedLink, allLink] = wrapper.findAll<HTMLAnchorElement>('a[href="/items/1"]')
    expect(pinnedLink!.element).not.toBe(allLink!.element)
    expect(pinnedLink!.element.closest('li')?.classList).toContain('mdv-list-item--first')
    expect(pinnedLink!.element.closest('li')?.classList).toContain('mdv-list-item--last')
    pinnedLink!.element.focus()
    await wrapper.setProps({ groups: [all, pinned] })
    expect(document.activeElement).toBe(pinnedLink!.element)
    expect(pinnedLink!.element.closest('li')?.getAttribute('aria-posinset')).toBe('31')
    await viewport.scrollTo(element, rowHeight * 15)
    expect(wrapper.findAll('a[href="/items/1"]').map((link) => link.element)).toEqual([
      pinnedLink!.element,
    ])

    await wrapper.setProps({ groups: [all] })
    expect(wrapper.find('a[href="/items/1"]').exists()).toBe(false)
    expect(document.activeElement).toBe(element)
  })

  it('treats entirely empty groups like empty flat data during initial loading', async () => {
    mockViewport(112)
    const wrapper = mount(VirtualList, {
      props: {
        groups: [{ key: 'empty', label: '空组', items: [] }],
        itemKey: 'id',
        itemHeight: rowHeight,
        hasMore: true,
        loading: true,
      },
      attrs: { 'data-viewport': '' },
      slots: {
        item: ({ item }: ItemSlot) => h('li', item.label),
        empty: () => h('p', '暂无数据'),
        footer: () => h('span', '页脚'),
      },
    })
    expect(wrapper.text()).toBe('页脚')
    expect(wrapper.get('ul').attributes('aria-busy')).toBe('true')
    await wrapper.setProps({ loading: false })
    expect(wrapper.text()).toBe('暂无数据页脚')
    expect(wrapper.find('li').exists()).toBe(false)
    expect(wrapper.emitted('load-more')).toBeUndefined()
  })
})
