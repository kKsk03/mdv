export type MdvAvatarShape = 'round' | 'rounded' | 'square'

/** A size preset, CSS length, or numeric pixel value. */
export type MdvAvatarSize = 's' | 'm' | 'l' | string | number

export interface MdvAvatarProps {
  src: string
  alt?: string
  size?: MdvAvatarSize
  shape?: MdvAvatarShape
  /** A CSS border radius or numeric pixel value that overrides the shape preset. */
  radius?: string | number
}
