

# Update Privacy Policy to UK GDPR Version

## Overview

Replace the current privacy policy content with the UK GDPR-compliant version you provided, restructured into 13 sections. Also fix the email to **info@theralinkapp.me** throughout.

## Key Content Changes

The policy will be rewritten to include:

1. **Introduction** -- Welcome text, disclaimer that TheraLink is not a medical service, UK GDPR and Data Protection Act 2018 reference
2. **Who We Are** -- Data controller statement, email (info@theralinkapp.me), location: United Kingdom
3. **What Data We Collect** -- Organized into sub-categories: Account Info, User-Generated Content, Usage Data, Communication Data
4. **How We Use Your Data** -- Platform delivery, emotional regulation tools, UX improvement, security, support, abuse prevention
5. **Legal Basis for Processing (UK GDPR)** -- Consent, Legitimate Interest, Legal Obligation + withdrawal note
6. **Data Storage and Security** -- HTTPS, secure infrastructure, access restrictions, no-guarantee disclaimer
7. **Data Retention** -- Active account retention, deletion on request, legal obligation retention, inactive account policy
8. **Your Rights (UK GDPR)** -- Access, correction, erasure, restrict, portability, object + one-month response commitment
9. **Data Sharing** -- No selling/renting, limited sharing with infrastructure providers, analytics, legal authorities
10. **International Transfers** -- Standard Contractual Clauses safeguard
11. **Children's Privacy** -- Not intended for under 18
12. **Medical Disclaimer** -- Not therapy/diagnosis/treatment, crisis referral
13. **Changes to This Policy** -- Updates posted with new effective date
14. **Contact** -- info@theralinkapp.me, United Kingdom

## Technical Changes

### File: `src/pages/PrivacyPolicy.tsx`

- Update `LAST_UPDATED` constant to current date
- Add an `EFFECTIVE_DATE` constant (February 12, 2026)
- Replace all 11 existing sections with the 14 new sections
- Change all email references from `privacy@theralinkapp.me` to `info@theralinkapp.me`
- Update meta description to reference UK GDPR

No other files need to change -- the route and footer link are already in place.

