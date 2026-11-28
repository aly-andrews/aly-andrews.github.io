// Turns a drawing (an .svg file) into a picture (a .png file) that the
// site can use on a card. The picture is saved beside the drawing,
// with the same name.
//
// Run it from the site folder, on a Mac:
//
//   node scripts/draw-picture.mjs src/assets/work/pipeline-as-built.svg
//
// If the preview keeps showing the old picture after this, the browser
// is holding its earlier copy. Reload the page with Shift held down.
//
// How it works. The Mac's Quick Look draws the file properly (type,
// arrowheads, shadows) but always makes a square picture. So this
// script sets the drawing in the middle of a square, lets Quick Look
// draw that, then trims the square back to the drawing's own shape.
// Nothing opens on screen.
//
// A drawing can show real pictures, with a line such as
//   <image href="my-photo.jpg" width="300" height="200" />
// where the file sits beside the drawing (or "../manual/welcome.png"
// for one in a neighbouring folder). Quick Look draws a copy of the
// drawing from another folder, where it cannot find those files, so
// this script packs each picture into the copy first.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

const drawing = resolve(process.argv[2] ?? '');
if (!drawing.endsWith('.svg')) {
  console.error('Give the path to an .svg file, for example src/assets/work/my-drawing.svg');
  process.exit(1);
}

// Pack every picture the drawing points at into the drawing itself.
const kinds = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };
const source = readFileSync(drawing, 'utf8').replace(
  /(<image\b[^>]*?\bhref=")([^"]+)(")/g,
  (line, before, file, after) => {
    const kind = kinds[file.split('.').pop().toLowerCase()];
    if (file.startsWith('data:') || !kind) return line;
    const picture = readFileSync(resolve(dirname(drawing), file));
    return `${before}data:${kind};base64,${picture.toString('base64')}${after}`;
  },
);

// The drawing's own size, from viewBox="0 0 width height".
const size = source.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
if (!size) {
  console.error('The drawing needs a viewBox that starts at 0 0, for example viewBox="0 0 1600 1000".');
  process.exit(1);
}
const width = Number(size[1]);
const height = Number(size[2]);
const side = Math.max(width, height);

// Set the drawing in the middle of a square.
const centred = source.replace(
  '<svg ',
  `<svg x="${(side - width) / 2}" y="${(side - height) / 2}" `,
);
const square =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side}" height="${side}">` +
  centred +
  '</svg>';

const folder = mkdtempSync(join(tmpdir(), 'draw-picture-'));
const squareFile = join(folder, 'square.svg');
writeFileSync(squareFile, square);

// Quick Look draws the square. "-s" is how many pixels wide.
execFileSync('qlmanage', ['-t', '-s', String(side), '-o', folder, squareFile], { stdio: 'ignore' });

// Trim the square back to the drawing's shape and save it beside the drawing.
const picture = drawing.replace(/\.svg$/, '.png');
execFileSync(
  'sips',
  ['-c', String(Math.round(height)), String(Math.round(width)), join(folder, 'square.svg.png'), '--out', picture],
  { stdio: 'ignore' },
);

console.log(`Saved ${basename(picture)} (${width} by ${height}) beside the drawing.`);
