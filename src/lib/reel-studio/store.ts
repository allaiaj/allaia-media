// Reel Studio — saved trends. Stored in this browser only (localStorage).
// Footage is never stored: it stays in memory and leaves with the tab.

import type { Recipe } from './types';
import { newId } from './plan';

const KEY = 'reel-studio:trends:v1';
const LAST = 'reel-studio:last:v1';

export function blankRecipe(): Recipe {
  return {
    id: newId('t'),
    name: 'New trend',
    cuts: [],
    textOptions: [
      'POV: you stopped waiting for permission\nand built the life you kept daydreaming about',
      'things I stopped doing\nthe year I chose myself',
    ],
    textMode: 'whole',
    textStyle: 'classic',
    textSize: 1,
    textY: 0.36,
    fit: 'cover',
    rhythm: 'even',
    audioOffset: 0,
    beatsPerCut: 2,
    beats: [],
    sceneCuts: [],
    length: 7,
    evenCount: 5,
    updatedAt: Date.now(),
  };
}

function read(): Recipe[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as Recipe[]) : [];
    return Array.isArray(list) ? list.map((r) => ({ ...blankRecipe(), ...r })) : [];
  } catch {
    return [];
  }
}

function write(list: Recipe[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* private mode or storage full: the studio still works, it just forgets */
  }
}

export function listRecipes(): Recipe[] {
  return read().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function saveRecipe(r: Recipe) {
  const list = read().filter((x) => x.id !== r.id);
  list.push({ ...r, updatedAt: Date.now() });
  write(list);
  try {
    localStorage.setItem(LAST, r.id);
  } catch {
    /* ignore */
  }
}

export function deleteRecipe(id: string) {
  write(read().filter((x) => x.id !== id));
}

export function lastRecipe(): Recipe | null {
  try {
    const id = localStorage.getItem(LAST);
    return read().find((r) => r.id === id) ?? null;
  } catch {
    return null;
  }
}
