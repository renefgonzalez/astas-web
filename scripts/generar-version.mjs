import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, '..', 'public');
mkdirSync(publicDir, { recursive: true });

const now = new Date();
const payload = {
  version: now.toISOString().replace(/[:.]/g, '-'),
  buildTime: now.toISOString(),
};

writeFileSync(resolve(publicDir, 'version.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`[generar-version] version.json -> ${payload.version}`);
