<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef } from 'vue'
import refresh from '@iconify-icons/material-symbols/refresh'
import {
  MdvButton,
  MdvIcon,
  MdvIconButton,
  MdvList,
  MdvListItem,
  MdvLoadingIndicator,
  MdvVirtualList,
} from '@/index'
import type { MdvListGroup } from '@/index'

const itemHeight = 56
const groupHeaderHeight = 48
const announcements = Array.from({ length: 30 }, (_, index) => ({
  id: index + 1,
  title: `公告 ${index + 1}`,
}))
const announcementGroups: MdvListGroup<(typeof announcements)[number]>[] = [
  { key: 'pinned', label: '置顶', items: announcements.slice(0, 5) },
  { key: 'all', label: '全部', items: announcements },
]

function createRows(start: number, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const id = start + index
    return { id, title: `记录 ${id}` }
  })
}

const localItems = createRows(1, 10_000)
const localExample = useTemplateRef<HTMLElement>('localExample')
const mountedRows = ref(0)
const activatedRow = ref<number | null>(null)
let rowObserver: MutationObserver | undefined

function updateMountedRows() {
  mountedRows.value = localExample.value?.querySelectorAll('.virtual-demo-local-row').length ?? 0
}

function jumpTo(edge: 'start' | 'end') {
  const viewport = document.getElementById('virtual-demo-local-list')
  if (viewport) viewport.scrollTop = edge === 'start' ? 0 : viewport.scrollHeight
}

const pageSizes = [3, 20, 25, 12]
const pagedItems = shallowRef<ReturnType<typeof createRows>>([])
const nextPage = ref(0)
const queryKey = ref(0)
const loading = ref(false)
const failed = ref(false)
const hasMore = computed(() => nextPage.value > 0 && nextPage.value < pageSizes.length)
let failThirdPage = true
let requestTimer: ReturnType<typeof setTimeout> | undefined

function loadNextPage() {
  const page = nextPage.value
  const count = pageSizes[page]
  if (count === undefined || loading.value) return

  failed.value = false
  loading.value = true
  requestTimer = setTimeout(() => {
    requestTimer = undefined
    if (page === 2 && failThirdPage) {
      failThirdPage = false
      failed.value = true
    } else {
      const rows = createRows(pagedItems.value.length + 1, count)
      pagedItems.value = [...pagedItems.value, ...rows]
      nextPage.value++
    }
    loading.value = false
  }, 650)
}

function retryPage() {
  document.getElementById('virtual-demo-paged-list')?.focus({ preventScroll: true })
  loadNextPage()
}

function resetPaging() {
  clearTimeout(requestTimer)
  queryKey.value++
  pagedItems.value = []
  nextPage.value = 0
  loading.value = false
  failThirdPage = true
  loadNextPage()
}

onMounted(() => {
  updateMountedRows()
  if (localExample.value) {
    rowObserver = new MutationObserver(updateMountedRows)
    rowObserver.observe(localExample.value, { childList: true, subtree: true })
  }
  loadNextPage()
})

onBeforeUnmount(() => {
  rowObserver?.disconnect()
  clearTimeout(requestTimer)
})
</script>

