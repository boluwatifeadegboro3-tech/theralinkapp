
The logo is an `<img>` so "bold" means increasing its visual size and weight. Currently it's `h-5` (20px). I'll bump it to `h-6` (24px) and add `drop-shadow` filter to give it more visual presence — making it appear heavier/bolder against the button background.

**Single change — `src/components/emergency/EmergencyRegulationButton.tsx` line 49:**

Change `className="h-5 w-auto shrink-0 brightness-0 invert"` → `className="h-6 w-auto shrink-0 brightness-0 invert drop-shadow"`

That's it — one attribute change, one file.
