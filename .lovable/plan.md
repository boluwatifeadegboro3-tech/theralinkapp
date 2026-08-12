# Fix garbled tour text and give each step its own icon

## 1. The broken characters

Every tour step currently shows raw codes like `\u2014` and `\u2011` in the middle of sentences (see "Invite link \u2014 reusable..."). These were meant to be an em dash and a non-breaking hyphen but were written as literal text, so they never render.

Fix: replace all of them with the real characters throughout both tour step sets — em dashes, hyphens in "check-in", "in-app", "sign-up", "PHQ-9", "GAD-7", "WHO-5", "self-compassion", "low-energy", "plain-English", "SOAP-style", curly apostrophes in "you're", "client's", and curly quotes around "List me on Find a Therapist" and "How Thera speaks to you". Wording itself stays as written.

## 2. Icon instead of the green dash

The small green dash above each step title gets replaced by a round icon badge that matches what the step is about, in the same style as the app's navigation icons (forest-green icon on a soft tinted circle). The welcome step keeps the TheraLink logo.

Client steps get: home, check-in, clipboard, daily plan, right-now moments, Thera chat, memory, journal, toolkit, tracks, everyday support, saved work, progress, wellbeing score, assessments, circles, therapist, notifications, privacy shield, settings, and a check for the final step.

Therapist steps get: workspace, clients, priority flag, invites, requests, sessions, session prep, notes, assignments, messages, insights, availability, public profile, verification, billing, settings, and a check for the final step.

## Technical notes

- Single file: `src/components/onboarding/AppTour.tsx`.
- Add an optional `icon?: LucideIcon` to the `Step` interface; render it inside a `w-12 h-12 rounded-full bg-primary/10` badge where the `w-12 h-1` dash currently sits, keeping the logo branch for `showLogo` steps.
- Icons come from `lucide-react` (Home, ClipboardCheck, ListChecks, Zap, MessageCircle, Brain, PenLine, Wrench, Route, Sun, Bookmark, TrendingUp, Gauge, FileBarChart, Users, UserPlus, Bell, ShieldCheck, Settings, Flag, Calendar, FileText, BarChart3, Clock, BadgeCheck, CreditCard, CheckCircle2).
- Colors use existing semantic tokens only.
