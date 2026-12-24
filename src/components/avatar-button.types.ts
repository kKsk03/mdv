import type { MdvButtonType } from './button.types'
import type { MdvAvatarShape, MdvAvatarSize } from './avatar.types'

export type MdvAvatarButtonShape = MdvAvatarShape

export type MdvAvatarButtonSize = MdvAvatarSize

export interface MdvAvatarButtonProps {
  src: string
  size?: MdvAvatarButtonSize
  shape?: MdvAvatarButtonShape
  /** A CSS border radius or numeric pixel value that overrides the shape preset. */
  radius?: string | number
  /** A CSS border width or numeric pixel value for the avatar outline. */
  borderWidth?: string | number
  /** Native button type. Defaults to button to avoid accidental form submission. */
  type?: MdvButtonType
  disabled?: boolean
}
