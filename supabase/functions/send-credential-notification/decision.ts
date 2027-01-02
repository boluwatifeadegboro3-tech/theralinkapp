type SavedDecision = { rejection_reason: string | null; reviewed_at: string | null } | null;

/** The most recently saved decision of the two places one can be recorded. */
export const decisionToSend = (application: SavedDecision, credential: SavedDecision): SavedDecision => {
  if (!application) return credential;
  if (!credential) return application;
  return (credential.reviewed_at ?? "") > (application.reviewed_at ?? "") ? credential : application;
};

/** Plain text only: no markup, no links, and a fixed length. */
export const plainReason = (reason: string | null | undefined): string | undefined => {
  if (typeof reason !== "string") return undefined;
  const plain = reason.replace(/<[^>]*>/g, " ").replace(/https?:\/\/\S+/gi, "").replace(/\bwww\.\S+/gi, "").replace(/\s+/g, " ").trim().slice(0, 500);
  return plain || undefined;
};
