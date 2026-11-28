// Where the case study slides show on a project page.
//
// The slides sit inside a project's words when its Markdown file has
// the line below, on its own, with an empty line above and below it.
// Move the line and the slides move with it. Take the line out and the
// slides go back to a part of their own, after the words.
//
// src/pages/work/[id].astro looks for the line, and
// src/components/WordsWithSlides.astro puts the slides in its place.
export const slidesLine = '<div class="slides-go-here"></div>';

// The same line as it reads once the Markdown has been turned into a page.
export const slidesLinePattern = /<div class="slides-go-here"[^>]*>\s*<\/div>/;

// Takes out the notes written between <!-- and -->, so a note that
// happens to mention the line above is never mistaken for it.
export function withoutNotes(text: string) {
  return text.replace(/<!--[\s\S]*?-->/g, '');
}
