import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaults, leftovers, site } from './site.config';

async function load(env: Record<string, string>) {
  vi.resetModules();
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  return (await import('./site.config')).site;
}

afterEach(() => vi.unstubAllEnvs());

describe('site config', () => {
  it('uses the default for a variable that is empty, as an unset GitHub variable is', async () => {
    expect((await load({ NEXT_PUBLIC_SITE_NAME: '' })).name).toBe(defaults.name);
  });

  it('takes values from the environment, and drops the slash after the address', async () => {
    const mine = await load({ NEXT_PUBLIC_SITE_NAME: 'Maya Example', NEXT_PUBLIC_SITE_URL: 'https://example.com/' });
    expect([mine.name, mine.url]).toEqual(['Maya Example', 'https://example.com']);
  });

  it('leaves out a value set to "none"', async () => {
    expect((await load({ NEXT_PUBLIC_SITE_EMAIL: 'none' })).email).toBeNull();
  });

  it('names what still belongs to the original owner once the address changes', () => {
    const original = { ...site, ...defaults };
    expect(leftovers(original)).toEqual([]);
    expect(leftovers({ ...original, url: 'https://example.com' })).toContain('email');
    expect(leftovers({ ...original, url: 'https://example.com', email: null })).not.toContain('email');
  });
});
