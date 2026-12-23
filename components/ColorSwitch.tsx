'use client';

import { useEffect, useState } from 'react';
import { copy } from '@/content/resume';

// Colour switch, for trying the site in another signature colour: red (the default), blue or green.
// One button that steps to the next colour. The choice is `data-color` on <html>, which swaps the
// colour tokens (the variants block in globals.css), and it is remembered in the browser. Red is the
// absence of the attribute. The script in app/layout.tsx applies a saved choice before first paint.

const colors = ['red', 'blue', 'green'] as const;
type Color = (typeof colors)[number];

const current = (): Color => {
  const c = document.documentElement.getAttribute('data-color') as Color | null;
  return c && colors.includes(c) ? c : 'red';
};

export function ColorSwitch() {
  const [color, setColor] = useState<Color>('red');

  useEffect(() => setColor(current()), []);

  function next() {
    const to = colors[(colors.indexOf(current()) + 1) % colors.length];
    const root = document.documentElement;

    // Transitions are paused for the swap so every colour changes in the same frame (as in ThemeToggle).
    const pause = document.createElement('style');
    pause.textContent = '*,*::before,*::after{transition:none!important}';
    document.head.append(pause);
    if (to === 'red') root.removeAttribute('data-color');
    else root.setAttribute('data-color', to);
    void getComputedStyle(root).color;
    requestAnimationFrame(() => requestAnimationFrame(() => pause.remove()));

    try {
      if (to === 'red') localStorage.removeItem('sp-color');
      else localStorage.setItem('sp-color', to);
    } catch {
      // Storage can be blocked; the colour still applies for this visit.
    }
    // The hero's smoke trail reads its colour in script (FluidCursor.tsx).
    window.dispatchEvent(new Event('sp-color'));
    setColor(to);
  }

  const names = copy.header.colors;
  const label = copy.header.switchColor(names[color], names[colors[(colors.indexOf(color) + 1) % colors.length]]);

  return (
    <button
      type="button"
      onClick={next}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink max-sm:size-9 max-[359px]:size-8"
    >
      {/* A dot in the colour now in use, ringed so it shows on a surface of the same colour. */}
      <span aria-hidden="true" className="size-4 rounded-full border-2 border-ink bg-(--swatch)" />
    </button>
  );
}
