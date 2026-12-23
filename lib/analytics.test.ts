import { describe, expect, it } from 'vitest';
import { parseConsent } from './analytics';

const day = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 9, 11);
const saved = (choice: unknown, at: unknown) => JSON.stringify({ choice, at });

describe('parseConsent', () => {
  it('returns a recent choice', () => {
    expect(parseConsent(saved('yes', now - day), now)).toBe('yes');
    expect(parseConsent(saved('no', now - 100 * day), now)).toBe('no');
  });

  it('asks again after six months', () => {
    expect(parseConsent(saved('yes', now - 184 * day), now)).toBeNull();
  });

  it('treats anything unreadable as no choice', () => {
    expect(parseConsent(null, now)).toBeNull();
    expect(parseConsent('yes', now)).toBeNull();
    expect(parseConsent(saved('maybe', now), now)).toBeNull();
    expect(parseConsent(saved('yes', 'today'), now)).toBeNull();
    expect(parseConsent(saved('yes', now + day), now)).toBeNull();
  });
});
