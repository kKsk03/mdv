import { Comment, cloneVNode, h, mergeProps } from 'vue'
import type { VNode, VNodeProps } from 'vue'
import MdvListSubheader from './MdvListSubheader.vue'
import type { MdvListGroup, MdvListItemKey, MdvListValue } from './list.types'

type ListHeaderRow = { kind: 'header'; key: string; label: string }

type ListItemRow<T> = {
  kind: 'item'
  key: MdvListValue
  item: T
  index: number
  first: boolean
  last: boolean
}

export type ListRow<T> = ListHeaderRow | ListItemRow<T>

export function createListRows<T>(
  items: readonly T[] | undefined,
  groups: readonly MdvListGroup<T>[] | undefined,
  itemKey: MdvListItemKey<T>,
) {
  const rows: ListRow<T>[] = []
  const itemKeys: MdvListValue[] = []

  function append(entries: readonly T[], group?: MdvListGroup<T>) {
    entries.forEach((item, position) => {
      const key = typeof itemKey === 'function' ? itemKey(item) : (item[itemKey] as MdvListValue)
      // 保留键的类型和边界，避免数字、字符串及包含分隔符的键互相冲突。
      const rowKey = group
        ? JSON.stringify(['item', typeof group.key, String(group.key), typeof key, String(key)])
        : key
      rows.push({
        kind: 'item',
        key: rowKey,
        item,
        index: itemKeys.length,
        first: position === 0,
        last: position === entries.length - 1,
      })
      itemKeys.push(rowKey)
    })
  }

  if (groups) {
    for (const group of groups) {
      if (!group.items.length) continue
      rows.push({
        kind: 'header',
        key: JSON.stringify(['header', typeof group.key, String(group.key)]),
        label: group.label,
      })
      append(group.items, group)
    }
  } else if (items) {
    append(items)
  }

  return { rows, itemKeys }
}

export function renderListRow<T>(
  row: ListRow<T>,
  itemSlot: ((props: { item: T; index: number }) => VNode[]) | undefined,
  attrs?: VNodeProps & Record<string, unknown>,
) {
  if (row.kind === 'header') {
    return h(MdvListSubheader, { ...attrs, key: row.key }, () => row.label)
  }
  const child = itemSlot?.({ item: row.item, index: row.index }).find(
    (node) => node.type !== Comment,
  )
  if (!child) return

  return cloneVNode(
    child,
    mergeProps(attrs ?? {}, {
      key: row.key,
      class: {
        'mdv-list-item--first': row.first,
        'mdv-list-item--last': row.last,
      },
    }),
  )
}
