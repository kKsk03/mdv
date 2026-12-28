import { defineComponent, h, provide } from 'vue'
import type { InjectionKey, PropType } from 'vue'

export interface AppBarScaffoldContext {
  scrollTarget(): HTMLElement | null
  update(owner: HTMLElement, expanded: number, collapse: number, hidden: number): void
  remove(owner: HTMLElement): void
}

export const appBarScaffoldKey: InjectionKey<AppBarScaffoldContext> = Symbol('mdv-app-bar-scaffold')

/** 只向 appbar 插槽提供滚动目标，正文里的独立应用栏不继承它。 */
export const AppBarScaffoldHeader = defineComponent({
  name: 'MdvAppBarScaffoldHeader',
  props: {
    context: { type: Object as PropType<AppBarScaffoldContext>, required: true },
  },
  setup(props, { slots }) {
    provide(appBarScaffoldKey, props.context)
    return () => h('div', { class: 'mdv-app-bar-scaffold__appbar' }, slots.default?.())
  },
})

/** 同步相邻标准抽屉的应用栏补色和嵌入布局留白。 */
export function createAppBarDrawerLayout(element: () => HTMLElement | null) {
  let active = false
  let owner: HTMLElement | null = null
  let height = 0
  let inlineMargin: string | undefined
  let drawer: HTMLElement | null = null
  let observer: MutationObserver | undefined
  let media: MediaQueryList | undefined
  let ancestors: HTMLElement[] = []
  let frame: number | undefined
  let frameView: Window | undefined

  function cancelFrame() {
    if (frame !== undefined) frameView?.cancelAnimationFrame(frame)
    frame = undefined
    frameView = undefined
  }

  function clearBackground() {
    cancelFrame()
    drawer?.style.removeProperty('--mdv-drawer-app-bar-background')
    drawer?.style.removeProperty('--mdv-drawer-app-bar-height')
  }

  function clear() {
    clearBackground()
    drawer?.style.removeProperty('--mdv-drawer-scaffold-margin-start')
    drawer = null
  }

  function paint() {
    if (!active) return
    const previous = element()?.previousElementSibling
    const next = previous?.classList.contains('mdv-navigation-drawer')
      ? (previous as HTMLElement)
      : null
    if (next !== drawer) {
      clear()
      drawer = next
    }
    if (!drawer) return

    // 收起动画期间由抽屉占位，完毕后由页面 margin 接替同一段留白。
    const insetProperty = '--mdv-drawer-scaffold-margin-start'
    if (drawer.style.getPropertyValue(insetProperty) !== (inlineMargin ?? '')) {
      if (inlineMargin === undefined) drawer.style.removeProperty(insetProperty)
      else drawer.style.setProperty(insetProperty, inlineMargin)
    }

    const surface = owner?.querySelector<HTMLElement>(':scope > .mdv-app-bar__surface')
    const view = owner?.ownerDocument.defaultView
    if (!surface || !view) {
      clearBackground()
      return
    }
    const values = {
      '--mdv-drawer-app-bar-background': view.getComputedStyle(surface).backgroundColor,
      '--mdv-drawer-app-bar-height': `${height}px`,
    }
    for (const [name, value] of Object.entries(values)) {
      if (drawer.style.getPropertyValue(name) !== value) drawer.style.setProperty(name, value)
    }
    // 主题令牌在祖先上过渡，单次采样只会留下旧色或中间色；逐帧跟随实际颜色直至结束。
    const transitioning = [surface, ...ancestors].some((node) =>
      node.getAnimations?.().some((animation) => {
        if (animation.playState !== 'running' && !animation.pending) return false
        if (!('transitionProperty' in animation)) return false
        const property = (animation as CSSTransition).transitionProperty
        return property === 'background-color' || property.startsWith('--mdv-sys-color-')
      }),
    )
    if (transitioning && frame === undefined && typeof view.requestAnimationFrame === 'function') {
      frameView = view
      frame = view.requestAnimationFrame(() => {
        frame = undefined
        frameView = undefined
        paint()
      })
    } else if (!transitioning) cancelFrame()
  }

  function observe() {
    if (!observer) return
    const next: HTMLElement[] = []
    for (let node = owner ?? element(); node; node = node.parentElement) next.push(node)
    if (next.length === ancestors.length && next.every((node, index) => node === ancestors[index]))
      return
    observer.disconnect()
    ancestors = next
    for (const node of ancestors) {
      observer.observe(node, {
        attributes: true,
        attributeFilter: ['class', 'style', 'dir', 'data-mdv-theme', 'data-mdv-color-scheme'],
        childList: node === element()?.parentElement,
      })
    }
  }

  function sync(source: HTMLElement | null, visible: number, margin?: string) {
    owner = source
    height = visible
    inlineMargin = margin
    if (!active) return
    observe()
    paint()
  }

  function start() {
    const view = element()?.ownerDocument.defaultView
    if (active || !view) return
    active = true
    if (typeof view.MutationObserver === 'function') {
      observer = new view.MutationObserver(() => {
        observe()
        paint()
      })
    }
    // 颜色使用应用栏实际计算结果，不重写一套配色算法；主题变化也需更新圆角后的背景。
    media = view.matchMedia?.('(prefers-color-scheme: dark)')
    media?.addEventListener('change', paint)
    observe()
    paint()
  }

  function stop() {
    active = false
    observer?.disconnect()
    observer = undefined
    ancestors = []
    media?.removeEventListener('change', paint)
    media = undefined
    clear()
  }

  return { sync, start, stop }
}
