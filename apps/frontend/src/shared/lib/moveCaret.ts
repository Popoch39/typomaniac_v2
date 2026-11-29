/** Moves a caret to `translate` in its container, gliding there when it is already placed and `glides` is set. */
export function moveCaret(caret: HTMLElement, translate: string, glides: boolean) {
  // A caret not placed yet appears in place rather than gliding in from the corner.
  if (glides && caret.style.translate !== "") {
    caret.dataset.animated = "";
    caret.style.translate = translate;
    return;
  }
  delete caret.dataset.animated;
  caret.style.translate = translate;
  // Read to commit the place before any glide is switched on: StrictMode calls the anchor's ref twice
  // in one task, and the browser would otherwise see a single change, from no place at all, and animate it.
  void getComputedStyle(caret).translate;
}
