// Every face the type styles use, one per weight and style. A face missing here still loads, but swaps in
// after the first render and shifts the layout.
const FACES = [
  '800 1em "Big Shoulders Display Variable"',
  '900 1em "Big Shoulders Display Variable"',
  "400 1em Barlow",
  "500 1em Barlow",
  "700 1em Barlow",
  "800 1em Barlow",
  '800 1em "Barlow Semi Condensed"',
  'italic 800 1em "Barlow Semi Condensed"',
  '800 1em "Barlow Condensed"',
  'italic 800 1em "Barlow Condensed"',
  '1em "Martian Mono Variable"',
];

// As long as a browser blocks text on a font it has not got yet: past it, the fallback is better than a
// blank page.
const GIVE_UP_AFTER_MS = 3000;

/**
 * Resolves once the app's fonts are in, or after a few seconds without them, so that the first render
 * already lays text out in its own fonts: a fallback font swapped later would shift every line.
 */
export async function waitForFonts(): Promise<void> {
  const loaded = Promise.all(FACES.map((face) => document.fonts.load(face))).then(
    () => undefined,
    () => undefined,
  );
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, GIVE_UP_AFTER_MS));
  await Promise.race([loaded, timeout]);
}
