import type { Id } from "../../_generated/dataModel";
import type { USER_ROLES } from "./constants";

export type UserRole = (typeof USER_ROLES)[number];

/** What the signed-in user may know about themselves. Never includes other people's data. */
export interface CurrentUserView {
  name: string;
  role: UserRole;
  trustedLender: boolean;
}

/** What an admin sees per person: enough to moderate and to grant the badge, no contact details. */
export interface AdminUserView {
  _id: Id<"users">;
  name: string;
  role: UserRole;
  trustedLender: boolean;
  listingCount: number;
}

/** The identity fields we keep from Clerk; everything else in the token is ignored. */
export interface ProfileFromIdentity {
  tokenIdentifier: string;
  name: string;
  email?: string;
}
