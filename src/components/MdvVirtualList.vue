<script setup lang="ts" generic="T">
import {
  computed,
  onBeforeUnmount,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import type { VNode } from 'vue'
import { createListRows, renderListRow } from './list-rows'
import type {
  MdvListGroup,
  MdvListItemKey,
  MdvListLayout,
  MdvListValue,
  MdvListVariant,
} from './list.types'

defineOptions({ name: 'MdvVirtualList' })

type ListData<T> =
  { items: readonly T[]; groups?: never } | { items?: never; groups: readonly MdvListGroup<T>[] }

const props = withDefaults(
  defineProps<
    ListData<T> & {
      itemKey: MdvListItemKey<T>
      itemHeight: number
      groupHeaderHeight?: number
      variant?: MdvListVariant
      layout?: MdvListLayout
      hasMore?: boolean
      loading?: boolean
      loadMoreThreshold?: number
    }
  >(),
  {
    groupHeaderHeight: 48,
    variant: 'baseline',
    layout: 'standard',
    hasMore: false,
    loading: false,
    loadMoreThreshold: 200,
  },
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
const geometry = ref({ paddingStart: 0, paddingEnd: 0, gap: 0 })
const focusedKey = ref<MdvListValue | null>(null)
let activeBeforeUpdate: HTMLElement | undefined
let observer: ResizeObserver | undefined
let fallbackView: Window | null = null
let requestedLength: number | undefined

const rowHeight = computed(() =>
  Number.isFinite(props.itemHeight) && props.itemHeight > 0 ? props.itemHeight : 0,
)
const data = computed(() => createListRows(props.items, props.groups, props.itemKey))
const itemCount = computed(() => data.value.itemKeys.length)
const grouped = computed(() => props.groups !== undefined)
const hasRows = computed(() => itemCount.value > 0 && rowHeight.value > 0)
const positioned = computed(() => {
  if (!hasRows.value) return { rows: [], height: 0 }

  const headerHeight =
    Number.isFinite(props.groupHeaderHeight) && props.groupHeaderHeight > 0
      ? props.groupHeaderHeight
      : 48
  const { paddingStart, paddingEnd, gap } = geometry.value
  let top = paddingStart
  const rows = data.value.rows.map((row) => {
    const height = row.kind === 'header' ? headerHeight : rowHeight.value
    const offset = top
    top += height + gap
    return { row, offset, height }
  })
  return { rows, height: top - gap + paddingEnd }
})

function findBoundary(beforeBoundary: (index: number) => boolean) {
  let start = 0
  let end = positioned.value.rows.length
  while (start < end) {
    const middle = Math.floor((start + end) / 2)
    if (beforeBoundary(middle)) start = middle + 1
    else end = middle
  }
  return start
}

const focusedIndex = computed(() =>
  focusedKey.value === null
    ? -1
    : positioned.value.rows.findIndex(({ row }) => row.key === focusedKey.value),
)

const renderedIndexes = computed(() => {
  const { rows, height } = positioned.value
  const top = Math.min(height, scrollTop.value)
  const bottom = top + viewportHeight.value
  const firstVisible = findBoundary((index) => rows[index]!.offset + rows[index]!.height <= top)
  const pastVisible = findBoundary((index) => rows[index]!.offset < bottom)
  const start = Math.max(0, firstVisible - overscan)
  const end = Math.min(rows.length, pastVisible + overscan)
  const indexes = Array.from({ length: end - start }, (_, index) => start + index)

  // 用户滚动时保留已经聚焦的行，避免浏览器丢失该行内的焦点。
  const pinned = focusedIndex.value
  if (pinned >= 0 && pinned < start) indexes.unshift(pinned)
  if (pinned >= end) indexes.push(pinned)
  return indexes
})

function renderRows() {
  return renderedIndexes.value.map((index) => {
    const { row, offset, height } = positioned.value.rows[index]!
    return renderListRow(row, slots.item, {
      class: 'mdv-virtual-list__item',
      style: {
        insetBlockStart: `${offset}px`,
        blockSize: `${height}px`,
        '--mdv-list-item-height': row.kind === 'item' ? `${height}px` : undefined,
      },
      'aria-posinset': row.kind === 'item' ? row.index + 1 : undefined,
      'aria-setsize': row.kind === 'item' ? (props.hasMore ? -1 : itemCount.value) : undefined,
    })
  })
}

function readScrollPosition() {
  scrollTop.value = Math.max(0, viewport.value?.scrollTop ?? 0)
}

function measureViewport() {
  viewportHeight.value = viewport.value?.clientHeight ?? 0
  readScrollPosition()
  const element = list.value
  const style = element?.ownerDocument.defaultView?.getComputedStyle(element)
  if (!style) return
  const paddingStart = Number.parseFloat(style.paddingBlockStart) || 0
  const paddingEnd = Number.parseFloat(style.paddingBlockEnd) || 0
  const gap = Number.parseFloat(style.rowGap) || 0
  const previous = geometry.value
  if (
    paddingStart !== previous.paddingStart ||
    paddingEnd !== previous.paddingEnd ||
    gap !== previous.gap
  ) {
    geometry.value = { paddingStart, paddingEnd, gap }
  }
}

function onFocusIn(event: FocusEvent) {
  const row = (event.target as Element | null)?.closest('.mdv-virtual-list__item')
  if (!row || row.parentElement !== list.value) {
    focusedKey.value = null
    return
  }
  const index = Number(row.getAttribute('aria-posinset')) - 1
  focusedKey.value = data.value.itemKeys[index] ?? null
}

function onFocusOut(event: FocusEvent) {
  // 移动节点时浏览器会先发出无后继目标的 focusout，保留行到更新结束再检查焦点。
  if (event.target === activeBeforeUpdate && !event.relatedTarget) return
  if (!viewport.value?.contains(event.relatedTarget as Node | null)) focusedKey.value = null
}

onBeforeUpdate(() => {
  const active = list.value?.ownerDocument.activeElement
  activeBeforeUpdate =
    focusedKey.value !== null && active instanceof HTMLElement && list.value?.contains(active)
      ? active
      : undefined
})

onUpdated(() => {
  const active = activeBeforeUpdate
  activeBeforeUpdate = undefined
  if (!active) return
  const document = active.ownerDocument
  // 浏览器移动已聚焦的节点时可能失焦。仅在原节点仍存在且焦点落回页面时恢复。
  if (list.value?.contains(active)) {
    if (document.activeElement === document.body) active.focus({ preventScroll: true })
    if (document.activeElement !== active) focusedKey.value = null
  } else {
    focusedKey.value = null
    if (document.activeElement === document.body) viewport.value?.focus({ preventScroll: true })
  }
})

const loadableLength = computed(() => {
  if (!hasRows.value || !props.hasMore || props.loading || !viewportHeight.value) return undefined
  const threshold = Number.isFinite(props.loadMoreThreshold)
    ? Math.max(0, props.loadMoreThreshold)
    : 200
  if (positioned.value.height - scrollTop.value - viewportHeight.value <= threshold) {
    return itemCount.value
  }
  return undefined
})

watch([() => props.layout, grouped, hasRows], measureViewport, { flush: 'post' })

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
      class="mdv-list mdv-list--data mdv-virtual-list__items"
      :class="[
        'mdv-list--' + variant,
        'mdv-list--' + layout,
        {
          'mdv-list--grouped': grouped,
          'mdv-virtual-list__items--empty': !hasRows,
        },
      ]"
      role="list"
      :aria-busy="loading || undefined"
      :style="{ blockSize: positioned.height + 'px' }"
    >
      <component :is="row" v-for="row in renderRows()" :key="row?.key" />
    </ul>
    <slot v-if="!itemCount && !loading" name="empty" />
    <slot name="footer" />
  </div>
</template>
