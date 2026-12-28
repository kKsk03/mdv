---
'@mdv-ui/mdv': patch
---

Add `MdvVirtualList` for large, fixed-height lists. It renders the visible rows plus a small buffer and keeps focused rows mounted while scrolling. Optional `load-more` events support incremental loading, and the `footer` slot lets applications customize loading indicators and retry controls.
