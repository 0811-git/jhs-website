import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';

// Publish only browser assets. Component source and local checks stay out of Pages.
const files = [
  'index.html',
  'jexa.html',
  'deepseek.html',
  'cad.html',
  'style.css',
  'projects.css',
  'widget.css',
  'main.js',
  'shaft.js',
  'widget.js',
  'mark.svg',
  'mechanical.svg',
  'guides.svg',
  'messages-light.png',
  'chat-light.png',
  'jexa.png',
  'shape-grid/shape-grid.css',
  'shape-grid/shape-grid.js',
  'shape-grid/LICENSE-React.txt',
  'shape-grid/LICENSE-ReactBits.md',
];

for (const page of files.filter(file => file.endsWith('.html'))) {
  const source = await readFile(page, 'utf8');
  for (const [, url] of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const path = url.split(/[?#]/)[0];
    if (path && !files.includes(path)) {
      throw new Error(page + ' links to an unpublished asset ' + path);
    }
  }
}

for (const file of files) {
  const target = 'dist/' + file;
  await mkdir(dirname(target), { recursive: true });
  await copyFile(file, target);
}
console.log('Prepared ' + files.length + ' files for GitHub Pages.');
