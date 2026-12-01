import type { AuthConfig } from "convex/server";

// Convex verifies Clerk's session JWTs against this issuer. The value is set on the
// Convex deployment (`npx convex env set CLERK_JWT_ISSUER_DOMAIN ...`), not in code.
// "convex" is the audience Clerk's Convex integration puts in its tokens.
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN!,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
