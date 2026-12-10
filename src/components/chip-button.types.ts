import type { MdvChipColor } from './chip.types'

export type MdvChipButtonColor = MdvChipColor

/** CSS length accepted by the ChipButton sizing props. Numeric values are pixels. */
export type MdvChipButtonLength = string | number

/** Presets or a CSS length used for the visible surface height. */
export type MdvChipButtonSize = 'standard' | 'compact' | MdvChipButtonLength
