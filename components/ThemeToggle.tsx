'use client';

import { useEffect, useState } from 'react';
import { copy } from '@/content/resume';
import { Icon } from './Icon';

// Light/dark switch. Two states, so every click visibly changes the page (the old auto → light → dark
// cycle had a click that did nothing whenever "auto" already matched the system). Until the visitor
// picks one, the site is dark, whatever the system setting. Transitions are paused for the swap so every colour
// changes in the same frame instead of fading in one after another.

type Theme = 'light' | 'dark';

const current = (): Theme => {
  const t = document.documentElement.getAttribute('data-theme');
  return t === 'light' ? 'light' : 'dark';
};

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => setTheme(current()), []);

  function toggle() {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;

    const pause = document.createElement('style');
    pause.textContent = '*,*::before,*::after{transition:none!important}';
    document.head.append(pause);
    root.setAttribute('data-theme', next);
    void getComputedStyle(root).colorScheme; // apply the new colours while transitions are off
    requestAnimationFrame(() => requestAnimationFrame(() => pause.remove()));

    try {
      localStorage.setItem('sp-theme', next);
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
    setTheme(next);
  }

  const label = theme === 'dark' ? copy.header.toLightTheme : copy.header.toDarkTheme;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center max-[359px]:size-8 max-sm:size-9 rounded-full text-ink transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink"
    >
      {/* Icons swap with the theme in CSS (the dark: variant), so the right one shows before hydration. */}
      <Icon name="moon" size={18} className="dark:hidden" />
      <Icon name="sun" size={18} className="hidden dark:block" />
    </button>
  );
}
