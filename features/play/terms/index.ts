import type { Level, Term, Track } from '../engine/types';
import { angular } from './angular';
import { engManagement } from './eng-management';
import { genai } from './genai';
import { htmlCss } from './html-css';
import { javascript } from './javascript';
import { react } from './react';

export const tracks: Track[] = [
  { id: 'html-css', name: 'HTML & CSS', blurb: 'Layout, selectors, accessibility and the modern platform.' },
  { id: 'javascript', name: 'JavaScript', blurb: 'The language, async code and the runtime underneath.' },
  { id: 'react', name: 'React', blurb: 'Components, hooks, rendering and server components.' },
  { id: 'angular', name: 'Angular', blurb: 'Signals, DI, routing and change detection.' },
  { id: 'genai', name: 'GenAI', blurb: 'Prompts, RAG, agents and how models run.' },
  { id: 'eng-management', name: 'Eng management', blurb: 'Teams, delivery, planning and reliability.' },
];

export const levels: { id: Level; name: string; who: string }[] = [
  { id: 1, name: 'Beginner', who: 'Students and graduates' },
  { id: 2, name: 'Practitioner', who: 'Working engineers' },
  { id: 3, name: 'Lead', who: 'Seniors and managers' },
];

export const allTerms: Term[] = [...htmlCss, ...javascript, ...react, ...angular, ...genai, ...engManagement];

export const trackName = (id: string) => tracks.find((t) => t.id === id)?.name ?? id;
export const levelName = (id: Level) => levels.find((l) => l.id === id)!.name;
