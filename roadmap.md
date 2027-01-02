# Roadmap

## Current request (Jan 2): explicit free-session choice
- [x] Show Ask about fees when no fee or explicit free choice exists
- [x] Save free-session choice explicitly and block unknown-fee booking on all request and scheduling paths
- [x] Verify fee rules, billing controls, translations and visitor display; unknown requests/offers/video bookings rejected in rolled-back live checks

## Current request (Dec 29, 03:46): check-in and focus
- [x] Use Claude Opus 5.6 for check-in and focus generation (real synthetic model check passed)
- [x] Check-in: complete concern coverage, no premature timer fallback (browser-checked)
- [x] Focus: full written context, relevant real-life steps and validated in-app destinations (tested)
- [x] Verify rules, deploy functions and check the running check-in
- [x] Owner chose ask-first; preserve the existing explicit Add to Today's Focus offer

## Held by owner (Dec 29): deliver and prove the two promises
- [x] Preview images of each planned change and where it sits (four images in Files; building waits for the owner's yes)
- [ ] Pre-session brief: "How their week went" section, and a one-tap "was this brief useful?" answer
- [ ] Therapist Session view: shared exercises show done and whether the client said it helped
- [ ] Therapist Requests: how long each request has waited, with a gentle nudge
- [ ] Client landing: Sleep, Low mood and Stress tiles open a real exercise without an account
- [ ] After "didn't help": offer a different option straight away
- [ ] Admin Feedback: ranked "What actually helps"
- [ ] Admin weekly summary: week-1 return, helpfulness rate, typical reply time, brief usefulness

## Current request (Dec 29): Admin-reported Home and sign-in errors
- [x] Confirm Home's hook-order report came during a preview update; fresh signed-in Home and Menu pass without it
- [x] Lower the published JavaScript syntax target for the reported Chrome 90 Android browser; all 613 release files pass the ES2021 parser check
- [x] 27 regression checks pass; release sign-in opens its email form in Chromium; historical error reports unchanged
- [ ] Confirm on the original Chrome 90 Android WebView after publishing (that device is not available here; the original report has no failed script or stack)

## Current request (Dec 29): remove Thera Plus and instant pause status
- [x] Remove Thera Plus from Settings and refuse new paid upgrades; preserve payment records
- [x] Mark links and cards to paused parts with a faded padlock
- [x] Deliver pause changes to already-open apps immediately
- [x] Verify pause changes, links, and removal

## Current request (Dec 28): Saved work in History, calmer screens, no dead ends
- [x] Saved work removed from Home; the full list (Continue, Mark finished, Remove) is under History, Saved; the old Saved page opens there
- [x] History: the chosen section stays in view on phones; an empty History offers one next step
- [x] "Since you said you don't know" suggestions added to Thought Challenger, Worry time and Change readiness
- [x] Library reads checked: each already ends with "Try this now"
- [x] "I don't know" suggestions in Boundary builder, Inner critic and Communication scripts, from each exercise's own examples (Boundary builder and Communication scripts tried in the running app; Inner critic tested)
- [x] Library topic reads: each read's "A small step for today" now sits inside "Try this now", above the exercises (viewed on phone and computer sizes)
- [x] Spacing pass on fifteen more screens at phone, tablet and computer sizes: nothing cut off; "No therapist connected" form kept to one column; My programme edges lined up
- [ ] My therapist, Find a therapist, Focus areas and Privacy have no Menu bar on tablets and computers (only their own Back): needs the owner's yes, since it changes how those screens are framed

## Live updates (Dec 23)
- [x] Apply the three pending daily-practice, directory and messaging migrations from main unchanged
- [x] Deploy support-chat and spiral-chat from main
- [x] Verify live migration effects and function authentication (10 practices, approval gate, duplicate trigger removed, messaging functions and grants; both chat functions reject unsigned requests)

## Current request (Dec 21, 01:52): invitations, sign-up, booking and example client
- [x] Therapist with a full list: own notice when opening a client's invitation, no upgrade pitch
- [x] Back to Trust Centre no longer loops
- [x] Clients see their therapist's sign-up details (About section and Profile)
- [x] Therapist sign-up: ID and photo during the questions; carry on after creating the account
- [x] Breathing circle moves again
- [x] Stripe returns to the same signed-in screen
- [x] Credentials-approved email redesigned
- [x] After accepting an invitation, Back goes home
- [x] Message notification opens the client's messages
- [x] Invited people go through setup and are connected as soon as the account exists
- [x] My therapist: Book a session folded, price inside it
- [x] Example client added by a practice invitation, shown in Clients and the normal workspace, extra to the three Free places
- [x] Bring to my next session saves what was done and written in detail
- [ ] Try the invited sign-up, the therapist sign-up with uploads and the Stripe return with real second accounts (cannot be driven from here)

## Current request: therapist console continuation (Dec 21)
- [x] Home Workspace action and Book inside the workspace (viewed on computer and phone sizes)
- [x] Country names and codes resolve to authored helplines (tested; Get help page not viewed with a UK profile)
- [x] Workspace keeps its client and section after a reload or preview; one Back returns Home without bouncing (browser-checked on computer and phone sizes)
- [x] Invitations disabled at the plan limit; every connection route refused with a clear message; therapist told at most once a day (database dry run; not tried with a real second account)
- [x] Removable example client with clearly labelled sample activity (viewed)
- [x] Evidence-led session brief and useful no-AI fallback (tested; deployed; no real brief generated)
- [ ] Back buttons on the other console screens not gone through one by one

## Current request (Dec 14, evening): screenshots and real-life standard
- [x] Landing selector in one row on phones
- [x] First week: tomorrow's own question, area-specific "between now and then", separate section on Home
- [x] Therapist home: full name in greeting, Free plan banner removed, Book opens booking
- [x] Situation Moments rewritten without breathing steps (breakup, argument, exam, jealousy, guilt, messaging an ex, thinking about them, three pressure Moments)
- [x] Today's focus: steps for a situation must act on the situation
- [x] Home leads with real-life situations
- [x] Library topic reads: all 144 now have their own written step for today, none of them a breathing step (checked Dec 28)
- [ ] Remaining feeling Moments (Anger, Grief, Lonely, Low, Overwhelmed and others) not yet gone through against the standard

## Current request (Dec 14, later): invitations, landing, brief and real-life help
- [x] "Accept and connect" page says what actually went wrong and offers switching account (tested; cause confirmed from the saved invitation)
- [x] Onboarding step 3: invite link or invite my therapist by email, for new visitors too (viewed as a new visitor; no invitation sent)
- [x] Landing pages: six-step How it works for clients and therapists; pricing says free for clients (viewed on phone and computer sizes)
- [x] Top bar on tablet and computer: Menu and Back, logo, Get support; Log out removed from the bar (not viewed signed in)
- [x] Session brief: light card, new "Carried from earlier sessions" section (tested; no real brief generated)
- [x] First week: one situation question and one practical step a day, breathing day replaced, breakup or divorce written specifically (tested)
- [x] Thera: helps with the situation itself, asks one situation-specific question, recommends Theralink exercises (deployed; not tried in a live chat)

## Current request (Dec 14): cleaner console, stronger first week, breathing room
- [x] Workspace Notes: questionnaires removed, more space (viewed on computer and phone sizes)
- [x] Workspace Plan: treatment plan, goals and coping plan only, more space (viewed on computer and phone sizes)
- [x] Session prep brief rewritten around safety, changes, between-session work, client topics, plan and suggested focus (tested; no real brief generated)
- [x] "Bring to my next session" and its question only for clients connected to a therapist (tested)
- [x] Your first week guided around the chosen focus areas, with a reason to return each day (tested; day 2 viewed)
- [x] Landing pages for individuals and therapists say what Theralink is straight away, with more space (viewed on phone and computer sizes)
- [x] Home: more space between sections (viewed on phone, tablet and computer sizes)
- [x] Phone polish on the screens above: larger tap areas, no sideways scrolling at 390px
- [ ] Breathing room and phone review on the remaining screens (Toolkit, Library, Progress, My therapist, Settings, rest of the therapist console): not yet gone through one by one
- [ ] Check on a real iPhone and Android phone (needs the owner's devices)

## Dec 11: remaining fixes and safe verification
- [x] Restore touch/mouse access to Saved work card menus and verify completion/removal on a test account (390px, 681px and 1280px; remains cleared after reload)
- [x] Run focused invitation, calendar, video, payment, audio and subscription regressions without real charges or client emails (44 tests passed across 12 files)
- [ ] Confirm live Whereby calls, physical-phone OAuth/headphone listening and therapist Stripe onboarding (requires participants/account holder)
- [ ] Recruit pilot therapists and obtain clinical review/DPA confirmation (requires owner and qualified reviewers)

## Current request (Dec 8, 19:49): frictionless therapist–client connection
- [x] Check-in: grounded acknowledgement of what was logged, plus "your therapist can see this" when connected (rules tested; not viewed on screen)
- [x] Billing & superbills split into Getting paid / Payments / Superbills / Your plan (viewed on screen)
- [x] Therapist's personal plan per client with trackable goals; client sees them when the plan is shared (tested)
- [x] Hold the loading screen while returning from Google/Apple so the sign-in form does not flash
- [ ] Real Google sign-in round trip (cannot be driven from here)
- [x] Therapist onboarding answers before create account (signed-out wizard opens; draft library tested)
- [ ] Full guest → create account → submit walk-through with uploads (not run end to end)
- [x] One forward button on optional onboarding steps
- [x] Welcome message sent once as a normal message when a client connects (database dry run)
- [x] Review & submit shows everything grouped with Edit links (not viewed on screen)
- [x] Profile questions pop-up only when the answer is missing everywhere; the wizard now requires it
- [x] Import accepts CSV, Excel (.xlsx), tab-separated and paste; asks about emailing invitations; counts toward plan limit (tested; no real file or email sent)
- [x] Workspace in the footer in place of Clients; "Open workspace" stands alone in the client menu (viewed on screen)
- [x] Invitation page shows one next step (create account or sign in) for everyone
- [ ] Fold the three server-side invitation senders into one (larger change; all links already land on the same page)
- [x] Therapist console always opens on its dashboard (viewed on screen)
- [x] Assign exercise and personal suggestion are one form and one record; Toolkit, reads, links or own words (tested)
- [x] Clients notified of new exercises (app + email) and reminded the day before the due date (database dry run)
- [x] Sign-in "not recognised": offers Continue with Google and a set-password link (that account was created with Google and has no password)
- [x] Intake review fits the screen, scrolls, readable labels, buttons always visible (tested; not viewed on a phone)
- [x] Taken times show Unavailable with "Message therapist"; requests for a taken time are refused (database dry run)
- [x] Upcoming video calls listed in the sessions section of the console home (tested)

## Current request (Nov 29): Calm Now, Toolkit, Thera upgrade and polish
- [x] Sharing agreement only when inviting own therapist
- [x] Breathe with me opens the breathing circle (browser-verified)
- [x] Untangle my thoughts -> red "I'm spiraling"
- [x] Back from Calm Now items returns to the Calm Now picker (browser-verified)
- [x] £4.99/month Thera Plus: 1000 replies/day after the 100 cap, granted only by Stripe-confirmed events
- [ ] Real Thera Plus card payment end to end (no real charge made)
- [x] Faster My Programme opening (lesson text loads on open)
- [x] Replace every sparkle icon with meaningful icons
- [x] Daily practice listed in History under Toolkit
- [x] Quick relief items return to their group on cancel/back (browser-verified)
- [x] "Go back" instead of "Cancel" in Toolkit options
- [x] Saved Work shows only unfinished practices (new saves)
- [x] Moments respond to what users write (safety wording server-side)
- [x] Sign-in page back to its narrow layout
- [x] Back from a menu item reopens the menu
- [x] More Quick relief topics: heartbreak, jealousy, missing home, exam nerves, after an argument

## Current request: organise Moments and full-width care screens
- [x] Organise all Moment step layouts and preserve practice/saving behaviour
- [x] Keep therapist invitations pending until the recipient explicitly accepts
- [x] Remove the three wellbeing sections from therapist client overview only
- [x] Keep dashboard folded cards independent; move therapist work and session preparation to My Therapist
- [x] Explain optional full-history sharing clearly without removing informed consent
- [x] Use the available tablet/computer width across screens
- [x] Tailor evening closure to chosen focus areas without turning it into problem-solving
- [x] 56 focused regressions passed; signed-in invitation stayed pending until Accept, therapist sections moved, focus-aware evening writing saved/read back; all 34 Moments opened, phone/tablet controls fit, eight main pages used full available width; build OK

## Selected security fixes (Nov 28, 19:41)
- [x] Keep courses free; remove the obsolete subscription gate
- [x] Validate check-in exclusion identifiers and keep them out of instructions
- [x] Enforce valid waitlist offers and capacity
- [x] Require public session requests to start unreviewed
- [x] Enforce existing therapist client limits when accepting invitations; excess waiting invitations do not block therapist approval
- [x] Verify 18 input/course tests, database rule regressions, signed-in free course reads and live rejection of malicious identifiers; update only the five selected findings

## Current request: upfront booking, real workspace, treatment plans, folded dashboard
- [x] Remove the sample workspace; show an empty-state overview with Invite your first client
- [x] Session fee on proposed times; clients Pay & book, session confirmed only after verified payment, full refund if the time is gone
- [x] Personal treatment plan in Workspace Plan tab, shared to the client's My therapist page when switched on
- [x] Fold Picked for you and Your saved work on the dashboard by default
- [ ] Real card booking end to end (needs a therapist with Stripe set up and a connected client; no real charge made)
- [ ] Late-cancellation/no-show refund policy (needs the user's rules)

## Current request: workspace design preview and session payments
- [x] Create a cleaner workspace image for approval; hold appearance changes until the user approves
- [x] Apply the approved clean, stacked layout to real and sample workspaces; change arrangement only, not feature behaviour
- [x] Expose client session charges in Workspace and payment records in Billing; preserve Stripe Connect direct charges
- [x] Add therapist-owned payment verification, safe Checkout reuse, currency selection and failure recovery
- [x] Run 20 payment/accessibility regressions; signed-in sample note edit/read-back, Billing Ready status, tablet overflow and live unowned-charge 404 verified
- [ ] Complete a real client Checkout and read payment back in both consoles (no connected client/session charge in the available account; no real-money charge initiated)

## Current request: all app helpfulness feedback reaches admins
- [x] Route explicit helpfulness answers from programmes, Toolkit, Moments, check-in follow-ups, Today's Focus and weekly reviews to Admin Feedback with feature identity; keep private journal and therapy text excluded
- [x] Keep all product feedback in the Admin Console only, without email alerts; verify signed-in course/Toolkit submissions and admin search/read-back, including optional notes; remove test access and entries afterwards
- [x] Pass 24 focused feedback/accessibility/course tests and 11 database privacy/answer regressions; verify a Focus answer update keeps one item, duplicate-tap protection, no admin notification fan-out and healthy page output

## Current request: finish remaining lessons and continuation
- [x] Expand the remaining 292 modules across 38 programmes with fixed lesson-specific reading assignments and 38 substantive course introductions; all 333 published modules now have expanded education, with original lesson positions and genuine practices retained
- [x] Correct categorical legacy anxiety claims that could encourage ignoring real danger
- [x] Fix lazy page-save requests and serialise writes; signed-in course saved page index 1, reloaded and resumed that exact practice page through My programme
- [x] Keep module selection on its own saved page and reset newly advanced modules to the first page
- [x] 370 curriculum/continuation regressions passed; expanded anxiety, trauma and burnout lessons opened and advanced on tablet, phone checked without horizontal overflow or runtime errors; build OK
- [ ] Stripe account-holder practice/identity and bank details (must be entered by the account holder in Finish setup)
- [ ] Specialist individual editorial/clinical review (requires a qualified reviewer; expanded readings and study notes are educational material, not claimed clinician-reviewed treatment)

## Current request: lessons, new-signup tours and visible billing
- [x] Expand teaching, practice explanations and homework across all 41 days of the four daily courses; preserve lesson positions and real practices (remaining 333-module editorial scope is tracked below)
- [x] Update welcome tours and limit them to new post-release signups once only; signed-in temporary client saw welcome, skipped it and reload confirmed both persistent flags
- [x] Put superbill previews, downloads and receipt credentials in visible therapist billing; sample PDF downloaded and verified, owned-session selection and credential save regressions passed
- [x] Resume Stripe setup; request required card/transfer capabilities together, use HTTPS returns, verify real onboarding opens at connect.stripe.com and app return checks status
- [x] 88 focused regressions passed; latest build OK; signed-in billing checked at phone/tablet/computer sizes
- [ ] Complete the therapist's Stripe identity, practice and bank details (requires the account holder; onboarding opens, no real payment made)
- [x] Confirm course continuation after browser reload end to end: My programme lists the started course; choosing it resumes the exact saved lesson page, verified through the UI and owned progress record

## Current request: comprehensive wellbeing learning and smoother support
- [x] Shared guided Moments: visible instruction time/narration advances automatically; timed practice, writing and choices remain distinct; feeling worse offers stopping and human support
- [x] Quick check-in no longer prescribes breathing for good/calm days; full check-in journal/AI destinations retain actual words
- [x] 36-area Library map with four authored themes per area, 36 new readers, searchable content and exact topic links
- [x] Expand the opening educational page of 49 explicitly matched module topics using referenced readings, without moving saved lesson positions; educational pages have no manufactured exercise
- [x] Expand education across all 333 published modules using authored daily teaching, fixed lesson-level readings and course-specific introductions; preserve the real practices and reference citations
- [ ] Complete individual specialist editorial/clinical review of the programme material (qualified reviewer required; expanded educational readings do not constitute clinical sign-off)
- [x] Repair Stability Sprint auth refresh and first-unfinished-day resume; signed-in start/save/reload and exact writing read-back verified
- [x] Fourteen rotating daily-moment email subjects/headings; sender deployed, no real-user test emails sent
- [x] 65 focused regressions passed; phone Moment, reader and Sprint flow verified, tablet Library checked, no runtime errors

## Current request: help-first Moments
- [x] Make guided steps actionable, with paced practice and relevant choices rather than rushed narration
- [x] Ensure saving failures preserve writing; skipped activities never invent completion or improvement
- [x] Give every Moment relevant follow-up support and audit older flows for misleading or unsafe instructions (English variants updated)
- [x] Run 57 Moment regressions; signed-in writing saved and read back in History, and all three panic practices auto-advanced at tablet size only when their instructions were visible

## Current request: reported dashboard and home-page errors
- [x] Verify the existing Heart imports, open the affected Moment while signed in and add all-icons runtime regression coverage
- [x] Add guarded recovery for SyntaxError rejections while loading page files; ordinary render errors no longer force navigation
- [x] Verify desktop dashboard and current/published phone home page without runtime errors; 11 focused regression tests passed
- [ ] Identify the original November 14 home-page syntax failure (blocked: report stores no stack or failed script URL; current pages do not reproduce it). Historical reports remain untouched.

## Current request: restore screens and automatic therapist invitations
- [x] Remove the latest daily path, wellbeing panels and dashboard agenda additions; restore the previous Progress summary
- [x] Confirm automatic sending after signed consent and provide truthful delivery status and resend
- [x] Verify restored screens and signed-in invitation form at the user's preview size
- [x] Sent one authorised test invitation through the signed-in form; managed email log confirms sent (recipient inbox receipt is not observable)

## Combined care and wellbeing request
- Dashboard and Progress additions withdrawn by the current request; do not add them back as unfinished work.
- [x] Add transparent therapist matching preferences
- [x] Add a shared client–therapist session agenda outside the dashboard
- [x] Require a signed, versioned sharing agreement before inviting and connecting
- [x] Automatic invitation email sending and truthful delivery status implemented; test send confirmed above
- [x] Replace the wellbeing calculation with five self-reported weighted dimensions
- [x] Daily, weekly and monthly history remains available outside the restored dashboard/Progress pages
- [x] Calculation/access regression tests and signed-in score, consent and agenda checks run during implementation

- [x] Keep sign-in loading continuously branded without blank frames or repeated entrance animations
- [x] Preserve email destinations through sign-in, including query parameters and anchors
- [x] Verify email sign-in return: signed-out link goes to sign-in with destination kept; signed-in lands on exact page, tab and anchor

- [x] Fix therapist Submit for review schema mismatch; all submitted fields checked against live schema
- [ ] Verify applicant submission end to end (blocked: available preview session belongs to an already-approved therapist)

- [x] Add direct execution destinations for focus actions, saved recommendations and prescribed therapist activities; 132 regression tests pass
- [ ] Verify direct action links in a signed-in session (blocked: account requires authenticator verification)

- [x] Fix and verify therapist tour address loop and confirm sign-in shell loading protection

- [x] Remove the two circled post-check-in blocks
- [x] Update the role-choice copy and remove the warning
- [x] Rebuild dashboard and full-page Saved Work layouts
- [x] Make app updates silent without refreshing active sessions
- [x] Harden lazy page loading and error recovery
- [x] Validate the requested flows on phone and desktop
- [x] Stabilise the landing audience selector
- [x] Make tour guidance compact and non-intrusive
- [x] Remove the visible “What Thera remembers” feature
- [x] Fold therapist account security by default
- [x] Keep Today’s Focus stable after opening and returning from an activity
- [x] Validate the updated landing, tour, settings, memory, and dashboard flows
- [x] Carrying list saves and closes immediately
- [x] History reads as questions asked with answers and steps
- [x] Today's Focus: View all only past three, steps per selected area, no self-refresh
- [x] Full "View more steps" page grouped by focus area
- [x] Right Now sequences all activities before asking how it felt
- [x] Smart back skips deleted screens
- [x] Resume unfinished exercises from the dashboard (grounding first)
- [x] Launch audit: open every main screen, fix dead addresses
- [x] Deploy the check-in question function and verify it answers live
- [x] Security surface review: public lookups and therapist client views confirmed safe
- [x] Confirm tools, moments and focus actions all feed Progress
- [x] Live test: evening ritual saves to history; check-in follows up and summarises accurately
- [x] Translate new focus/break/saved-work wording into all 19 languages
- [x] Review all 13 Right Now screens, fold explanations, preserve moment writing/steps on Thera detours, and add continuity regression tests
- [ ] Verify signed-in moment-to-Thera return end to end (blocked: account requires authenticator verification)
- [ ] Verify exact-time nudges and notification preferences end to end (blocked: signed-in delivery check requires authenticator verification)
- [x] Publish preview changes
- [x] Resume for Anxious and Panicky moments

## 2026-10-17 (cont.)
- [x] Saved Work redesigned: per-item icons, separate cards, preview + source + time on own lines
- [x] "Progress Milestones" switch now works: 7-day check-in streak milestone, max 1/week, emailed like other notifications
- [x] Morning/midday/night nudges now also create in-app notifications so they email too (previously push-only)
- [x] Deployed send-wellbeing-reminders + send-wellness-nudge
- [x] Preserve per-area details during rapid focus edits and when leaving; two saving regression tests pass
- [x] Review loading recording; remove endless page-file recovery wait and add bounded, retryable profile/approval checks; four recovery tests pass
- [x] Signed-in check: full focus steps load by area and Open reaches the journal with its sequence marker
- [x] My Focus review (My Focus was removed from the dashboard; steps now come from Today's Focus)
- [ ] Real-device loading measurements (blocked: needs a physical phone)
- [x] Publish + translations
- [x] Landing page: every section fades in and out while scrolling; phone preview on its own screen; cleaner header
- [x] Remove My Focus from the dashboard (and its tour step) for now
- [x] Smoother, cleaner loading across Theralink
- [x] App-wide tidy pass of every page (client screens checked at 1280 and 390px)
- [x] Private Workspace page regrouping and More menu regrouping (separated client tabs, session actions and practice/account groups)

## Current continuation
- [x] Finish Progress tabs: signed-in navigation and month review verified at 1280, 695 and 390px; refresh/keyboard checks and 21 tests pass
- [x] Fix removed onboarding page-file recovery; six tests and browser navigation/storage checks pass; seven matching reports cleared (signed-in applicant journey not checked)
- [x] Review remaining crowded page layouts and apply focused cleanup (Library, Programmes, History, Saved Work, Circles, Profile centred with matching headings and tab styles; checked at 1280px)
- [x] Check-in and Moments visual pass (done in redesign pass 1 and the Moment photo pass)
- [x] Fix therapist console endless loading for approved therapists missing the role; Workspace, Requests, Clients and phone More checked
- [ ] Verify invitations and intake journeys where account access allows
- [ ] Ad campaign: confirm audience, platform and budget with user
- [x] Translate Body reset / Getting unstuck exercise steps

- [x] Calm notice on Progress when written insights pause (AI credits)
- [x] Translate the calm reset page and the Body reset / Getting unstuck instructions into all 19 languages
- [x] Therapists can suggest any Toolkit exercise and copy a direct link for a client
- [x] Moments: clearer close button and crisis link
- [x] Check-in screen restyle (slider check-in, redesign pass 1)

## 2026-11-10
- [x] Apply missing server setups from GitHub: therapist client summaries, peer circle joining, crisis-language alerts on messages, connection safeguards, waitlist, session charges, legal acceptances, feature switches, application checks, session-proposal notifications
- [x] Check-in reminder prompt and switch hidden for therapists
- [x] Exercise sharing reachable from every client's page
- [x] Verified: Moment close returns to the same dashboard spot; focus steps open their screen; exercise link copies
- [x] Gave approved therapist account f4440abd the therapist role; invite link lookup now loads
- [x] Checked the saved sync branch (lovable-sync-1792237273): its skipped-step completion fix is already in the app (recovered earlier), nothing new to apply
- [ ] Invitation → intake → therapist review and a brand-new therapist application end to end (blocked: needs a fresh client/applicant test account)
- [ ] Real-phone speed check (blocked: needs a physical device)

## 2026-11-10 Five-phase plan
- [x] Phase 1 start: calm fade-in for all Right Now screens (reduced-motion aware)
- [x] Phase 2: step counters on Can't Sleep and Overwhelmed (other moments already had them; all 13 already ask "how are you now")
- [x] Phase 3: Toolkit topic shelves (anxiety, low mood, overthinking, trauma grounding, grief, sleep, burnout)
- [ ] Phase 5: list Dr Sam Tife on Find a Therapist (blocked: no database write access this session; owner can switch on in Admin > Marketplace)
- [x] Phase 4 pass: long dashes removed from English wording app-wide; quieter Saved Work and "Something new" home cards
- [x] Phase 5 pass: therapist dashboard tiles show context, Quick Note on-brand, removed unproven "all engaged"
- [x] Further screen-by-screen tidy passes (covered by redesign passes 1-2 and the workspace cleanup)

## 2026-11-10 Premium redesign (approved concepts)
- [x] Landing hero: forest photo, frosted preview, forest buttons
- [x] Client side menu in deep forest green
- [x] Toolkit topic cards with photos (concept)
- [x] Thera and Peer Circles layout (concept)
- [x] Phone sign-in screen with forest photo (concept)

- [x] Redesign pass 1: sign-in photo screen, all Right Now screens cream, check-in slider, minimal home, minimal therapist console, Get help, History, Library title, Settings icons
- [x] Redesign pass 2: Library photo programme cards + lesson reader, one-question check-ups and result screen, onboarding cards, Messages, Find a therapist, Organization portal, therapist session note editor
- [x] Optional polish: homework assignment panel as a side drawer, organisation invite screen layout

## 2026-11-14
- [x] Preview images for Moments, Get help, Thera chat, home screen, therapist application and Notifications
- [x] Build those screens (approved and built)
- [x] Add photos to onboarding and every Toolkit and Library item
- [x] Thera chat safety line + therapist application "progress saved" translated into all languages
- [x] Only one guided track active at a time

## 2026-11-14
- [x] Remove leftover taglines and leaf icons; Theralink logo for Thera
- [x] Get help: support lines first, gentle 60-second reset at the end
- [x] Therapist application: own photo per step with fade
- [x] Toolkit: photo category cards and photo exercise cards
- [x] Moments: step counter on all 13 (added Grounding, Panicky)
- [x] Thera chat: larger, easier-to-read message bubbles
- [x] Therapist application: five named stages, tidier choice grids with ticks
- [x] Remove remaining "brighter days" lines

## 2026-11-14 Console, sign-in and onboarding requests
- [x] Flag a concern works; "{{name}}" text fixed
- [x] Add client button in Requests; connect by therapist code; Find a therapist under Explore
- [x] Language settings with flags, countries and search
- [x] Terms before Google/Apple; real email confirmation; deleted-account sign-out
- [x] Sign-in screen tidy; Google/Apple re-enable after cancel; become-therapist desktop spacing
- [x] Get help country flags + reorder; organisations third selector
- [x] Onboarding before sign-up for new users (answers kept on the device, setup finishes after sign-up)
- [x] Therapist "Saved" page gathering quick notes, session notes and homework
- [x] Confetti and tour wait until after Find a therapist (find-support signup path)
- [ ] Verify a brand-new account finishing setup from saved answers (blocked: needs a fresh email or Google account)

## 2026-11-14
- [x] Four new Moments: heart racing, can't sit still, doubting myself, too much noise or light (all languages)
- [x] Moment "how do you feel now?" answers save again (database was refusing them)
- [x] Home: rarely shown pop-ups load later; phone photo banner loads first

## 2026-11-15
- [x] Rebuild client and therapist welcome emails
- [x] Onboarding own words feed Today's Focus
- [x] Photos and gentle motion on every Moment and Moment tile
- [x] Eight new Library guides, eight new daily skills
- [x] Get Help: one country open at a time, duplicate helplines hidden
- [ ] Live Google/Apple sign-in, real-phone test, fresh sign-up test (needs you / a device)
- [ ] Ad budget and marketplace listing (your decision)
- [x] Roomier phone header on the landing page
- [x] Home screen and tour restyled to the approved pictures

## 2026-11-15 (therapist + retention batch)
- [x] Session screen with client intake, past therapy, onboarding, check-ins and quick note beside the call
- [x] Faster check-in with a "what next" step afterwards
- [x] Connection notifications (therapist shared something, completed work, booked call)
- [x] Assign and Suggest in the workspace, suggestions reviewed before sending
- [x] Cleaner workspace; patterns show real counts and dated trends
- [x] Therapist notifications match the client notifications screen
- [x] Writing Moments end with a short guided breath before "how do you feel now?"
- [x] Seven more Quick relief tools
- [x] Back buttons on Find Support and Invitations
- [ ] Watch a real live call with a client using the session screen (needs a booked call with a real client)

## 2026-11-15 (admin-only alerts)
- [x] App emails and phone alerts go to admins only (confirmed live: a client email was held back at 13:17)
- [x] Stop failed notification emails retrying every hour forever
- [ ] Phone alert held back for a non-admin (unverified: no phone alerts were due since the change)
- [x] Today's Focus: top card updates instantly after focus-area changes; steps follow time of day; keep "View more steps"

- [x] Session card payments straight to therapists (built; blocked until Stripe Connect is switched on for the Theralink Stripe account)
- [ ] Translate newest billing/calendar/payment wording

## 2026-11-23 Polish and stabilise
- [x] Home screen fixes (safety line, one check-in, auto-finish focus steps, session card, wide desktop)
- [x] "Leave without saving?" warning on evening wind-down, reflection, guided reflection, new goal and intake form; Back steps back inside multi-step screens
- [x] Phone keyboard: bottom bar steps aside while typing, field scrolls into view
- [x] Thera chat: labelled mic/send buttons, typing allowed while a reply loads
- [x] Page titles on Journal, Thera, Reflect, My therapist; Journal uses the app font
- [x] Checked 17 main screens at phone, tablet and computer sizes: no sideways scrolling or errors
- [x] Same warning inside every Toolkit exercise (header Back, browser Back, bottom bar); clears after a save
- [x] Therapist console checked at phone, tablet and computer sizes: no sideways scrolling or errors; repeated titles removed
- [x] Phone top bar: stays fixed (confirmed by you)
- [x] Newest wording stays in English (your choice)

- [x] Guide the user through turning on Stripe Connect (waits on the user completing it in Stripe)

## Resumed foundation work
- [x] Feeling-first check-in: explicit add-to-focus or skip, without replacing today's existing steps
- [ ] Verify focus recommendations retain the person's actual context
- [x] Tidy dashboard greeting and Moment tiles
- [x] Existing-account organisation joining from Settings
- [x] Saved exercises as a distinct History section
- [x] Run Moment, Toolkit, practice and Library checks and fix verified issues

## Client import and screen review continuation
- [x] Connect spreadsheet import to the therapist client list, including the empty list
- [x] Verify import validation, accessibility, live function availability and signed-in import/read-back (temporary row removed; duplicate reimport skipped; no emails sent)
- [x] Review all opening screens: 17 Moments, 62 Toolkit destinations, 43 practices and 32 Library guides at 390px and 1280px; fix off-screen dialog entrance, crowded practice title/close, accessible reflection controls and Library Back label; 308 checks pass
- [ ] Complete every later exercise/guide/practice stage and save/read-back (blocked: full flow verification remains beyond the opening-screen audit; AI-backed flows currently blocked by workspace AI usage cap)
- [ ] Electronic insurance claims (on hold by your choice; superbills stay)
- [x] Sleep sounds (rain, ocean, forest, deep hum) and two spoken wind-downs in the Library, with volume and stop timer
- [x] Narrator Listen button on every step of the newer Moments
- [ ] Stripe card payments (paused until you say "stripe")

## Recommended next focus areas
- [x] Library: Read / Listen / Do / Talk entry strip; every guide can be read aloud on-device
- [x] Two new sleep guides (more topics wait on your pick)
- [x] Therapist suite: session prep, intake review and client timeline already in place
- [x] Client journey: check-in plans and evening wind-down already done
- [x] Pressure and overload collection: 12 new guides in 8 subtopics plus 3 reused, each with Read, Listen, Do and Talk
- [x] Relationships, work/study stress and body image/eating guides (9 new); "Make it yours" removed from guides
- [x] Natural narrator voice for every guide (made once, reused; speed, 15s back, progress bar; device voice as backup)

## Request 27 Nov (batch)
- [x] Sleep sounds keep playing in the background until stopped (timer optional, off by default)
- [x] Finishing a step's tool returns to the full Today's steps list
- [x] Therapist application: "Registration number" wording
- [x] Dashboard on computer/tablet: every card on its own full-width row
- [x] Dashboard search: Done, Clear and Cancel
- [x] One header on computer/tablet with Back (and Log out on Settings/Profile)
- [x] Dark theme no longer flips back to light
- [x] Therapist-built personal coping plan for clients
- [x] Guided track modules: clearer, spaced-out content
- [x] More Quick Relief tools; more Peer Circles
- [x] Tidy top of Library and Toolkit; make "Guided tracks" vs programmes distinct
- [x] Faster sign-out after admin deletes an account
- [ ] Smoother loading (no flashes)
- [x] Email sign-in button not working (investigate)
- [x] Tour only once per role
- [x] Intake: age field; therapist sees every intake answer
- [x] Emails when session/connection requests are approved or declined
- [x] Assign tab: review Theralink items before/after assigning
- [x] Today's steps follow "tell us a little more" text

## Retention & cleanup sweep (2026-11-27)
- [x] History: Guided reflections section, "All" removed
- [x] Sounds moved into Toolkit; Toolkit search live with Done/Clear/Cancel
- [x] My programme lists every started programme and resumes on the exact page
- [x] Programme lessons: tick-off steps + practice timer (milestones already shown)
- [x] New programmes: 7 Days to Calm an Overthinking Mind, Becoming More Comfortable With Yourself, Managing Stress Without Shutting Down
- [x] Every Moment shown open on the dashboard in an even grid
- [x] Circles: every topic has at least two groups
- [x] Progress stacked; "Your life" as four headed sections with tentative wording
- [x] Today's Focus steps matched to feelings (overwhelmed/anxious/sleep/unmotivated)
- [x] Smoother screen changes on phones/tablets: removed the route-wide blank fade; phone/tablet flows checked without page errors
- [x] Library short reads merged into one themed collection each; Toolkit cards made uniform
- [x] Personal wellbeing story, consent-based recommendations, five quick Moment capture types saved and read back in History

## Nov 27 plan (deeper Library, 4-week course)
- [x] History/Toolkit tabs tidy, landing choices obvious, seamless sounds, fireplace fixed, Personalised suggestions setting
- [x] Daily practice uses the Library narrator voice
- [x] 32 detailed reads (pressure, self-worth, trauma, grief, relationships); library-style Programmes shelf
- [x] 4-week course with daily homework + certificate, walked end to end
- [x] Six pressure Moments + Quick relief entries
- [x] Progress summary/Your life gated on own-words evidence; chart fix

- [x] Design rollout Phase 1: client home polish
- [x] Design rollout Phase 2: therapist Workspace
- [x] Design rollout Phase 3: Moments & Toolkit
- [x] Design rollout Phase 4: navigation & pop-ups

## Remaining audit polish and reported issues (Nov 28)
- [x] Add swipe cues to the existing Recently Viewed horizontal shelf; preserve grids
- [x] Shared popovers/dropdowns: 250ms opening, shorter closing, reduced motion
- [x] Review and polish Circles, organisation dashboard, and settings interactions
- [x] Diagnose email sign-in and verify recovery without weakening authentication
- [x] Keep sent invitations out of the sender's incoming invitation card
- [ ] Confirm the account's email/password sign-in after password recovery (requires the account holder to reset and try their password; no credentials changed)

## Current request (Dec 5): escape, invitations and 8D sound
- [ ] Ensure practice back controls return to the exact picker without losing unsaved writing
- [ ] Simplify invitation sign-up/sign-in, account mismatch recovery and therapist reassurance; retain verified recipient identity and explicit acceptance
- [ ] Strengthen ear-to-ear sound separation, remove muddy echo and prevent overlapping playback
- [ ] Run focused regressions and signed-in navigation/audio/invitation checks

## Pilot readiness (Dec 7)
- [x] Private one-way calendar link for therapists (no client names, replace/turn off)
- [ ] Move video sessions to Whereby Embedded (owner chose it Dec 7): server-made rooms, host link for the therapist only; needs the owner's Whereby key and signed data agreement

## Dec 8: tidy care screens and pay-before-booking
- [x] My Therapist in three sections (Sessions, Between sessions, Care plan & records)
- [x] Workspace in four sections (Before the session, Notes, Plan & payments, Messages)
- [x] "Share my earlier entries" only when earlier unshared entries exist
- [x] One saved session fee per therapist charged upfront on every booking route; free only when no fee is saved (rules dry-run on the database)
- [ ] Real paid booking end to end with a therapist's live Stripe account (needs a therapist who has finished Stripe setup; no real charge made)
