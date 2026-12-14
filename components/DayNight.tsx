'use client';

import { toggleMode } from '@/lib/theme';
import { Moon, Sun } from './Icons';

/** Compact Day/Night render switch (labels are driven by CSS from html[data-theme]). */
export default function DayNight() {
  return (
    <button className="dn" onClick={toggleMode} aria-label="Switch between day and night render">
      <span className="dn__label">
        <span className="when-day">Day</span>
        <span className="when-night">Night</span>
      </span>
      <span className="dn__track">
        <span className="dn__knob">
          <Sun />
          <Moon />
        </span>
      </span>
    </button>
  );
}
