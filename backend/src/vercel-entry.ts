import fs from 'fs';
import path from 'path';
import Module from 'module';

// If Vercel packaged dependencies under /var/task/backend/node_modules, register it before loading app
const candidatePaths = [
  path.join(__dirname, 'backend', 'node_modules'),
  path.join(process.cwd(), 'backend', 'node_modules'),
];

const extraPaths = candidatePaths.filter((p) => fs.existsSync(p));
if (extraPaths.length > 0) {
  process.env.NODE_PATH = [...extraPaths, process.env.NODE_PATH].filter(Boolean).join(path.delimiter);
  (Module as unknown as { _initPaths: () => void })._initPaths();
}

let app: unknown;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require('./app');
  app = mod.default || mod;
} catch (err) {
  try {
    console.error('Vercel /var/task contents:', fs.readdirSync(__dirname));
  } catch {
    // ignore
  }
  throw err;
}

export default app;
