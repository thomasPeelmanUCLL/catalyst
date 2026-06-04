/**
 * ESM loader hook for Node 22+.
 * Appends .js to extensionless relative imports so that code compiled
 * with moduleResolution=bundler (which omits extensions) runs correctly
 * under Node's strict ESM resolver.
 */
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import path from 'node:path';

export async function resolve(specifier, context, nextResolve) {
  // Only patch bare relative specifiers (starts with ./ or ../)
  if (
    (specifier.startsWith('./') || specifier.startsWith('../')) &&
    !specifier.includes('?') &&
    !path.extname(specifier)
  ) {
    const base = context.parentURL
      ? fileURLToPath(context.parentURL)
      : process.cwd();
    const dir = path.dirname(base);
    const candidate = path.resolve(dir, specifier + '.js');
    if (existsSync(candidate)) {
      return nextResolve(specifier + '.js', context);
    }
    // Also try /index.js
    const indexCandidate = path.resolve(dir, specifier, 'index.js');
    if (existsSync(indexCandidate)) {
      return nextResolve(specifier + '/index.js', context);
    }
  }
  return nextResolve(specifier, context);
}
