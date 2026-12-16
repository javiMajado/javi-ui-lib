/** True si el slot del evento `slotchange` tiene algo más que espacios en blanco. */
export function hasContent(e: Event): boolean {
  return (e.target as HTMLSlotElement)
    .assignedNodes({ flatten: true })
    .some((n) => n.nodeType === Node.ELEMENT_NODE || Boolean(n.textContent?.trim()));
}
