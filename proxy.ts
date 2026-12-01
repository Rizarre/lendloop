import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { MEMBER_ROUTE_PATTERNS } from "@/lib/navigation/routes";

const isMemberRoute = createRouteMatcher(MEMBER_ROUTE_PATTERNS);

// This only spares signed-out visitors a broken page. The real access checks
// run in every Convex function, because the browser can call those directly.
export default clerkMiddleware(async (auth, request) => {
  if (isMemberRoute(request)) await auth.protect();
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
