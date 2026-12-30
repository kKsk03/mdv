# Changelog

## 0.2.10

### Patch Changes

- e3b1760: Add MdvChoice and MdvChoiceGroup with filled, tonal, and outlined variants, configurable colors, and adjustable spacing. Remove link support from MdvButton.

## 0.2.9

### Patch Changes

- 0552259: Add independent round shapes and tonal fills to MdvChip and MdvChipButton, introduce static Chips, animate Filter selection and deselection with a spring, and restore ChipSet keyboard navigation when a native fieldset is re-enabled.

## 0.2.8

### Patch Changes

- c3e2358: Add a shared `groups` API to `MdvList` and `MdvVirtualList`. Virtual lists support configurable group header heights and expressive segmented layouts that preserve each group's corner shapes while scrolling. Group headings use the active theme's primary color.

## 0.2.7

### Patch Changes

- d2acfc7: Add `MdvVirtualList` for large, fixed-height lists. It renders the visible rows plus a small buffer and keeps focused rows mounted while scrolling. Optional `load-more` events support incremental loading, and the `footer` slot lets applications customize loading indicators and retry controls.

## 0.2.6

### Patch Changes

- 9815508: Remove component-level overrides for scrollbar width, color, thumb, and track so applications can control scrollbar appearance.

## 0.2.5

### Patch Changes

- 64f6fb8: Add `embeddedDrawerMarginBlock`, `embeddedDrawerMarginInline`, and`embeddedDrawerRadius` to `MdvAppBarScaffold` to customize the embedded pagepanel. The props accept CSS strings or numbers in pixels, including `0`.Margins default to `8px`, and the radius defaults to the extra-large shapetoken. The configured inline inset is preserved as the drawer closes whenno adjacent standard navigation rail is visible.

## 0.2.4

### Patch Changes

- 3b3851a: Add the opt-in `embeddedDrawer` prop to `MdvAppBarScaffold`. At viewport widths of 768px and above, it pairs the scaffold with an adjacent standard `MdvNavigationDrawer` and gives the main content a rounded surface.

## 0.2.3

### Patch Changes

- 43664f6: Add MdvAvatar and MdvAvatarButton with configurable shapes, sizes, radii, 48px interaction targets, ripple feedback, and customizable avatar-button border widths.

## 0.2.2

### Patch Changes

- 4681dc0: Fix swipe-to-close in modal navigation drawers when pointer capture transfers from a child element to the drawer panel.

## 0.2.1

### Patch Changes

- 0e69fa0: Remove required asterisks from text field labels while preserving native validation.

## 0.2.0

### Minor Changes

- 3bb278f: Add a standalone MdvChipButton with preset and custom sizing and an optional border for space-constrained actions.

### Patch Changes

- 3bb278f: Add `MdvChipButton`, a standalone Material 3 Assist-style component for compact actions and links. It supports preset and custom surface heights, adjustable label size and inline padding, and an optional outline that is visible by default.

## 0.1.10

### Patch Changes

- 353f903: Remove built-in text and accessible names from component controls. Applications can supply their own validation messages, action labels, loading and empty-state text, and accessible names through optional props, slots, and ARIA attributes.

  To preserve the previous text and names when upgrading, supply the corresponding values, such as `labels`, `errorText`, `clearLabel`, `loadingText`, or `noOptionsText`. Form validation still applies when custom copy is omitted. Browsers provide native validation messages, and the date and time pickers' `locale` prop controls regional formatting.

## 0.1.9

### Patch Changes

- d6b0b99: Align Select and Autocomplete option surfaces, selected corners, and ripples with the updated Menu spacing.

## 0.1.8

### Patch Changes

- 01f96e6: Fix Navigation Drawer link foreground painting during theme color transitions.

## 0.1.7

### Patch Changes

- 2390ef3: Align Expressive menu state surfaces and edge corners with Material guidance. Preserve full-size hit targets, keep Baseline styling unchanged, and align ripple feedback with the inset surface.

