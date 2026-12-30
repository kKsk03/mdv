import { argbFromHex, Hct, hexFromArgb, TonalPalette } from '@material/material-color-utilities'
import type { CSSProperties } from 'vue'
import type { MdvButtonColor } from './button.types'

type ColorPreset = Exclude<MdvButtonColor, `#${string}`>

const presets = ['primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'info'] as const
const presetStyles = new Map<ColorPreset, Readonly<CSSProperties>>(
  presets.map((preset) => [
    preset,
    Object.freeze({
      '--mdv-button-color': `var(--mdv-sys-color-${preset})`,
      '--mdv-button-on-color': `var(--mdv-sys-color-on-${preset})`,
      '--mdv-button-container-color': `var(--mdv-sys-color-${preset}-container)`,
      '--mdv-button-on-container-color': `var(--mdv-sys-color-on-${preset}-container)`,
    }),
  ]),
)

// 只缓存局部种子色的四组角色；限制容量，避免长期编辑色号时无限增长。
const seedStyles = new Map<string, Readonly<CSSProperties>>()
const maxCachedSeeds = 64
const iconStyles = new WeakMap<Readonly<CSSProperties>, Readonly<CSSProperties>>()
const checkboxStyles = new WeakMap<Readonly<CSSProperties>, Readonly<CSSProperties>>()
const radioStyles = new WeakMap<Readonly<CSSProperties>, Readonly<CSSProperties>>()
const switchStyles = new WeakMap<Readonly<CSSProperties>, Readonly<CSSProperties>>()
const chipStyles = new WeakMap<Readonly<CSSProperties>, Readonly<CSSProperties>>()
const chipButtonStyles = new WeakMap<Readonly<CSSProperties>, Readonly<CSSProperties>>()
const choiceStyles = new WeakMap<Readonly<CSSProperties>, Readonly<CSSProperties>>()

/** Choice 变体的主题色与容器色角色，复用现有预设及种子色配对。 */
export function resolveChoiceColor(color: unknown): Readonly<CSSProperties> | undefined {
  const colors = resolveButtonColor(color)
  if (!colors) return undefined

  const cached = choiceStyles.get(colors)
  if (cached) return cached

  const style = Object.freeze({
    '--mdv-choice-color': colors['--mdv-button-color'],
    '--mdv-choice-on-color': colors['--mdv-button-on-color'],
    '--mdv-choice-container-color': colors['--mdv-button-container-color'],
    '--mdv-choice-on-container-color': colors['--mdv-button-on-container-color'],
  })
  choiceStyles.set(colors, style)
  return style
}

/** Chip 的局部色系；省略 color 时由组件保留官方的中性及 secondary 角色。 */
export function resolveChipColor(color: unknown): Readonly<CSSProperties> | undefined {
  const colors = resolveButtonColor(color)
  if (!colors) return undefined

  const cached = chipStyles.get(colors)
  if (cached) return cached

  const style = Object.freeze({
    '--mdv-chip-color': colors['--mdv-button-color'],
    '--mdv-chip-on-color': colors['--mdv-button-on-color'],
    '--mdv-chip-container-color': colors['--mdv-button-container-color'],
    '--mdv-chip-on-container-color': colors['--mdv-button-on-container-color'],
  })
  chipStyles.set(colors, style)
  return style
}

/** ChipButton shares Chip's seed-color roles while keeping its CSS variables private. */
export function resolveChipButtonColor(color: unknown): Readonly<CSSProperties> | undefined {
  const colors = resolveChipColor(color)
  if (!colors) return undefined

  const cached = chipButtonStyles.get(colors)
  if (cached) return cached

  const style = Object.freeze({
    '--mdv-chip-button-color': colors['--mdv-chip-color'],
    '--mdv-chip-button-container-color': colors['--mdv-chip-container-color'],
    '--mdv-chip-button-on-container-color': colors['--mdv-chip-on-container-color'],
  })
  chipButtonStyles.set(colors, style)
  return style
}

/** Checkbox 复用纯配色计算，仅暴露自身的强调色与图形色变量。 */
export function resolveCheckboxColor(color: unknown): Readonly<CSSProperties> | undefined {
  const colors = resolveButtonColor(color)
  if (!colors) return undefined

  const cached = checkboxStyles.get(colors)
  if (cached) return cached

  const style = Object.freeze({
    '--mdv-checkbox-color': colors['--mdv-button-color'],
    '--mdv-checkbox-on-color': colors['--mdv-button-on-color'],
  })
  checkboxStyles.set(colors, style)
  return style
}

/** Radio 复用纯配色计算，仅暴露自身的强调色变量。 */
export function resolveRadioColor(color: unknown): Readonly<CSSProperties> | undefined {
  const colors = resolveButtonColor(color)
  if (!colors) return undefined

  const cached = radioStyles.get(colors)
  if (cached) return cached

  const style = Object.freeze({
    '--mdv-radio-color': colors['--mdv-button-color'],
  })
  radioStyles.set(colors, style)
  return style
}

/** Switch 复用纯配色计算，仅暴露自身的轨道、手柄与图形变量。 */
export function resolveSwitchColor(color: unknown): Readonly<CSSProperties> | undefined {
  const colors = resolveButtonColor(color)
  if (!colors) return undefined

  const cached = switchStyles.get(colors)
  if (cached) return cached

  const style = Object.freeze({
    '--mdv-switch-color': colors['--mdv-button-color'],
    '--mdv-switch-on-color': colors['--mdv-button-on-color'],
    '--mdv-switch-container-color': colors['--mdv-button-container-color'],
    '--mdv-switch-on-container-color': colors['--mdv-button-on-container-color'],
  })
  switchStyles.set(colors, style)
  return style
}

/** 两类按钮共享种子色计算和缓存，各自使用独立的局部 CSS 变量。 */
export function resolveIconButtonColor(color: unknown): Readonly<CSSProperties> | undefined {
  const colors = resolveButtonColor(color)
  if (!colors) return undefined

  const cached = iconStyles.get(colors)
  if (cached) return cached

  const style = Object.freeze({
    '--mdv-icon-button-color': colors['--mdv-button-color'],
    '--mdv-icon-button-on-color': colors['--mdv-button-on-color'],
    '--mdv-icon-button-container-color': colors['--mdv-button-container-color'],
    '--mdv-icon-button-on-container-color': colors['--mdv-button-on-container-color'],
  })
  iconStyles.set(colors, style)
  return style
}

/** 按钮内部配色；纯计算，无 DOM、主题监听或全局主题写入。 */
export function resolveButtonColor(color: unknown): Readonly<CSSProperties> | undefined {
  if (typeof color !== 'string') return undefined

  const preset = presetStyles.get(color as ColorPreset)
  if (preset) return preset
  if (!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color)) return undefined

  const seed = (
    color.length === 4
      ? `#${Array.from(color.slice(1), (channel) => channel + channel).join('')}`
      : color
  ).toLowerCase()
  const cached = seedStyles.get(seed)
  if (cached) {
    seedStyles.delete(seed)
    seedStyles.set(seed, cached)
    return cached
  }

  // 与全局 Tonal Spot／2021／标准对比度的 primary 色系一致。
  // 只用 HCT 和 TonalPalette，不生成完整 DynamicScheme 或 49 个全局角色。
  const source = Hct.fromInt(argbFromHex(seed))
  const palette = TonalPalette.fromHueAndChroma(source.hue, 36)
  const paired = (lightTone: number, darkTone: number) =>
    `light-dark(${hexFromArgb(palette.tone(lightTone))}, ${hexFromArgb(palette.tone(darkTone))})`
  const style = Object.freeze({
    '--mdv-button-color': paired(40, 80),
    '--mdv-button-on-color': paired(100, 20),
    '--mdv-button-container-color': paired(90, 30),
    '--mdv-button-on-container-color': paired(30, 90),
  })

  if (seedStyles.size >= maxCachedSeeds) {
    const oldest = seedStyles.keys().next().value
    if (oldest !== undefined) seedStyles.delete(oldest)
  }
  seedStyles.set(seed, style)
  return style
}
