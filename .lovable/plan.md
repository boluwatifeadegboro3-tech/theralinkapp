

## Add Background Image to Landing Page Hero

### Approach

1. **Generate the image** using the AI image generation API (Nano banana pro model for high quality) with the user's detailed brief: a clean modern therapy room with laptop, desk, natural light, neutral tones — no faces, no emotional scenes.

2. **Upload to storage** — save the generated image to the project's public assets so it loads reliably.

3. **Apply to hero section** — add the image as a background on the hero `<section>` (lines ~275-320 in Landing.tsx) with:
   - `background-image` with a semi-transparent overlay to maintain text readability
   - `background-size: cover`, `background-position: center`
   - A dark or light gradient overlay (likely white/light overlay at ~70-80% opacity to keep the calm, minimal aesthetic and ensure text contrast on the white/neutral theme)

### Technical Details

**Image generation**: Create an edge function or use the AI gateway directly from a small utility to generate the image with this prompt:
> "A clean modern therapy room, no people. Laptop open on a wooden desk showing a dashboard screen. Therapist chair nearby. Notebook, small green plant, soft natural daylight through a window. Neutral tones: white walls, beige, soft grey. Calm, professional, minimal, productivity-focused. No faces, no emotional scenes. Photorealistic."

**Hero section change** (`src/pages/Landing.tsx`):
```tsx
<section
  className="py-20 md:py-28 px-4 relative bg-cover bg-center"
  style={{ backgroundImage: "url('/therapy-room-bg.jpg')" }}
>
  {/* Overlay for text readability */}
  <div className="absolute inset-0 bg-background/75" />
  <div className="max-w-2xl mx-auto text-center relative z-10">
    {/* existing hero content */}
  </div>
</section>
```

**Files changed**:

| File | Change |
|---|---|
| Edge function (new) | Generate therapy room image via AI |
| `public/therapy-room-bg.jpg` | Store generated image |
| `src/pages/Landing.tsx` | Add background image + overlay to hero section |

