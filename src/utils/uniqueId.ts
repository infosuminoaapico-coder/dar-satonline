let idCounter = 0;

/**
 * Generates a collision-free unique identifier even when multiple events
 * are created within the exact same millisecond.
 */
export function createUniqueId(prefix = 'id'): string {
  idCounter = (idCounter + 1) % 1_000_000;
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${Date.now()}_${idCounter}_${rand}`;
}

/**
 * Ensures every item in an array has a unique `id` property by appending a
 * deterministic suffix if a duplicate ID is ever encountered from storage.
 */
export function ensureUniqueItemIds<T extends { id: string }>(items: T[]): T[] {
  if (!Array.isArray(items)) return [];
  const seen = new Map<string, number>();
  return items.map((item, idx) => {
    const baseId = item?.id ? String(item.id) : `item_${idx}`;
    const count = seen.get(baseId) || 0;
    seen.set(baseId, count + 1);
    if (count === 0) {
      return item.id === baseId ? item : { ...item, id: baseId };
    }
    return {
      ...item,
      id: `${baseId}_dup${count}`
    };
  });
}