<template>
  <div class="space-y-10">
    <section aria-labelledby="virtual-demo-grouped-title" class="space-y-4">
      <h2 id="virtual-demo-grouped-title" class="text-mdv-title-large">分组公告</h2>
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="min-w-0 space-y-2">
          <h3 id="virtual-demo-grouped-virtual-title" class="text-mdv-title-medium">虚拟列表</h3>
          <MdvVirtualList
            id="virtual-demo-grouped-list"
            aria-labelledby="virtual-demo-grouped-virtual-title"
            class="h-80 rounded-mdv-large border border-mdv-outline-variant"
            :groups="announcementGroups"
            item-key="id"
            :item-height="itemHeight"
            :group-header-height="groupHeaderHeight"
            variant="expressive"
            layout="segmented"
          >
            <template #item="{ item }">
              <MdvListItem :headline="item.title" />
            </template>
          </MdvVirtualList>
        </div>
        <div class="min-w-0 space-y-2">
          <h3 id="virtual-demo-grouped-plain-title" class="text-mdv-title-medium">普通列表</h3>
          <div
            id="virtual-demo-grouped-plain"
            role="group"
            aria-labelledby="virtual-demo-grouped-plain-title"
            tabindex="0"
            class="h-80 overflow-auto rounded-mdv-large border border-mdv-outline-variant"
          >
            <MdvList
              :groups="announcementGroups"
              item-key="id"
              variant="expressive"
              layout="segmented"
            >
              <template #item="{ item }">
                <MdvListItem :headline="item.title" />
              </template>
            </MdvList>
          </div>
        </div>
      </div>
    </section>

    <section ref="localExample" aria-labelledby="virtual-demo-local-title" class="space-y-4">
      <div>
        <h2 id="virtual-demo-local-title" class="text-mdv-title-large">一万条本地记录</h2>
        <p class="mt-1 text-mdv-body-medium text-mdv-on-surface-variant">
          拖动滚动条查看中间记录，或直接跳到首尾。可用键盘操作滚动区域和每行的按钮。
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <MdvButton variant="outlined" @click="jumpTo('start')">回到首行</MdvButton>
        <MdvButton variant="outlined" @click="jumpTo('end')">跳到末行</MdvButton>
      </div>
      <p id="virtual-demo-local-count" class="text-mdv-body-medium">
        当前挂载 {{ mountedRows }} 行，共 {{ localItems.length.toLocaleString('zh-CN') }} 行。
      </p>
      <MdvVirtualList
        id="virtual-demo-local-list"
        aria-label="本地记录"
        class="h-[min(600px,60vh)] rounded-mdv-large border border-mdv-outline-variant"
        :items="localItems"
        item-key="id"
        :item-height="itemHeight"
      >
        <template #item="{ item }">
          <MdvListItem
            class="virtual-demo-local-row"
            :headline="item.title"
            interactive
            @click="activatedRow = item.id"
          />
        </template>
      </MdvVirtualList>
      <p role="status" class="text-mdv-body-medium text-mdv-on-surface-variant">
        {{ activatedRow === null ? '尚未打开记录' : `最近打开记录 ${activatedRow}` }}
      </p>
    </section>

    <section aria-labelledby="virtual-demo-paged-title" class="space-y-4">
      <div>
        <h2 id="virtual-demo-paged-title" class="text-mdv-title-large">滚动加载下一页</h2>
        <p class="mt-1 text-mdv-body-medium text-mdv-on-surface-variant">
          第一页只有 3 条，列表会自动补载。向下滚动后，第三页首次请求会失败，可在列表尾部重试。
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <MdvButton variant="outlined" @click="resetPaging">重新演示</MdvButton>
        <p id="virtual-demo-paged-count" role="status" class="text-mdv-body-medium">
          已加载 {{ pagedItems.length }} 条
        </p>
      </div>
      <MdvVirtualList
        id="virtual-demo-paged-list"
        :key="queryKey"
        aria-label="分页记录"
        class="h-80 rounded-mdv-large border border-mdv-outline-variant"
        :items="pagedItems"
        :item-key="(item) => item.id"
        :item-height="itemHeight"
        :has-more="hasMore"
        :loading="loading"
        @load-more="loadNextPage"
      >
        <template #item="{ item }">
          <MdvListItem :headline="item.title" />
        </template>
        <template #empty>
          <p v-if="!failed" class="p-4 text-mdv-body-medium">暂无记录</p>
        </template>
        <template #footer>
          <div
            v-if="hasMore || loading || failed"
            class="flex min-h-16 items-center justify-center"
          >
            <MdvLoadingIndicator v-if="loading" :size="32" label="正在加载记录" />
            <MdvIconButton
              v-else-if="failed"
              variant="standard"
              aria-label="重试加载"
              @click="retryPage"
            >
              <MdvIcon :icon="refresh" />
            </MdvIconButton>
          </div>
        </template>
      </MdvVirtualList>
    </section>
  </div>
</template>
