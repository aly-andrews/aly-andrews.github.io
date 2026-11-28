import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

// The address the finished site is published at.
const site = 'https://alyandrews.ca';

// Two finishing touches are made to every page once the site has been
// built. Each is one of the two small functions below, and
// finishingTouches() at the bottom runs them over every finished page
// in dist/.

// 1. Makes every link that leaves the site open in a new tab, so a
// visitor never loses their place here.
//
// It adds target="_blank" to each link whose address starts with http
// and points somewhere other than this site. That covers links written
// in Markdown (posts, projects, the manual, the slides) without
// anything needing to be typed beside each link. Links to other pages
// of this site, and links that already say where to open, are left
// alone.
//
// In the local preview this step does not run. There a small script in
// src/layouts/Base.astro does the same job in the browser.
function outsideLinksInNewTab(html) {
  return html.replace(/<a\s[^>]*>/g, (tag) => {
    const address = tag.match(/\shref="(https?:\/\/[^"]*)"/);
    const leavesTheSite = address && !address[1].startsWith(site);
    if (!leavesTheSite || /\starget=/.test(tag)) return tag;
    return tag.replace(/>$/, ' target="_blank" rel="noopener">');
  });
}

// 2. Takes the working notes out of every page.
//
// A note written between <!-- and --> never shows on a page, but the
// build copies it into the page's code, where anyone who chooses "view
// source" in their browser can read it. The notes in the project, post
// and page files are working notes, not for publishing. This removes
// every one of them, so they can stay in the files and be useful.
//
// Two things are left exactly as they are: the code inside <script>
// and <style>, and any note that starts with "astro:", which Astro
// adds itself to a page with interactive parts and needs.
//
// In the local preview this step does not run, so the notes are still
// in the page code there. That copy never leaves this computer.
function withoutNotes(html) {
  return html.replace(
    /(<(script|style)\b[\s\S]*?<\/\2>)|<!--(?!astro:)[\s\S]*?-->/g,
    (match, code) => code ?? '',
  );
}

function finishingTouches() {
  return {
    name: 'finishing-touches',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const folder = fileURLToPath(dir);
        const pages = (await readdir(folder, { recursive: true })).filter((file) =>
          file.endsWith('.html'),
        );

        for (const page of pages) {
          const path = join(folder, page);
          const html = await readFile(path, 'utf8');
          const fixed = withoutNotes(outsideLinksInNewTab(html));
          if (fixed !== html) await writeFile(path, fixed);
        }
      },
    },
  };
}

export default defineConfig({
  site,

  integrations: [finishingTouches()],

  // How code samples in Markdown are coloured: a light theme, with
  // long lines wrapped instead of scrolling sideways.
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
});
