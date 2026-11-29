const isDigit = (glyph: string) => glyph >= "0" && glyph <= "9";

// A digit counts forward through every value between, wrapping past 9 as an odometer does.
const reel = (from: string, to: string): readonly string[] => {
  if (from === to) return [to];
  if (!isDigit(from) || !isDigit(to)) return [from, to];
  const steps = (Number(to) - Number(from) + 10) % 10;
  return Array.from({ length: steps + 1 }, (_, step) => String((Number(from) + step) % 10));
};

/**
 * The reels of a counter rolling from a previous value to a new one, as displayed: one per place of
 * the new value, right-aligned, each listing the glyphs it shows from the previous value's to the new
 * one's. A place the previous value lacks starts empty.
 */
export function counterReels(previous: string, current: string): readonly (readonly string[])[] {
  const shift = current.length - previous.length;
  return Array.from(current, (glyph, place) => reel(previous[place - shift] ?? "", glyph));
}
