import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Guards the "everything is locked" rule: exact versions in package.json, one lockfile, and the Node
// version I build with (the deploy workflow) satisfying what package.json asks for.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json')) as {
  packageManager: string;
  engines: { node: string };
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};
const exact = /^\d+\.\d+\.\d+$/;

describe('dependencies', () => {
  it.each(['dependencies', 'devDependencies'] as const)('%s are exact versions, not ranges', (group) => {
    const loose = Object.entries(pkg[group]).filter(([, version]) => !exact.test(version));
    expect(loose).toEqual([]);
  });

  it('pins pnpm exactly and keeps only the pnpm lockfile', () => {
    expect(pkg.packageManager).toMatch(/^pnpm@\d+\.\d+\.\d+$/);
    expect(existsSync(new URL('../pnpm-lock.yaml', import.meta.url))).toBe(true);
    expect(existsSync(new URL('../package-lock.json', import.meta.url))).toBe(false);
    expect(existsSync(new URL('../yarn.lock', import.meta.url))).toBe(false);
  });

  it('pins overrides exactly', () => {
    const overrides = read('pnpm-workspace.yaml').match(/^overrides:\n((?:  .+\n?)+)/m)?.[1] ?? '';
    const versions = [...overrides.matchAll(/^ {2}\S+: (\S+)$/gm)].map((match) => match[1]);
    expect(versions.length).toBeGreaterThan(0);
    expect(versions.filter((version) => !exact.test(version))).toEqual([]);
  });

  it('builds on a Node version that package.json allows', () => {
    const minimum = pkg.engines.node.match(/^>=(\d+)$/);
    expect(minimum).not.toBeNull();
    const major = Number(minimum![1]);
    const workflow = Number(read('.github/workflows/deploy.yml').match(/node-version: (\d+)/)?.[1]);
    expect(workflow).toBeGreaterThanOrEqual(major);
    // --env-file-if-exists (pnpm contact:config) arrived in Node 22.9, so 24 covers it.
    expect(major).toBeGreaterThanOrEqual(24);
  });

  it('pins the same exact Node in .nvmrc and the workflow, within engines', () => {
    const nvmrc = read('.nvmrc').trim();
    expect(nvmrc).toMatch(/^\d+\.\d+\.\d+$/);
    expect(read('.github/workflows/deploy.yml')).toContain(`node-version: ${nvmrc}`);
    expect(nvmrc.startsWith(`${pkg.engines.node.replace('>=', '')}.`)).toBe(true);
  });

  it('is built with the Node the machine runs (24 or newer)', () => {
    expect(Number(process.versions.node.split('.')[0])).toBeGreaterThanOrEqual(24);
  });
});
