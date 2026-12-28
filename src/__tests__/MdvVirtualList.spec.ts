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
})
