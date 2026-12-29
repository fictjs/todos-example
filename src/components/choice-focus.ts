// Radix menus otherwise focus the first item again on the next timer tick.
// Own the initial focus so an immediate arrow key or a restored value wins.
export function focusChoice(event: Event) {
  const panel = event.currentTarget as HTMLElement
  const current = panel.querySelector<HTMLElement>(
    '[role="option"][aria-selected="true"],[role="menuitemradio"][aria-checked="true"]',
  )
  const target = current ?? panel.querySelector<HTMLElement>('[role="option"], [role^="menuitem"]')
  if (!target) return
  event.preventDefault()
  // A portal can mount just before its host is attached to the document.
  queueMicrotask(() => {
    if (!target.isConnected) return
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'center' })
  })
}
