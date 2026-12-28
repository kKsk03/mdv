---
'@mdv-ui/mdv': patch
---

Add `embeddedDrawerMarginBlock`, `embeddedDrawerMarginInline`, and`embeddedDrawerRadius` to `MdvAppBarScaffold` to customize the embedded pagepanel. The props accept CSS strings or numbers in pixels, including `0`.Margins default to `8px`, and the radius defaults to the extra-large shapetoken. The configured inline inset is preserved as the drawer closes whenno adjacent standard navigation rail is visible.
