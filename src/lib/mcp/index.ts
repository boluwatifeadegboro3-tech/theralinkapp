import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getProfileTool from "./tools/get-profile";
import listCheckInsTool from "./tools/list-check-ins";
import listReflectionsTool from "./tools/list-reflections";

// Vite inlines the stable ref; the published SUPABASE_URL may be a proxy.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "theralink",
  title: "Theralink",
  version: "0.1.0",
  instructions:
    "Tools for Theralink, the companion for the work between therapy sessions. " +
    "Every tool reads only the signed-in person's own records. " +
    "Use `get_profile` for their nickname, focus areas and goals, " +
    "`list_check_ins` for recent check-ins (mood, stress, energy, sleep and what they wrote), " +
    "and `list_reflections` for their written reflections.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [getProfileTool, listCheckInsTool, listReflectionsTool],
});
