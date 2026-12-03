import { getObjectsInViewport } from "./objects-in-viewport.ts"

let checked = false
let actual: number[] = []
let expected: number[] = []

export function inspect(gap: 49 | 50 | 51): void {
  if (checked) return
  const objects = [{ id: 0, screenX: 0, screenY: 0, width: 10, height: 200, zIndex: 0 }]
  for (let i = 1; i <= gap; i++) {
    objects.push({ id: i, screenX: 0, screenY: i, width: 10, height: 1, zIndex: 0 })
  }
  objects.push({ id: gap + 1, screenX: 0, screenY: 100, width: 10, height: 1, zIndex: 0 })
  actual = getObjectsInViewport({ x: 0, y: 100, width: 10, height: 1 }, objects, "column", 0).map((o) => o.id)
  expected = [0, gap + 1]
  checked = true
}

export function everyOverlappingObjectIsReturned(): boolean {
  return !checked || JSON.stringify(actual) === JSON.stringify(expected)
}
