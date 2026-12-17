'use client';

import { toggleMode } from '@/lib/theme';
import { Moon, Sun } from './Icons';

/** Round day/night switch: the sun sets and the moon rises inside it. */
export default function DayNight() {
  return (
    <button className="dn" onClick={toggleMode} aria-label="Switch between day and night" title="Day / night">
      <Sun />
      <Moon />
    </button>
  );
}
