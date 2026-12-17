// Global Day / Night render mode. The whole site (CSS theme + 3D scene) follows this.
export type Mode = 'day' | 'night';

type Listener = (mode: Mode) => void;
const listeners = new Set<Listener>();

export function getMode(): Mode {
  if (typeof document === 'undefined') return 'day';
  return document.documentElement.dataset.theme === 'night' ? 'night' : 'day';
}

let shiftTimer: ReturnType<typeof setTimeout> | undefined;
/** Matches --mode-dur in globals.css and MODE_DURATION in the 3D scene. */
export const MODE_MS = 3200;

export function setMode(mode: Mode) {
  const html = document.documentElement;
  if (html.dataset.theme === mode) return;
  // While shifting, costly effects (backdrop blur) are paused so every frame stays smooth.
  html.classList.add('is-shifting');
  clearTimeout(shiftTimer);
  shiftTimer = setTimeout(() => html.classList.remove('is-shifting'), MODE_MS + 100);
  html.dataset.theme = mode;
  try {
    localStorage.setItem('ma-mode', mode);
  } catch {}
  listeners.forEach((l) => l(mode));
}

export function toggleMode() {
  setMode(getMode() === 'day' ? 'night' : 'day');
}

export function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Runs in <head> before first paint: remembered choice, else night after 7pm / before 6am.
export const themeInitScript = `try{if(sessionStorage.getItem('ma-seen'))document.documentElement.classList.add('seen')}catch(e){}try{var m=localStorage.getItem('ma-mode');if(m!=='day'&&m!=='night'){var h=new Date().getHours();m=(h>=19||h<6)?'night':'day'}document.documentElement.dataset.theme=m}catch(e){document.documentElement.dataset.theme='day'}`;
