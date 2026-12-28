<script setup lang="ts" generic="T">
import {
  Comment,
  cloneVNode,
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import type { VNode } from 'vue'

defineOptions({ name: 'MdvVirtualList' })

type ItemKey = string | number
type KeyField = {
  [Field in keyof T]-?: T[Field] extends ItemKey ? Field : never
}[keyof T] &
  string

const props = withDefaults(
  defineProps<{
    items: readonly T[]
    itemKey: KeyField | ((item: T) => ItemKey)
    itemHeight: number
    hasMore?: boolean
    loading?: boolean
    loadMoreThreshold?: number
  }>(),
  { hasMore: false, loading: false, loadMoreThreshold: 200 },
)
const emit = defineEmits<{ 'load-more': [] }>()
const slots = defineSlots<{
  item(props: { item: T; index: number }): VNode[]
  empty?(): VNode[]
  footer?(): VNode[]
}>()

const overscan = 5
const viewport = useTemplateRef<HTMLDivElement>('viewport')
const list = useTemplateRef<HTMLUListElement>('list')
const scrollTop = ref(0)
const viewportHeight = ref(0)
const focused = ref<{ key: ItemKey; index: number } | null>(null)
let observer: ResizeObserver | undefined
let fallbackView: Window | null = null
let requestedLength: number | undefined

const rowHeight = computed(() =>
  Number.isFinite(props.itemHeight) && props.itemHeight > 0 ? props.itemHeight : 0,
)
const listHeight = computed(() => props.items.length * rowHeight.value)
const rowOffset = computed(() => Math.min(listHeight.value, scrollTop.value))
const startIndex = computed(() =>
  Math.max(0, Math.floor(rowOffset.value / rowHeight.value) - overscan),
)
const endIndex = computed(() =>
  Math.min(
    props.items.length,
    Math.ceil((rowOffset.value + viewportHeight.value) / rowHeight.value) + overscan,
  ),
)

function keyOf(item: T): ItemKey {
  const { itemKey } = props
  return typeof itemKey === 'function' ? itemKey(item) : (item[itemKey] as ItemKey)
}

const focusedIndex = computed(() => {
  const row = focused.value
  if (!row) return -1
  if (row.index < props.items.length && keyOf(props.items[row.index]!) === row.key) {
    return row.index
  }
  return props.items.findIndex((item) => keyOf(item) === row.key)
})

const renderedIndexes = computed(() => {
  if (!rowHeight.value) return []
  const start = startIndex.value
  const end = endIndex.value
  const indexes = Array.from({ length: end - start }, (_, index) => start + index)

  // 用户滚动时保留已经聚焦的行，避免浏览器丢失该行内的焦点。
  const pinned = focusedIndex.value
  if (pinned >= 0 && pinned < start) indexes.unshift(pinned)
  if (pinned >= end) indexes.push(pinned)
  return indexes
})

function renderRows() {
  return renderedIndexes.value.flatMap((index) => {
    const item = props.items[index]!
    const child = slots.item?.({ item, index }).find((node) => node.type !== Comment)
    if (!child) return []
    return [
      cloneVNode(child, {
        key: keyOf(item),
        class: 'mdv-virtual-list__item',
        style: {
          insetBlockStart: `${index * rowHeight.value}px`,
          blockSize: `${rowHeight.value}px`,
          '--mdv-list-item-height': `${rowHeight.value}px`,
        },
        'aria-posinset': index + 1,
        'aria-setsize': props.hasMore ? -1 : props.items.length,
      }),
    ]
  })
}

function readScrollPosition() {
  scrollTop.value = Math.max(0, viewport.value?.scrollTop ?? 0)
}

function measureViewport() {
  viewportHeight.value = viewport.value?.clientHeight ?? 0
  readScrollPosition()
}

function onFocusIn(event: FocusEvent) {
  const row = (event.target as Element | null)?.closest('.mdv-virtual-list__item')
  if (!row || row.parentElement !== list.value) {
    focused.value = null
    return
  }
  const index = Number(row.getAttribute('aria-posinset')) - 1
  focused.value =
    index >= 0 && index < props.items.length ? { index, key: keyOf(props.items[index]!) } : null
}

function onFocusOut(event: FocusEvent) {
  if (!viewport.value?.contains(event.relatedTarget as Node | null)) focused.value = null
}

const loadableLength = computed(() => {
  if (
    !props.items.length ||
    !props.hasMore ||
    props.loading ||
    !viewportHeight.value ||
    !rowHeight.value
  )
    return undefined
  const threshold = Number.isFinite(props.loadMoreThreshold)
    ? Math.max(0, props.loadMoreThreshold)
    : 200
  if (listHeight.value - scrollTop.value - viewportHeight.value <= threshold) {
    return props.items.length
  }
  return undefined
})

watch(
  loadableLength,
  (length) => {
    if (length === undefined || requestedLength === length) return
    // 同一批数据只自动请求一次，失败后由业务触发重试。
    requestedLength = length
    emit('load-more')
  },
  { flush: 'post' },
)

onMounted(() => {
  const element = viewport.value
  if (!element) return
  const view = element.ownerDocument.defaultView
  measureViewport()
  if (view?.ResizeObserver) {
    observer = new view.ResizeObserver(measureViewport)
    observer.observe(element)
  } else {
    fallbackView = view
    fallbackView?.addEventListener('resize', measureViewport)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  fallbackView?.removeEventListener('resize', measureViewport)
})
</script>

<template>
  <div
    ref="viewport"
    class="mdv-virtual-list"
    role="group"
    tabindex="0"
    @scroll.passive="readScrollPosition"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <ul
      ref="list"
      class="mdv-list mdv-virtual-list__items"
      role="list"
      :aria-busy="loading || undefined"
      :style="{ blockSize: listHeight + 'px' }"
    >
      <component :is="row" v-for="row in renderRows()" :key="row.key!" />
    </ul>
    <slot v-if="!items.length && !loading" name="empty" />
    <slot name="footer" />
  </div>
</template>
