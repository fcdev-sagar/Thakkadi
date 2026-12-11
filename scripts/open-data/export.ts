import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildOpenData } from './build';

const dir = fileURLToPath(new URL('../../public/data/', import.meta.url));
mkdirSync(dir, { recursive: true });
const files = buildOpenData();
for (const [name, text] of Object.entries(files)) writeFileSync(`${dir}${name}`, text);
console.log(`Wrote ${Object.keys(files).length} files to public/data/`);
