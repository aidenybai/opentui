import type { ViewportBounds } from "../types.js"

interface ViewportObject {
  screenX: number
  screenY: number
  width: number
  height: number
  zIndex: number
}

/**
 * Returns objects that overlap with the viewport bounds.
 *
 * @param viewport - The viewport bounds to check against
 * @param objects - Array of objects MUST be sorted by screen position (screenY for column, screenX for row direction)
 * @param direction - Primary scroll direction: "column" (vertical) or "row" (horizontal)
 * @param padding - Extra padding around viewport to include nearby objects
 * @param minTriggerSize - Minimum array size to filter viewport overlaps
 * @returns Array of visible objects sorted by zIndex
 *
 * @remarks
 * Objects must be pre-sorted by their start screen position (screenY for column direction, screenX for row direction).
 * Unsorted input will produce incorrect results.
 */
export function getObjectsInViewport<T extends ViewportObject>(
  viewport: ViewportBounds,
  objects: T[],
  direction: "row" | "column" = "column",
  padding: number = 10,
  minTriggerSize: number = 16,
): T[] {
  if (viewport.width <= 0 || viewport.height <= 0) {
    return []
  }

  if (objects.length === 0) {
    return []
  }

  if (objects.length < minTriggerSize) {
    return objects
  }

  const viewportTop = viewport.y - padding
  const viewportBottom = viewport.y + viewport.height + padding
  const viewportLeft = viewport.x - padding
  const viewportRight = viewport.x + viewport.width + padding

  const isRow = direction === "row"

  const children = objects
  const totalChildren = children.length
  if (totalChildren === 0) return []

  const vpStart = isRow ? viewportLeft : viewportTop
  const vpEnd = isRow ? viewportRight : viewportBottom

  const visibleChildren: T[] = []

  // Sorted starts cannot rule out an earlier object whose end overlaps the viewport.
  // Collect candidates that also overlap on the cross axis
  for (let i = 0; i < totalChildren; i++) {
    const child = children[i]
    const start = isRow ? child.screenX : child.screenY
    const end = isRow ? child.screenX + child.width : child.screenY + child.height

    // Check primary axis overlap (optimization: skip objects that don't overlap)
    if (end <= vpStart) continue
    if (start >= vpEnd) break

    // Check cross-axis overlap
    if (isRow) {
      const childBottom = child.screenY + child.height
      if (childBottom < viewportTop) continue
      const childTop = child.screenY
      if (childTop > viewportBottom) continue
    } else {
      const childRight = child.screenX + child.width
      if (childRight < viewportLeft) continue
      const childLeft = child.screenX
      if (childLeft > viewportRight) continue
    }

    visibleChildren.push(child)
  }

  // Sort by zIndex
  if (visibleChildren.length > 1) {
    visibleChildren.sort((a, b) => (a.zIndex > b.zIndex ? 1 : a.zIndex < b.zIndex ? -1 : 0))
  }

  return visibleChildren
}
