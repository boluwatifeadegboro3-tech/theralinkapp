# Founder actions (cannot be resolved in code)

1. Confirm hosting and data-residency regions in writing from the infrastructure provider.
2. Supply AI provider contract terms covering retention and model training.
3. Confirm the `security@theralinkapp.me` mailbox (or nominate the official contact) before
   `security.txt` is published.
4. Provide official social account handles for the Official Theralink page and structured data.
5. Legal review: US consumer health data policy, FTC Health Breach Notification process, Washington
   My Health My Data, California requirements, HIPAA/BAA analysis, minors policy, governing law.
6. Clinical review of the Clinical Evidence page and of any safeguarding protocol before the
   SAFEGUARDING_APPROVED flag is enabled.
7. Approve a crisis-directory partner (for example Find A Helpline) and obtain linking permission.
8. Commission an external penetration test; do not publish any claim about it beforehand.
9. Trademark and brand-disambiguation review.
10. Confirm subprocessor list and contracts, and consent/provenance for any testimonial.

## Still blocked on founder (as of final remediation pass)
1. Approve the clinical safeguarding protocol. Note (corrected 2026-10-27): the `SAFEGUARDING_APPROVED`
   flag this item used to describe flipping was never implemented in code, and therapist/admin alerting
   on risk flags (`notify_therapist_of_risk_flag()`) has been live and unconditional since it shipped —
   already disclosed in the Safeguarding Policy and the AI Transparency page. There is nothing left to
   "enable" in code. What remains open is the clinical sign-off itself, which was never recorded as
   completed before this went live.
2. Provide/approve crisis directory data beyond US and UK.
3. Supply written AI provider terms (training + retention) and hosting-region confirmation to support Trust Centre claims.
4. Confirm official contact addresses and social accounts listed on /official-theralink.
5. Commission independent penetration test and legal review of privacy, terms, DPA and safeguarding copy.
