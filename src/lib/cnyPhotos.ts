// Photos from the December 2026 CNY shoot, cropped per dish and exported at a
// few widths: joy-dim-sum-cny-<dish>-<width>w.webp in src/assets/cny/.

const files = import.meta.glob<string>('../assets/cny/*.webp', {
  eager: true,
  import: 'default',
});

/** src and srcSet for one dish photo, by the <dish> part of its file name. */
export function cnyPhoto(dish: string) {
  const sizes = Object.entries(files)
    .flatMap(([path, src]) => {
      const match = path.match(/joy-dim-sum-cny-(.+)-(\d+)w\.webp$/);
      return match?.[1] === dish ? [{ src, width: Number(match[2]) }] : [];
    })
    .sort((a, b) => a.width - b.width);

  return {
    src: sizes[sizes.length - 1]?.src,
    srcSet: sizes.map(({ src, width }) => `${src} ${width}w`).join(', '),
  };
}
