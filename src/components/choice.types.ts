import type { MdvButtonColor } from './button.types'

export type MdvChoiceValue = string | number

export type MdvChoiceModelValue = MdvChoiceValue | null

export type MdvChoiceColor = MdvButtonColor

export type MdvChoiceShape = 'square' | 'round'

export type MdvChoiceVariant = 'filled' | 'tonal' | 'outlined'

export type MdvChoiceSpacingPreset = 'compact' | 'standard' | 'comfortable'

export type MdvChoiceSpacing = MdvChoiceSpacingPreset | number | string
