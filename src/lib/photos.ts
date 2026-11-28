// Finds Aly's photos, if they have been added yet.
//
// To add them, save the files in src/assets/portrait/ with these names:
//   headshot.jpg   the small photo in the shape art on the home page
//   portrait.jpg   the large photo on the About page
// A .jpeg, .png or .webp file works too. Until a file is there, its
// page shows a placeholder.
//
// The home page falls back to portrait.jpg if there is no headshot.
// The About page does not fall back to the headshot.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/portrait/*.{jpg,jpeg,png,webp}',
  { eager: true },
);

function find(name: string): ImageMetadata | undefined {
  const path = Object.keys(files).find((file) => file.includes(`/${name}.`));
  return path ? files[path].default : undefined;
}

export const headshot = find('headshot') ?? find('portrait');
export const portrait = find('portrait');

// The casual pictures on the About page. Save each one in
// src/assets/about/ with the name the About page lists for it, for
// example snap-1.jpg. Until a file is there, its slot shows a
// placeholder.
const aboutFiles = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/about/*.{jpg,jpeg,png,webp}',
  { eager: true },
);

export function aboutPhoto(name: string): ImageMetadata | undefined {
  const path = Object.keys(aboutFiles).find((file) => file.includes(`/${name}.`));
  return path ? aboutFiles[path].default : undefined;
}
