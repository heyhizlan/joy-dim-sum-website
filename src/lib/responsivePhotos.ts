// Resized copies of the big site photos, so phones do not download the
// full-size originals. Files live in src/assets/responsive/ and are named
// <original-name>-<width>w.webp. The originals stay where they are as masters;
// see "Large photos" in the README for how to add or replace one.

const files = import.meta.glob<string>('../assets/responsive/*.webp', {
  eager: true,
  import: 'default',
});

/**
 * `srcSet` and `src` for a photo, by its original file name without extension.
 * Spread it after `sizes` on the <img>. `src` is the largest copy.
 */
export function responsivePhoto(name: string): { srcSet: string; src: string } {
  const copies = Object.entries(files)
    .flatMap(([path, src]) => {
      const match = path.match(/([^/]+)-(\d+)w\.webp$/);
      return match?.[1] === name ? [{ src, width: Number(match[2]) }] : [];
    })
    .sort((a, b) => a.width - b.width);

  const largest = copies.at(-1);
  if (!largest) throw new Error(`No resized copies of "${name}" in src/assets/responsive/.`);

  return {
    srcSet: copies.map(({ src, width }) => `${src} ${width}w`).join(', '),
    src: largest.src,
  };
}
