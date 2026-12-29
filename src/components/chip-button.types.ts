import type { MdvChipAppearance, MdvChipColor, MdvChipShape } from './chip.types'

export type MdvChipButtonColor = MdvChipColor

export type MdvChipButtonAppearance = MdvChipAppearance

export type MdvChipButtonShape = MdvChipShape

/** CSS length accepted by the ChipButton sizing props. Numeric values are pixels. */
export type MdvChipButtonLength = string | number

/** Presets or a CSS length used for the visible surface height. */
export type MdvChipButtonSize = 'standard' | 'compact' | MdvChipButtonLength