## 0.1.6

### Patch Changes

- b0ecebe: Keep Button link text, backgrounds, borders, and focus rings in sync with the theme during palette and light/dark transitions in affected Chromium versions. Native link behavior and theme animation remain unchanged.
- b0ecebe: Keep Button link text, backgrounds, borders, and focus rings in sync with the theme during palette and light/dark transitions in affected Chromium versions. Native link behavior and theme animation remain unchanged.

## 0.1.5

### Patch Changes

- db6dd11: Fix the `link` Button variant for inline text composition. It now uses an underline by default, inherits surrounding typography, removes button spacing and minimum dimensions, preserves compact touch targets, keeps disabled links transparent, and uses the system link color in forced-color mode.

## 0.1.4

### Patch Changes

- efd6466: Fix mismatched colors behind `MdvNavigationDrawer` corners when composed with `MdvAppBarScaffold`. Keep the background synchronized with the adjacent App Bar throughout theme transitions, including rapid theme changes.

## 0.1.3

### Patch Changes

- 8c9b133: Fix selected menu-item corner consistency and smoothly transition semantic colors when the theme changes.

## 0.1.2

### Patch Changes

- bd500e7: Add Select and Autocomplete components with Expressive and Baseline dropdown styles.

## 0.1.1

### Patch Changes

- 50eb5a0: Fix event timing in Chip, IconButton, and Button tests to prevent intermittent CI failures when Vue skips callbacks for events dispatched in the same millisecond as mounting. Add coverage for removal, event forwarding, and cancellation under that timing condition.

## 0.1.0

Release date: 2026-11-15.

### Features

- Material Design Vue (MDV): a Material Design 3 component library for Vue 3, TypeScript, and Tailwind CSS v4, published as `@mdv-ui/mdv` under the MIT license. The initial release was previously published as `@kksk03/mdv`.
- The agreed scope across 36 official component families, including buttons, forms, lists and cards, navigation, overlays, date and time pickers, Carousel, and Loading Indicator. See [COMPONENTS.md](./COMPONENTS.md) for supported variants and limitations.
- Light, dark, and system modes; local themes; semantic colors; typography; shapes; shadows; and reduced-motion support.
- Local Roboto fonts, SVG icon rendering, and a separate `@mdv-ui/mdv/dynamic-color` entry point.
- Composition examples for navigation, native form submission and reset, nested menus, date panels, dialogs, and local notifications.
- ESM, type declarations, and separate theme and component CSS entry points. Consumers generate utility classes with Tailwind.

### Scope and limitations

- The ordinary Button supports actions; a standalone toggle variant is not provided. Icon Button and Button Group have their own selection semantics.
- Segmented Button and Navigation Drawer retain their classic M3 forms. Expressive applications can use Connected Button Group and Expanded Navigation Rail.
- Date ranges use Modal or Fullscreen layouts; time selection uses Modal.
- Project checks, composition acceptance, and consumption of the packed library in a separate application were confirmed, including types, production builds, Node imports, representative SSR, dynamic color, and a production preview in Chrome on Windows. The browser version was not recorded; this does not establish hydration coverage for every component or acceptance across browsers.
- The Button import comparison passed: production application JavaScript decreased from 650413 to 92034 bytes, and gzip size from 189891 to 36671 bytes. The sampled Date Picker, Time Picker, Carousel, and Loading Indicator markers were removed. These figures include Vue, demo code, and dependencies. Both entry points used the full CSS at 332891 bytes, or 53941 bytes gzipped; CSS is not split by component.

### Future releases

Fixes and compatibility improvements are planned for 0.1.x, with new capabilities planned for later minor releases. Breaking public API changes will include migration instructions. The package has moved from `@kksk03/mdv` to `@mdv-ui/mdv`; the previous package remains for migration guidance.
