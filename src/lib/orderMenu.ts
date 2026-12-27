// Turns the printed menu (menuData.ts) into items people can add to an order.
// menuData.ts stays the single source of names, descriptions and prices.
import { menuCategories } from './menuData';
import { dishPhoto, menuSlug } from './dishPhotos';

export type OrderOption = {
  /** Stable within the item: 'base' for single-price items, else the variant label slug. */
  id: string;
  /** null for single-price items, e.g. 'Small', 'Cold'. */
  label: string | null;
  price: number;
};

export type OrderItem = {
  id: string;
  categoryId: string;
  name: string;
  description?: string;
  /** Portion printed next to the price, e.g. '3pcs'. */
  portion?: string;
  options: readonly OrderOption[];
  /** Square photo, if the item has one yet. */
  photo?: string;
  /** Minutes after midnight, if it is served later than opening time. */
  availableFrom?: number;
};

export type OrderCategory = {
  id: string;
  label: string;
  note?: string;
  items: readonly OrderItem[];
};

const amount = (text: string) => Number(text.match(/RM\s?(\d+(?:\.\d+)?)/)?.[1] ?? NaN);

function parsePrice(price: string): { options: OrderOption[]; portion?: string } {
  // "Small RM4.80 · Regular RM5.80 · Cold RM6.80"
  if (price.includes('·')) {
    return {
      options: price.split('·').map((part) => {
        const label = part.replace(/RM\s?[\d.]+/, '').trim();
        return { id: menuSlug(label), label, price: amount(part) };
      }),
    };
  }

  // "RM12.80 (3pcs)" or "RM28.80"
  const portion = price.match(/\(([^)]+)\)/)?.[1];
  return { options: [{ id: 'base', label: null, price: amount(price) }], portion };
}

// On the printed menu but not offered for ordering online.
const notOrderable = new Set([
  'Curry Cheong Fun Classic',
  'Buttermilk Cheong Fun Classic',
  'Polo Bun Only',
]);

export const orderCategories: readonly OrderCategory[] = menuCategories.map((category) => ({
  id: category.id,
  label: category.label,
  note: category.note,
  items: category.items
    .filter((item) => !notOrderable.has(item.name))
    .map((item) => {
      const { options, portion } = parsePrice(item.price);
      return {
        id: `${category.id}--${menuSlug(item.name)}`,
        categoryId: category.id,
        name: item.name,
        description: item.description,
        portion,
        options,
        photo: dishPhoto(item.name),
        availableFrom: category.availableFrom,
      };
    }),
}));

const itemIndex = new Map(
  orderCategories.flatMap((category) => category.items.map((item) => [item.id, item] as const)),
);

export function findItem(itemId: string) {
  return itemIndex.get(itemId);
}

export function lineKey(itemId: string, optionId: string) {
  return `${itemId}::${optionId}`;
}

export function parseLineKey(key: string) {
  const [itemId, optionId] = key.split('::');
  const item = itemIndex.get(itemId);
  const option = item?.options.find((candidate) => candidate.id === optionId);
  return item && option ? { item, option } : null;
}

/** "Kopi (Cold)" or "Fried Wantan (5pcs)" — the name the kitchen reads. */
export function lineLabel(item: OrderItem, option: OrderOption) {
  if (option.label) return `${item.name} (${option.label})`;
  if (item.portion) return `${item.name} (${item.portion})`;
  return item.name;
}
