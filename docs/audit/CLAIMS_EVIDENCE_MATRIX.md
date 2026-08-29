# Claims and evidence matrix

Verdicts: VERIFIED (evidenced in this project), UNVERIFIED (no evidence available to the build),
CONTRADICTORY (conflicts with runtime behaviour), FALSE.

| Claim | Where | Evidence | Verdict | Replacement |
|---|---|---|---|---|
| "Encrypted and stored in the UK" | landing privacy block (en/landing.json) | No hosting-region evidence in repo | UNVERIFIED | "Protected with encryption and access controls." (applied) |
| "Available worldwide" | FinalCtaClient, FinalCtaDark | No jurisdiction analysis | UNVERIFIED | "Free to start · No credit card required · Use independently or connect with a therapist where available" (applied) |
| "The worst moments get shorter" | landing WhatItIs | Outcome claim, no study | FALSE as stated | "Hard moments have somewhere to go" (applied) |
| "TLS 1.3 with HSTS preloaded" | SecurityPrivacy | No preload-list evidence | UNVERIFIED | "HTTPS with HSTS enabled" (applied) |
| "AES-256 at rest / TLS 1.3" | SecurityPrivacy, DPA, DPIA, Terms, llms.txt | Provider defaults, not contractually confirmed here | UNVERIFIED | Generic "encryption in transit and at rest" until vendor terms supplied |
| "Never used to train AI models" | llms.txt, landing FAQ | No AI provider contract in repo | UNVERIFIED | Removed from FAQ (applied); llms.txt pending Phase 3 |
| "HIPAA-aligned standards" | landing FAQ q2 | No assessment | UNVERIFIED | Rewrite in Phase 5 with counsel |
| Samaritans / Shout / 999 as the global help path | landing, FindSupport, Terms, Safeguarding, spiral flow, SupportPath, CrisisCopingPlan | UK-only resources | CONTRADICTORY with global positioning | Country-selected CrisisSupport component (Phase 2) |
| "GDPR & Compliance" section name | Trust | UK/EEA framing on a global hub | CONTRADICTORY | "Privacy & Compliance" (applied) |
| Therapist sees alerts / digests automatically | Safeguarding + digest functions | Digest runs on schedule without a consent model | CONTRADICTORY | Consent-gated digests, explicit "may not be seen immediately" (Phase 2/3) |
| AI usage described on AI Transparency | AITransparency | No consent model exists in schema | CONTRADICTORY | Rewrite to match runtime after Phase 3 |
