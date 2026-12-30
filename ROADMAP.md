# Roadmap

Updated: 2026-12-30. Published baseline: **@mdv-ui/mdv 0.2.9**.

Material Design Vue has completed its initial component and delivery milestones. The next stage is adoption in a business application, using the published package and prioritizing fixes from reproducible integration feedback. New components and public capabilities still require an agreed scope; deferred candidates have no assigned release or deadline.

## Current status

| Milestone                        | Status                                                                                                                                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Single-package foundation        | Complete: Vue 3, TypeScript, Tailwind CSS v4, playground, library builds, declarations, and package consumption.                                                                                                                      |
| Design system                    | Accepted scope complete: light/dark/system and local themes, semantic tokens, typography, shapes, motion, local fonts, icons, and seed-based dynamic color.                                                                           |
| Component coverage               | The 0.2.9 package is the current published baseline. The working tree adds `MdvChoiceGroup` and `MdvChoice` for single-value category selection, with square/round shapes, filled (default), tonal, and outlined variants, primary/secondary/tertiary and semantic or custom seed colors, and compact, standard, comfortable, or custom spacing. All six local CI checks passed, including 1,085 unit tests. Browser review confirmed the three variants, light/dark color pairing, and disabled tonal styling. Whole-file Prettier still flags the existing Markdown formatting in `COMPONENTS.md` and `ROADMAP.md`. |
| Initial integration and delivery | Form, navigation, and nested overlay compositions; a packed-library consumer; and a Button import size comparison were accepted. See [the initial release record](./CHANGELOG.md#010) for scope and limits.                           |
| Versioned publishing             | 0.1.10 is public on [npm](https://www.npmjs.com/package/@mdv-ui/mdv) and has a [GitHub Release](https://github.com/kKsk03/mdv/releases/tag/v0.1.10). Changesets and staged npm approval remain in use.                                |
| Formal documentation             | The documentation site has updated its dependency to 0.2.9. The new Choice guide remains pending a published package release that exports the components. |

**Release verification:** [Material Design Vue CI](https://github.com/kKsk03/mdv/actions/runs/45210569243) passed type checking, unit tests, lint, formatting, library build, and declaration generation on the `v0.1.10` commit. [Finalize Release](https://github.com/kKsk03/mdv/actions/runs/45210994063) succeeded; the resulting Release contains the tagged changelog entry and version comparison. [Documentation CI](https://github.com/kKsk03/mdv-docs/actions/runs/45355948778) passed type checking, unit tests, and a production build with the published package. These checks do not establish browser, device, or assistive technology coverage for a business application.

**Upgrade consideration:** 0.1.10 removed default text and accessible names from component controls. Applications now supply the copy and names they need; native validation remains in place. See the [0.1.10 changelog entry](./CHANGELOG.md#0110) for migration guidance.

`MdvChip` and `MdvChipButton` support a round shape and tonal fills. `MdvChip` also supports static labels and short values that remain available to assistive technology and stay out of keyboard navigation. Selected tonal Filters use the stronger accent color and retain the check mark and pressed state. Filter selection uses a spring-shaped CSS transition for the check mark slot or leading icon, with the container radius controlled by `shape`.

The Chip Playground compares all five purposes across both shapes and appearances. It includes side-by-side light and dark palettes, Filter states and motion, keyboard and removal exercises, narrow and RTL layouts, and native forms. ChipButton has live appearance, size, border, and disabled controls. Chrome 159 verified these previews at desktop and 360px widths and checked focus outlines and disabled text with forced colors emulated. ChipSet now restores a Tab stop after a native fieldset is enabled again. A nested-fieldset regression test and real Tab navigation cover this behavior.

All six local CI checks passed on Node 24.23.0 and pnpm 12.14.0, including 1,062 unit tests. The built package rendered a round Chip inside a native fieldset in SSR. Chrome verified keyboard navigation in mixed sets, static text in the accessibility tree, and tonal ChipButton rendering for buttons and links. Frame sampling verified Filter overshoot on selection and deselection, quick reversal, RTL label spacing, a fixed slot width with a leading icon, and immediate updates with reduced motion enabled.

`MdvAvatar` adds reusable identity display for member lists, comments, and profile cards. It uses a native image with shape and size presets and custom dimensions. Consumers can handle image errors through the native `error` event. All six local CI checks passed, including 1,041 unit tests. An isolated Chrome check verified dimensions, circular clipping, a narrow flex layout, and the native image error event.

`MdvAvatarButton` adds a native button wrapper for avatar actions. It preserves the avatar shape and size API, keeps a 48px minimum touch target, provides a 2px default outline with configurable `borderWidth`, forwards native button attributes and events, and leaves accessible naming and image-error fallback to the application. All six local CI checks passed, including 1,045 unit tests. An isolated Chrome check verified native button semantics, touch target sizing, avatar dimensions, shapes, decorative image alternatives, and disabled behavior.

The page, App Bar, Drawer, and Rail surface update passed all six local CI checks, including 1,045 unit tests. An isolated Chrome check verified initial and scrolled App Bar colors, standard and modal navigation panels, transparent variants, and local and custom palettes. Verify the released package in the documentation site after switching its page wrapper to `surface`.

The optional App Bar Scaffold `embeddedDrawer` layout passed all six local CI checks, including 1,046 unit tests. Chrome verified the playground at 1440px, 768px, and 767px, covering corners and insets, independent scrolling, the App Bar menu, and default and seed-based palettes. Frame sampling verified stationary Drawer content while the page reveals and covers it, with and without an adjacent standard Rail, in LTR and RTL, and during rapid reversal. Chrome also verified reduced motion and the standard sliding behavior below 768px, with the option disabled, and for the Modal Drawer. The Drawer-only composition settles at an 8px start inset, and the Rail composition settles flush against the Rail. Verify the released option in a responsive consuming application.

The Scaffold exposes `embeddedDrawerMarginBlock`, `embeddedDrawerMarginInline`, and `embeddedDrawerRadius` for the embedded page. All six local CI checks passed, including 1,047 tests. Chrome verified custom dimensions of 12px, 20px, and 28px, all three values set to zero, the closing transition from a 20px Drawer track to a 20px page inset, and a page flush against the Rail after closing. The playground follows the three viewport tiers from the [m3ui documentation shell](https://github.com/m3ui-vue/m3ui-vue-docs/blob/main/src/components/layout/AppShell.vue): a docked Drawer and Rail from 1200px, a Rail from 600px to below 1200px, and an App Bar menu below 600px. The menu opens a Modal Drawer below 1200px. Chrome verified the playground across both thresholds.

Scrollbar width, color, and thumb and track styling follow the browser or application CSS. Tabs hide their scrollbar, and Drawer and Rail reserve a stable gutter. All six local CI checks passed, including 1,047 unit tests. Compiling the public theme and component styles with Tailwind confirmed that the only scrollbar-specific rules are the Tabs hiding rules and the two navigation gutters. Browser rendering remains unverified.

`MdvVirtualList` renders large lists of fixed-height items with an item slot that can render `MdvListItem`. It can notify the application when scrolling approaches the end of the loaded rows. The application owns page requests, cursor state, and retry controls. The initial release covers ordinary list content, links, and buttons.

All six local CI checks passed, including 1,051 unit tests, on Node 24.23.0 and pnpm 12.14.0. In Chrome, the Playground displayed 10,000 rows with up to 22 mounted during the tested scroll sequence. It preserved row focus, supported keyboard scrolling and activation, and verified short-page loading, retry, scroll position during append, and stopping on the final page. A separate Vue application passed type checking and rendered the component in Chrome using staged package exports and CSS. Packed installation, real touch, and screen-reader behavior remain open.

`MdvList` and `MdvVirtualList` share the `MdvListGroup<T>` data model and item slot. Virtual lists support separately sized group headers and use the ordinary list variants and layouts. The Playground compares the two components with 5 pinned and 30 total announcements. Scope for individual item heights and virtualized listbox selection remains deferred.

All six local CI checks passed, including 1,055 unit tests, on Node 24.23.0 and pnpm 12.14.0. An isolated Chrome check using the library build verified matching row offsets, colors, and corners in light and dark themes, a 2,144 px content height, full visibility of the final item, focus after group reorder, and group labels in the accessibility tree. Screen-reader speech and the EvolveNET Hub integration remain open.

List subheaders use the theme's primary color to distinguish group labels from item text. All six local CI checks passed after this change, and a Chrome CSS fixture verified the default light and dark colors and scoped palette overrides in both list layouts. The tested colors met a 4.5:1 contrast ratio on the default surface in each mode.

## Next work

### Application adoption and feedback

- [ ] Pin the published package in the new application and verify one critical workflow in its production build. Cover navigation, form submission and reset, and overlay composition as applicable. Check caller-supplied text and accessible names, native validation, keyboard focus, and narrow layouts in the application's target browsers.
- [ ] Recheck [reported integration issues](https://github.com/kKsk03/mdv-docs/blob/main/ROADMAP.md#open-mdv-integration-feedback) against the installed package: navigation callbacks firing on disabled `MdvNavigationBarItem` links with a custom `RouterLink`, lingering `MdvRadioGroup` error states after a valid selection, and dropped `MdvRadioGroup` root `class` attributes. Recheck the [reported Date Range Picker clipping](https://github.com/kKsk03/mdv-docs/blob/bb13bd9d68df7c232b2f5d3469d9d1a5e6e4ee55/ROADMAP.md#L156) at narrow widths.
- [ ] Prioritize defects that block business flows or impair accessibility. Record reproducible steps and the affected package and browser versions, agree on API and release impact, add regression coverage for library fixes, and verify the released version in the consuming application. Use concrete application needs to prioritize new component proposals.

### Validation follow-up

Earlier evidence includes selected SSR and hydration tests, first-release package consumption in Chrome on Windows, and isolated Chrome fixtures for Menu geometry and Drawer/Rail scrollbar gutters. Further browser and application checks remain open:

- [ ] Verify Menu, Select, and Autocomplete state surfaces in the playground and a consuming app, including Expressive and Baseline variants, groups and corners, loading before results, keyboard focus, ripple alignment, light/dark/local themes, forced colors, and reduced motion.
- [ ] Recheck inline Button wrapping, interaction states, adjacent touch targets, and forced colors. Verify stable Drawer and Rail widths with classic and overlay scrollbars, keyboard scrolling, and standard and modal layouts.
- [ ] Capture frames for [Chromium visited-link painting](https://issues.chromium.org/issues/569257985) during palette and light/dark changes. Check Button links, active Drawer rows, and documentation outline links, including with reduced motion. Verify Drawer and App Bar background synchronization through rapid theme reversals.
- [ ] Record a target browser and device matrix before expanding compatibility claims. Check real touch and screen-reader behavior, especially pickers, Carousel, comboboxes, navigation, and nested overlays. In composed overlays, verify focus restoration, topmost Escape handling, theme inheritance, scroll locking, positioning under scrolling, resizing, zoom and RTL, and cleanup.
- [ ] Extend SSR and hydration validation as applications require it, including stable IDs, request isolation, focus, and edits made before hydration. Measure the consuming build when investigating size, separating JavaScript, full CSS, fonts, and dynamic color.
- [ ] Verify `MdvAvatar` in a consuming application after release and update the documentation site's Material Design Vue dependency to a published version that exports it.
- [ ] Verify `MdvAvatarButton` in a consuming application after release, including menu composition, disabled behavior, keyboard focus, touch target sizing, and image-error handling.
- [ ] Verify the round, tonal, and static Chip options in an application using the released package. Check real touch, screen-reader behavior, and forced colors, including ChipButton with and without its border.

### Documentation follow-up

- [ ] Extend the bilingual `MdvList` and `MdvVirtualList` guides with grouped data APIs and live examples after the documentation site upgrades to the package release that includes grouping.

- [ ] Add the three embedded Scaffold dimension props to the bilingual documentation API and live example once the site uses a published version that includes them.

- [ ] Complete the [remaining guides](https://github.com/kKsk03/mdv-docs/blob/main/ROADMAP.md#guide-coverage-beyond-component-batches) for styling and scoped themes, dynamic color, and application integration (forms, accessibility, keyboard and IME behavior, overlays, routing, SSR, and bundle size).
- [ ] Define which library releases the documentation describes. The live landing page already shows its installed package version; long-term version policy remains open.
- [ ] Keep [COMPONENTS.md](./COMPONENTS.md) as a maintained API and usage reference until the published site covers its content. Revisit incoming links and the npm file list only after that coverage is in place.

## Deferred candidates

These items require a concrete use case and a separate scope decision. They are not unfinished requirements of the initial release.

| Candidate                                | Decision needed before implementation                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Form helpers                             | Layout and field association versus validation orchestration; integration with existing validation libraries. |
| Table / DataTable                        | Display, sorting, filtering, selection, and whether virtualization is justified.                              |
| Upload                                   | Ownership of file selection, drag-and-drop, transfer, progress, and errors.                                   |
| Pagination                               | Page-state and navigation semantics for the consuming application.                                            |
| Skeleton, Empty State                    | Repeated application needs and the required visual/semantic scope.                                            |
| Theme persistence and SSR initialization | Storage ownership, app/request isolation, server initialization, and avoiding a theme flash.                  |
| Shared interaction infrastructure        | Actual repeated behavior that benefits from extraction; preserve current semantics and regression coverage.   |

Maps, charts, rich-text/code editors, diagrams, Gantt views, and PDF viewers remain outside the planned core library. Heavy capabilities need an explicit dependency and entry-point assessment.

## Decisions to preserve

### Package and styling

- Keep one package, one root manifest, and one lockfile. `src/` contains the library and `playground/` supports development; neither is a nested project. Formal documentation belongs in a separate repository.
- Use the `Mdv` prefix for public components and export public components/types through `src/index.ts`. Basic usage requires explicit imports, without a mandatory global plugin or Vue Router dependency.
- Consumers compile Tailwind CSS v4. Preserve the order `tailwindcss`, `@mdv-ui/mdv/theme`, then `@mdv-ui/mdv/styles`; the theme entry supplies package-source scanning. The JavaScript entry does not import CSS.
- Ship ESM and declarations, with separate theme, component CSS, and dynamic-color entry points. Published component sources support Tailwind scanning. JavaScript tree-shaking does not imply component-level CSS splitting.
- Treat `package.json`, the lockfile, and CI configuration as the source of truth for current dependencies and toolchain versions. Follow the setup in [MAINTENANCE.md](./MAINTENANCE.md#environment-and-setup).

### Design system and dependencies

- Follow the relevant official Material Design specification for each component. Record classic/Expressive choices individually. m3ui-vue is a reference implementation; preserve attribution for adapted code and algorithms in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
- Keep system tokens under `--mdv-sys-*` with centralized Tailwind mappings. Use `data-mdv-theme="light"`, `"dark"`, or `"system"` on the document or a local container. Success, warning, and info colors are Material Design Vue extensions.
- Register semantic color tokens as interpolable colors and transition them for 250ms when a theme changes; reduced-motion settings use the existing near-zero duration tokens.
- Dynamic color uses Material Color Utilities with Tonal Spot, the `2021` specification, the `phone` platform, and standard contrast. The global API remains under `@mdv-ui/mdv/dynamic-color`; it accepts `#RRGGBB` seeds and supports scoped application and cleanup. Generated colors need not equal the seed or the fixed default palette.
- Load Roboto 400/500 locally through the theme entry, with system CJK fallbacks. `MdvIcon` uses local Iconify data and offline SVG rendering; consumers select their icon data. Do not add a mandatory remote font/icon service or bundle a full CJK font or icon collection.
- Add shared helpers and dependencies for demonstrated needs. Existing Floating UI positioning and overlay lifecycle conventions should be reviewed before introducing another mechanism. Preserve local theme inheritance, focus ownership, and resource cleanup.

### Component contracts

- End-user copy belongs to the consuming application. Built-in controls accept optional text and accessible names. Omitting copy leaves the corresponding text or name empty. Consumers can bind localized strings directly. Date and time `locale` controls regional formatting only. Browsers provide native validation messages, and applications supply custom validation copy. Custom constraints remain effective when copy is absent.
- Prefer native semantics and correct native attribute/form forwarding. Controlled models reflect accepted parent values; keep requests, commits, cancellation, and open-state changes distinct.
- Include keyboard, accessible names, appropriate ARIA, Chinese IME behavior, and focus handling in the agreed contract. Keep imports and initial rendering safe for SSR, and avoid mutable state shared between requests.
- Validate applicable light/dark/local themes, constrained layouts, long content, reduced motion, and lifecycle cleanup. Use meaningful behavior tests and real-browser checks for layout, gestures, scrolling, and motion.
- Keep the default App Bar Scaffold content background consumer-owned. The optional `embeddedDrawer` desktop layout applies `surface` to the rounded page panel and `surface-container` to the shared wrapper when a Standard Drawer is its preceding sibling. The App Bar uses `surface` throughout scrolling and supports an explicit transparent scroll mode. Drawer and Rail panels use `surface-container`. The built-in dark palette uses `#141314` for `surface` and `#211F21` for `surface-container`, following the page and navigation surfaces of the [Material Design site](https://m3.material.io/).
- Select and Autocomplete use their own listbox, not Menu; keep full hit targets for inset Expressive state surfaces and preserve full-row Baseline states.
- Preserve intentional scope boundaries: classic Segmented Button/Navigation Drawer, action-only ordinary Button, Modal/Fullscreen date ranges, and Carousel without autoplay or infinite looping. Select is single-choice; Autocomplete permits free text and delegates remote requests to the application. Discuss any expansion before changing these contracts.
- Keep `MdvChipButton` as an independent action for compact spaces such as toolbar, dialog, and table-row actions. `size` accepts `standard`, `compact`, or a CSS length / numeric pixel value for the visible surface. `labelSize` and `paddingInline` allow independent label and inline-padding control. `border` defaults to `true` and can hide the outline while preserving the keyboard focus ring. The component preserves a 48px interaction target, supports native button/link behavior, and does not join ChipSet selection or removal. Its styles remain independent from `MdvChip`.
- Keep Chip purpose, shape, and fill independent. Static Chips render text in a span and skip ChipSet navigation. Tonal fills use the selected theme or seed color and can be combined with elevation where the variant supports it.
- `MdvChoiceGroup` / `MdvChoice` provide single selection, square or round shapes, `filled` (default), `tonal`, and `outlined` variants, `color` palettes for primary, secondary, tertiary, semantic, and custom seed colors, and preset or custom spacing. Category data behavior remains the consuming application's responsibility.

## Releases and maintenance

The public package is `@mdv-ui/mdv`, under the MIT license. Follow [MAINTENANCE.md](./MAINTENANCE.md#releasing-a-version) for development checks, actual tarball consumption, Changesets, staging, npm approval, verification, and Finalize Release.

CI runs on branch pushes and manual dispatches; Release retains the full checks on `main`. Fork PR validation remains a maintainer responsibility. Finalize Release uses the matching tag's changelog and does not overwrite existing Releases or retry automatically.

Follow the [documentation language policy](./AGENTS.md#language-and-encoding), and write changeset summaries and [CHANGELOG.md](./CHANGELOG.md) entries in English. Keep released behavior in the changelog and planned work here. A release target is agreed before choosing a changeset level; version updates are generated by the release PR. A 1.0 milestone will be scoped separately.

Review dependency upgrades, Material specification changes, and recurring integration issues as maintenance work. Include migration instructions for breaking public changes and update third-party notices when needed.

## Keeping this roadmap current

Before development, read **Current status**, **Next work**, and the relevant retained decisions. Agree on a concrete task, its acceptance criteria, and any public API changes before implementation.

After a task, update its status, actual validation evidence, unresolved limits, and the next priority. Preserve accepted results without marking unperformed checks as passed. Keep this file concise: detailed implementation history belongs in commits and pull requests, usage in `COMPONENTS.md`, release history in `CHANGELOG.md`, and operational steps in `MAINTENANCE.md`.
