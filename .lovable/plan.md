

## Compliance Documents — In-App Pages + Downloadable PDFs

Build 4 compliance documents as in-app pages (matching Privacy Policy / Terms pattern) and generate downloadable PDF versions.

### Documents to Create

1. **Data Processing Agreement (DPA)** — `/dpa` — Covers therapist-as-controller, TheraLink-as-processor relationship, data handling obligations, sub-processors, breach notification
2. **Safeguarding Policy** — `/safeguarding` — Crisis detection, escalation procedures, duty of care boundaries, Samaritans/Shout/999 referrals
3. **Therapist Agreement** — `/therapist-agreement` — Professional conduct, credential verification, liability boundaries, data responsibilities, acceptable use
4. **Acceptable Use Policy** — `/acceptable-use` — Platform rules for all users, prohibited content, account suspension criteria

### Implementation

**4 new page files** (matching `PrivacyPolicy.tsx` pattern — Card layout, Shield icon, back button, sections):
- `src/pages/DataProcessingAgreement.tsx`
- `src/pages/SafeguardingPolicy.tsx`
- `src/pages/TherapistAgreement.tsx`
- `src/pages/AcceptableUsePolicy.tsx`

Each page will include a "Download PDF" button at the top that generates the document as a PDF using jsPDF (already installed — used in `exportPDF.ts`).

**Routing** — Add 4 lazy routes in `src/App.tsx`

**Footer** — Add links to DPA and Safeguarding in `src/components/Footer.tsx`

**Auth page** — Update signup disclaimer in `src/pages/Auth.tsx` to reference the new documents

**Page meta** — Add entries in `src/config/pageMeta.ts`

### Content Scope

All documents will be UK GDPR compliant, referencing:
- Data Protection Act 2018
- UK GDPR Articles 28, 32, 33 (DPA)
- ICO guidance on safeguarding
- TheraLink's existing clinical disclaimers (not a medical service)
- Existing privacy policy terms for consistency

### Files

| File | Change |
|---|---|
| `src/pages/DataProcessingAgreement.tsx` | New — DPA page with PDF download |
| `src/pages/SafeguardingPolicy.tsx` | New — Safeguarding policy page with PDF download |
| `src/pages/TherapistAgreement.tsx` | New — Therapist agreement page with PDF download |
| `src/pages/AcceptableUsePolicy.tsx` | New — AUP page with PDF download |
| `src/App.tsx` | Add 4 lazy routes |
| `src/components/Footer.tsx` | Add DPA + Safeguarding links |
| `src/pages/Auth.tsx` | Add Therapist Agreement reference on therapist signup |
| `src/config/pageMeta.ts` | Add 4 new meta entries |

