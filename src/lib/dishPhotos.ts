// Square 500x500 dish photos from the JOY menu shoot, one per menu item.
// Files live in src/assets/dishes/ and are named after the menu item:
// "Dragon Fruit Dumpling" -> joy-dim-sum-dragon-fruit-dumpling.webp.
// To add a photo, drop a square webp there under the item's slug.

/** The URL-safe form of a menu name, also used for order item ids. */
export const menuSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const files = import.meta.glob<string>('../assets/dishes/*.webp', {
  eager: true,
  import: 'default',
});

const photosBySlug = new Map(
  Object.entries(files).flatMap(([path, src]) => {
    const slug = path.match(/joy-dim-sum-(.+)\.webp$/)?.[1];
    return slug ? [[slug, src] as const] : [];
  }),
);

/** Square photo for a menu item, by its exact menuData.ts name. */
export function dishPhoto(menuName: string): string | undefined {
  return photosBySlug.get(menuSlug(menuName));
}

export const DISH_PHOTO_SIZE = 500;
