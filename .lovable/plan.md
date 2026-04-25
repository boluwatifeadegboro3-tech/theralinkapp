## Goal
Four targeted fixes:
1. Make the **Workspace** pill in the client detail sheet actually open the therapist workspace.
2. Stop the floating **I'm Spiraling** button from covering the daily-quote text.
3. Restructure the client dashboard's **Between-session support** grid to absorb the items currently buried in the avatar dropdown's "Resources" section, with new labels and subtitles.
4. Split the dashboard header right side into **two** elements: a clean menu icon button (opens the existing dropdown) and a separate initials avatar that links to `/profile`.

---

## Changes

### 1. Workspace pill works (`src/pages/Therapist.tsx` + sidebar)

Currently `ClientDetailSheet` navigates to `/therapist?tab=workspace&client=…` but `Therapist.tsx` only handles `tab=sessionPrep`, so the click silently does nothing.

- `src/components/therapist/TherapistSidebar.tsx`: add a new `'workspace'` entry to `TherapistView` and to `mainItems` (icon: `ClipboardEdit`, label: "Workspace").
- `src/pages/Therapist.tsx`:
  - In the `useEffect` that reads `tabParam`, also handle `tab === 'workspace'`: `setActiveView('workspace')` and clear the param (keep `client` available if needed for future deep-link).
  - In `renderView()`, add `case 'workspace': return <TherapistWorkspace activeClients={activeClients} />;` (already exported from `@/components/therapist`).

### 2. I'm Spiraling button stops covering content

`src/components/emergency/EmergencyRegulationButton.tsx`: the button is `fixed bottom-[8rem] right-4` on mobile, which sits exactly over the daily-quote band.

- Move the collapsed/idle button to the **bottom-left** on mobile (`left-4` instead of `right-4`), keeping the desktop position. Also add a small top offset adjustment so it never sits over text.
- Add bottom padding to the dashboard scroll area only if needed (already `pb-28`); confirm clearance below the daily-quote block by bumping the `<main>` `pb-32` on mobile so the floating pill never overlaps the quote even at end-of-scroll.

(If the user later prefers right-side, only one CSS line needs changing.)

### 3. Restructure Between-session support grid (`src/components/dashboard/BetweenSessionGrid.tsx`)

Move the "Resources" items out of the `DashboardHeader` dropdown and into the dashboard grid. New tile set (kept as a 2-col grid that wraps cleanly on 393px):

| Tile | Label | Subtitle | Route | Icon |
|---|---|---|---|---|
| Existing | Journal | Reflect & view past entries | `/journal` | BookOpen |
| Existing | Regulate emotions | Breathing & grounding | `/emergency-calm` | Wind |
| Existing | Chat with Thera | 24/7 AI companion | `/support-chat` | MessageCircle |
| Existing | Toolkit (renamed from "Therapeutic Tools") | Evidence-based exercises | `/tools` | Wrench |
| **New** | Find a Therapist | Browse vetted professionals | `/therapists` | Search |
| **New** | Support Circles (renamed from "Circles") | Connect with others going through the same thing | `/circles` | Users |
| **New** | Toolkit *(replaces "Skills")* | Bite-sized coping skills | `/skill-library` | Book |
| **New** | Tracks | Structured programmes for anxiety, stress, grief, and more. | `/tracks` | Book |

Note: there are now two "Toolkit" entries in the user's wording — one is the existing "Therapeutic Tools" (renamed) and one is the renamed "Skills". To avoid duplicate labels, we'll label them **"Toolkit · Tools"** (`/tools`) and **"Toolkit · Skills"** (`/skill-library`). I'll confirm with the user only if they push back; the chosen approach keeps both destinations reachable.

Subtitle styling matches existing tile copy (text-xs muted-foreground).

### 4. Header dropdown cleanup (`src/components/dashboard/DashboardHeader.tsx`)

- **Remove** the "Resources" group from the dropdown (Find a Therapist, Circles, Skills, Tracks, Apply to be a Therapist, Enterprise) — they now live in the dashboard grid. Keep "Apply to be a Therapist" and "Enterprise" only when relevant — actually, per the screenshot, move all "Resources" entries to the grid; keep "Apply to be a Therapist" inside the menu (it's an action, not a between-session resource).
- Keep the "Console" group (Therapist Portal, Moderation, Admin) and the bottom Settings + Sign out items unchanged.
- **Split the trigger into two separate buttons** in the header right cluster, in this order: notifications bell → console pill (existing) → admin pill (existing) → **initials avatar (links to `/profile`)** → **menu icon button (opens DropdownMenu)**.

Initials avatar:
- 36×36 round, gradient background `linear-gradient(135deg, #4a7c6a, #2d6b5a)`, white text, `font-weight: 600`, `font-size: 13px`.
- Renders `initialsFor(nickname)`.
- Wrapped in `<Link to="/profile">`, with `aria-label="Open profile"`.

Menu icon button:
- 36×36 round, background `#f0ede8`, border `1.5px solid #e8e4de`, icon colour `#4a7c6a`.
- Icon: `Menu` (hamburger, three lines) from lucide-react, size 18.
- Acts as the `DropdownMenuTrigger` (replaces the current `U` circle trigger).
- `aria-label="Open menu"`.

---

## Acceptance

- Clicking **Workspace** in the client detail sheet opens the Therapist Workspace view (no silent no-op, no stale URL param).
- The **I'm Spiraling** button never visually overlaps the daily-quote band on mobile (393×587).
- Dashboard's Between-session support grid shows 8 tiles including Find a Therapist, Support Circles (with descriptor), Tracks (with the specified subtitle), and renamed Toolkit entries.
- Header right side shows a clean menu icon (hamburger, cream circle, green icon) **and** a separate initials avatar (gradient circle, white initials) that navigates to `/profile`.
- Tapping the menu icon opens the same dropdown (minus the moved Resources items); tapping the avatar goes straight to Profile and does **not** open the dropdown.
- No horizontal scroll at 393px; tile labels wrap cleanly.
