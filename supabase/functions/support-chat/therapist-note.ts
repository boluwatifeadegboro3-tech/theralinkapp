/** Whether they have a therapist in Theralink, so Thera never sends someone to a session they do not have. */
export function therapistNote(hasTherapist: boolean, known: boolean): string {
  if (!known) return "\n\n## Their therapist\nYou do not know whether they have a therapist. Do not mention a therapist or a session unless they do.";
  return hasTherapist
    ? "\n\n## Their therapist\nThey have a therapist connected in Theralink. You may say when something is worth taking to their next session."
    : "\n\n## Their therapist\nThey have no therapist connected in Theralink. Never say \"your therapist\", \"your session\" or \"your next session\", and never suggest bringing something to one, unless they tell you in this conversation that they see a therapist. When more support than you can give would help, say a person they trust, a doctor, or that they can find a therapist when they are ready.";
}
