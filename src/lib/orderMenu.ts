// Turns the printed menu (menuData.ts) into items people can add to an order.
// menuData.ts stays the single source of names, descriptions and prices.
import { menuCategories } from './menuData';
import siewMai from '../assets/seo/joy-dim-sum-chicken-siew-mai.webp';
import otakOtak from '../assets/seo/joy-dim-sum-otak-otak-dumpling.webp';
import lohMaiKai from '../assets/seo/joy-dim-sum-loh-mai-kai-kuala-lumpur.webp';
import scallop from '../assets/seo/joy-dim-sum-scallop-dumpling-2.webp';
import shanghai from '../assets/seo/joy-dim-sum-shanghai-dumpling-2.webp';
import siewLongPau from '../assets/seo/joy-dim-sum-siew-long-pau.webp';
import dragonFruit from '../assets/seo/joy-dim-sum-dragonfruit-dumpling.webp';
import pandanKaya from '../assets/seo/joy-dim-sum-pandan-kaya-pau-kuala-lumpur.webp';
import redBean from '../assets/seo/joy-dim-sum-red-bean-pau-kuala-lumpur.webp';
import saltedEgg from '../assets/seo/joy-dim-sum-salted-egg-pau-kuala-lumpur.webp';
import harKau from '../assets/seo/joy-dim-sum-har-kau-kuala-lumpur.webp';
import chickenPau from '../assets/seo/joy-dim-sum-chicken-pau-kuala-lumpur.webp';
import gulaMelaka from '../assets/seo/joy-dim-sum-gula-melaka-mantau-kuala-lumpur.webp';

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
  photo?: { src: string; tone: PhotoTone };
};

export type PhotoTone = 'yellow' | 'pink' | 'green' | 'beige';

export type OrderCategory = {
  id: string;
  label: string;
  note?: string;
  items: readonly OrderItem[];
};

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Basket photos from the brand shoot, keyed by the exact menu name.
const photos: Record<string, { src: string; tone: PhotoTone }> = {
  'Green Siew Mai': { src: siewMai, tone: 'yellow' },
  'Otak Otak Dumpling': { src: otakOtak, tone: 'pink' },
  'Loh Mai Kai': { src: lohMaiKai, tone: 'green' },
  '3 Colors Scallop Dumpling': { src: scallop, tone: 'beige' },
  'Shanghai Dumpling': { src: shanghai, tone: 'yellow' },
  'Siew Loong Pau': { src: siewLongPau, tone: 'pink' },
  'Dragon Fruit Dumpling': { src: dragonFruit, tone: 'green' },
  '3 Colors Har Kau': { src: harKau, tone: 'beige' },
  'Salted Egg Pau Lava': { src: saltedEgg, tone: 'yellow' },
  'Pandan Kaya Pau': { src: pandanKaya, tone: 'green' },
  'Red Bean Pau': { src: redBean, tone: 'pink' },
  'Chicken Pau': { src: chickenPau, tone: 'beige' },
  'Gula Melaka Bun': { src: gulaMelaka, tone: 'yellow' },
};

const amount = (text: string) => Number(text.match(/RM\s?(\d+(?:\.\d+)?)/)?.[1] ?? NaN);

function parsePrice(price: string): { options: OrderOption[]; portion?: string } {
  // "Small RM4.80 · Regular RM5.80 · Cold RM6.80"
  if (price.includes('·')) {
    return {
      options: price.split('·').map((part) => {
        const label = part.replace(/RM\s?[\d.]+/, '').trim();
        return { id: slug(label), label, price: amount(part) };
      }),
    };
  }

  // "RM12.80 (3pcs)" or "RM28.80"
  const portion = price.match(/\(([^)]+)\)/)?.[1];
  return { options: [{ id: 'base', label: null, price: amount(price) }], portion };
}

export const orderCategories: readonly OrderCategory[] = menuCategories.map((category) => ({
  id: category.id,
  label: category.label,
  note: category.note,
  items: category.items.map((item) => {
    const { options, portion } = parsePrice(item.price);
    return {
      id: `${category.id}--${slug(item.name)}`,
      categoryId: category.id,
      name: item.name,
      description: item.description,
      portion,
      options,
      photo: photos[item.name],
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
